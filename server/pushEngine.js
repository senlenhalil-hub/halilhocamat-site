import * as webpushNs from 'web-push';
const webpush = webpushNs.default ?? webpushNs;
import {
  cleanEnvToken,
  createNotificationRecord,
  finalizeNotificationSend,
  getBackendConfigStatus,
  getSubscriptionsForUsers,
  listTargetUsers,
  removeInvalidSubscriptions,
  touchValidSubscriptions,
} from './dataStore.js';

/**
 * Gerçek Web Push Gönderim Motoru (RFC 8291 / 8292 VAPID - iOS 16.4+ APNs & FCM Uyumlu)
 * - Batch gönderim (25'erli paketler) ile zaman aşımı ve bellek yükünü önler.
 * - 404 / 410 dönen geçersiz iPhone/Android aboneliklerini otomatik temizler.
 * - Push ve uygulama içi bildirimleri aynı `notifications` + `notification_recipients` kaydına bağlar.
 */

const BATCH_SIZE = 25;

export function isValidPushEndpoint(endpoint) {
  if (!endpoint || typeof endpoint !== 'string' || endpoint.length > 2048) {
    return false;
  }
  try {
    const parsed = new URL(endpoint);
    const allowLocalTest = process.env.ALLOW_LOCAL_PUSH_TEST === 'true';

    if (parsed.protocol !== 'https:') return false;

    if (allowLocalTest && (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost')) {
      return true;
    }

    const host = parsed.hostname.toLowerCase();
    // SSRF Koruması: Yerel / özel ağ adreslerini kesinlikle reddet
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^(127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(host) ||
      host === '[::1]'
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

function configureWebPush() {
  const vapidPublicKey = cleanEnvToken(
    process.env.VAPID_PUBLIC_KEY || process.env.VITE_VAPID_PUBLIC_KEY || ''
  );
  const vapidPrivateKey = cleanEnvToken(process.env.VAPID_PRIVATE_KEY || '');
  let vapidSubject = cleanEnvToken(
    process.env.VAPID_SUBJECT || 'mailto:iletisim@halilhocamat.com'
  );
  if (
    vapidSubject &&
    !vapidSubject.startsWith('mailto:') &&
    !vapidSubject.startsWith('https://')
  ) {
    vapidSubject = vapidSubject.includes('@')
      ? `mailto:${vapidSubject}`
      : 'mailto:iletisim@halilhocamat.com';
  }

  if (!vapidPublicKey || !vapidPrivateKey) {
    return { configured: false, vapidPublicKey: vapidPublicKey || null };
  }

  webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
  return { configured: true, vapidPublicKey };
}

export async function dispatchNotification({
  teacherId = 'halilhocamat_01',
  title,
  body,
  imageUrl = null,
  type = 'general_announcement',
  targetAudience = 'all',
  targetStudentCode = null,
  actionUrl = '/veli',
  eventKey = null,
  createdBy = null,
  clientHints = {},
  existingNotification = null,
}) {
  const cleanTitle = String(title || '').trim();
  const cleanBody = String(body || '').trim();

  if (!cleanTitle || !cleanBody) {
    throw new Error('Bildirim başlığı ve mesajı boş bırakılamaz.');
  }
  if (cleanTitle.length > 140) {
    throw new Error('Bildirim başlığı en fazla 140 karakter olabilir.');
  }
  if (cleanBody.length > 1000) {
    throw new Error('Bildirim mesajı en fazla 1000 karakter olabilir.');
  }

  let duplicate = false;
  let notification = existingNotification;

  if (!notification) {
    const created = await createNotificationRecord({
      teacherId,
      title: cleanTitle,
      body: cleanBody,
      imageUrl: imageUrl ? String(imageUrl).trim() : null,
      type,
      targetAudience,
      targetStudentCode,
      actionUrl: actionUrl || '/veli',
      eventKey,
      createdBy,
    });
    duplicate = created.duplicate;
    notification = created.notification;
  }

  if (duplicate) {
    return {
      ok: true,
      duplicate: true,
      notification,
      stats: notification?.stats || {
        totalTargetUsers: 0,
        subscribedUsersCount: 0,
        unsubscribedUsersCount: 0,
        sentCount: 0,
        failedCount: 0,
        invalidCleanedCount: 0,
      },
    };
  }

  const targetUsers = await listTargetUsers({
    teacherId,
    targetAudience,
    targetStudentCode,
    clientHints,
  });

  const targetUserIds = targetUsers.map((u) => u.id);
  const subscriptions = await getSubscriptionsForUsers(targetUserIds);

  const subsByUser = new Map();
  for (const sub of subscriptions) {
    if (!subsByUser.has(sub.user_id)) subsByUser.set(sub.user_id, []);
    subsByUser.get(sub.user_id).push(sub);
  }

  const vapid = configureWebPush();
  const configStatus = getBackendConfigStatus();

  let sentCount = 0;
  let failedCount = 0;
  const invalidEndpoints = [];
  const validDeliveredEndpoints = [];
  const userDeliveryOutcome = new Map();

  // Aboneliği bulunmayan kullanıcıları işaretle (uygulama içi bildirimleri yine de oluşturulur)
  let unsubscribedUsersCount = 0;
  for (const user of targetUsers) {
    const userSubs = subsByUser.get(user.id) || [];
    if (userSubs.length === 0) {
      unsubscribedUsersCount += 1;
      userDeliveryOutcome.set(user.id, {
        user_id: user.id,
        delivery_status: 'no_subscription',
        error_message: null,
      });
    }
  }

  // Push aboneliği bulunan cihazlara 25'erli batch halinde gönderim yap
  if (subscriptions.length > 0) {
    if (!vapid.configured) {
      // VAPID henüz tanımlı değilse uygulama içi bildirim olarak kaydet ve raporla
      for (const sub of subscriptions) {
        failedCount += 1;
        userDeliveryOutcome.set(sub.user_id, {
          user_id: sub.user_id,
          delivery_status: 'in_app_only',
          error_message: 'VAPID anahtarları sunucuda tanımlı değil',
        });
      }
    } else {
      const pushPayloadStr = JSON.stringify({
        title: cleanTitle,
        body: cleanBody,
        image: imageUrl || undefined,
        icon: '/icons/icon-192x192.png',
        badge: '/icons/badge-96x96.png',
        url: actionUrl || '/veli',
        notificationId: notification.id,
        type,
        tag: `halilhocamat-${notification.id}`,
        sentAt: notification.created_at,
      });

      for (let i = 0; i < subscriptions.length; i += BATCH_SIZE) {
        const batch = subscriptions.slice(i, i + BATCH_SIZE);
        const results = await Promise.allSettled(
          batch.map(async (sub) => {
            const pushSub = {
              endpoint: sub.endpoint,
              keys: {
                p256dh: sub.p256dh,
                auth: sub.auth,
              },
            };
            await webpush.sendNotification(pushSub, pushPayloadStr, {
              TTL: 86400,
              urgency: 'high',
              timeout: 10_000,
            });
            return sub;
          })
        );

        for (let idx = 0; idx < results.length; idx += 1) {
          const res = results[idx];
          const sub = batch[idx];

          if (res.status === 'fulfilled') {
            sentCount += 1;
            validDeliveredEndpoints.push(sub.endpoint);
            userDeliveryOutcome.set(sub.user_id, {
              user_id: sub.user_id,
              delivery_status: 'sent',
              error_message: null,
            });
          } else {
            const err = res.reason;
            const statusCode = Number(err?.statusCode || 0);
            const isExpired = statusCode === 404 || statusCode === 410;

            if (isExpired) {
              invalidEndpoints.push(sub.endpoint);
            } else {
              failedCount += 1;
            }

            // Kullanıcının başka bir cihazına zaten başarılı gittiyse 'sent' durumunu ezme
            const prev = userDeliveryOutcome.get(sub.user_id);
            if (!prev || prev.delivery_status !== 'sent') {
              userDeliveryOutcome.set(sub.user_id, {
                user_id: sub.user_id,
                delivery_status: isExpired ? 'invalid_subscription' : 'failed',
                error_message: isExpired
                  ? 'Cihaz aboneliği süresi dolmuş veya kaldırılmış (temizlendi)'
                  : String(err?.message || 'Push gönderim hatası').slice(0, 200),
              });
            }
          }
        }
      }
    }
  }

  const invalidCleanedCount = await removeInvalidSubscriptions(invalidEndpoints);
  await touchValidSubscriptions(validDeliveredEndpoints);

  const subscribedUsersCount = targetUsers.length - unsubscribedUsersCount;
  const stats = {
    ...(existingNotification?.stats?.editedAt
      ? { editedAt: existingNotification.stats.editedAt }
      : {}),
    totalTargetUsers: targetUsers.length,
    totalDevicesTargeted: subscriptions.length,
    subscribedUsersCount,
    unsubscribedUsersCount,
    sentCount,
    failedCount,
    invalidCleanedCount,
    vapidConfigured: vapid.configured,
    storageMode: configStatus.mode,
  };

  let finalStatus = 'sent';
  if (subscriptions.length > 0 && sentCount === 0 && (failedCount > 0 || invalidCleanedCount > 0)) {
    finalStatus = 'failed';
  } else if (sentCount > 0 && failedCount > 0) {
    finalStatus = 'partial';
  }

  const recipientRows = Array.from(userDeliveryOutcome.values());
  await finalizeNotificationSend({
    notificationId: notification.id,
    status: finalStatus,
    stats,
    recipientRows,
  });

  return {
    ok: true,
    duplicate: false,
    notification: {
      ...notification,
      status: finalStatus,
      stats,
    },
    stats,
  };
}

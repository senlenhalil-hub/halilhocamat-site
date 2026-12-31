import {
  deactivatePushSubscription,
  getBackendConfigStatus,
  getUserSubscriptions,
  upsertPushSubscription,
} from '../server/dataStore.js';
import { extractSessionFromReq } from '../server/authToken.js';
import { isValidPushEndpoint } from '../server/pushEngine.js';
import {
  checkRateLimit,
  getClientIp,
  parseJsonBody,
  sendJson,
} from '../server/rateLimit.js';

export default async function handler(req, res) {
  const session = extractSessionFromReq(req);
  const configStatus = getBackendConfigStatus();

  if (req.method === 'GET') {
    let subscriptions = [];
    let currentEndpointSubscribed = false;
    const url = new URL(req.url || '/api/push', 'http://localhost');
    const checkEndpoint = url.searchParams.get('endpoint');

    if (session && configStatus.mode !== 'unconfigured') {
      try {
        subscriptions = await getUserSubscriptions(session.userId);
        if (checkEndpoint && !session.preview) {
          currentEndpointSubscribed = subscriptions.some((s) => s.endpoint === checkEndpoint);
        }
      } catch {
        subscriptions = [];
      }
    }

    return sendJson(res, 200, {
      ok: true,
      vapidPublicKey: configStatus.vapidPublicKey,
      vapidConfigured: configStatus.hasVapid,
      storageMode: configStatus.mode,
      authenticated: Boolean(session),
      previewMode: Boolean(session?.preview),
      subscriptionsCount: subscriptions.length,
      currentEndpointSubscribed,
      devices: subscriptions.map((s) => ({
        id: s.id,
        deviceLabel: s.device_info?.label || s.device_info?.platform || 'Kayıtlı Cihaz',
        updatedAt: s.updated_at,
        isCurrent: !session?.preview && checkEndpoint ? s.endpoint === checkEndpoint : false,
      })),
    });
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Yalnızca GET ve POST desteklenir.' });
  }

  let body;
  try {
    body = await parseJsonBody(req);
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Geçersiz istek verisi.' });
  }

  const action = String(body?.action || '').trim();
  const ip = getClientIp(req);

  try {
    // Öğretmen önizleme modunda cihaz kesinlikle onaylı cihaz olarak kaydedilmez veya silinmez
    if (session?.preview) {
      return sendJson(res, 200, {
        ok: true,
        previewMode: true,
        subscriptionsCount: 0,
        message: 'Önizleme modunda bu cihaz onaylı cihaz olarak kaydedilmez.',
      });
    }

    // Çıkış yaparken yalnızca çıkış yapan veli/öğrenci hesabının kendi aboneliğini ayır (admin aboneliğini ASLA silme)
    if (action === 'detach_on_logout') {
      const endpoint = String(body?.endpoint || '').trim();
      if (
        session?.userId &&
        session?.role !== 'admin' &&
        endpoint &&
        isValidPushEndpoint(endpoint) &&
        configStatus.mode !== 'unconfigured'
      ) {
        await deactivatePushSubscription({
          userId: session.userId,
          endpoint,
        });
      }
      return sendJson(res, 200, { ok: true });
    }

    if (!session) {
      return sendJson(res, 401, {
        ok: false,
        error: 'Bildirim aboneliği için lütfen önce öğrenci veya veli girişi yapın.',
      });
    }

    const rl = checkRateLimit(`push:${session.userId}:${ip}`, { max: 20, windowMs: 60_000 });
    if (!rl.allowed) {
      return sendJson(res, 429, {
        ok: false,
        error: 'Çok sık işlem yapıldı. Lütfen biraz bekleyip tekrar deneyin.',
      });
    }

    if (action === 'subscribe') {
      const sub = body?.subscription;
      const endpoint = String(sub?.endpoint || '').trim();
      const p256dh = String(sub?.keys?.p256dh || '').trim();
      const auth = String(sub?.keys?.auth || '').trim();

      if (!isValidPushEndpoint(endpoint) || !p256dh || !auth) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Tarayıcı bildirim abonelik bilgisi geçersiz veya eksik.',
        });
      }

      const rawDevice = body?.deviceInfo && typeof body.deviceInfo === 'object' ? body.deviceInfo : {};
      const safeDeviceInfo = {
        platform: String(rawDevice.platform || '').slice(0, 64),
        label: String(rawDevice.label || '').slice(0, 80),
        isIOS: Boolean(rawDevice.isIOS),
        isStandalone: Boolean(rawDevice.isStandalone),
        userAgentShort: String(rawDevice.userAgentShort || '').slice(0, 140),
      };

      const saved = await upsertPushSubscription({
        teacherId: session.teacherId,
        userId: session.userId,
        endpoint,
        p256dh,
        auth,
        deviceInfo: safeDeviceInfo,
      });

      const allUserSubs = await getUserSubscriptions(session.userId);

      return sendJson(res, 200, {
        ok: true,
        subscriptionId: saved.id,
        subscriptionsCount: allUserSubs.length,
        message: 'Bu cihaz için anlık bildirimler etkinleştirildi.',
      });
    }

    if (action === 'unsubscribe') {
      const endpoint = String(body?.endpoint || '').trim();
      await deactivatePushSubscription({
        userId: session.userId,
        endpoint: endpoint || null,
      });
      const remaining = await getUserSubscriptions(session.userId);
      return sendJson(res, 200, {
        ok: true,
        subscriptionsCount: remaining.length,
        message: 'Bu cihaz için bildirim aboneliği kapatıldı.',
      });
    }

    return sendJson(res, 400, { ok: false, error: 'Geçersiz abonelik işlemi.' });
  } catch (err) {
    console.error('[api/push] Hata:', err);
    return sendJson(res, err?.code === 'CONFIG_MISSING' ? 503 : 500, {
      ok: false,
      code: err?.code || 'SERVER_ERROR',
      error:
        err?.code === 'CONFIG_MISSING'
          ? err.message
          : 'Bildirim aboneliği kaydedilirken bir sorun oluştu.',
    });
  }
}

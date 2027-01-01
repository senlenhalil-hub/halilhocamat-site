import test from 'node:test';
import assert from 'node:assert/strict';
import https from 'node:https';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import * as webpushNs from 'web-push';
const webpush = webpushNs.default ?? webpushNs;

// İzole test ortamı değişkenlerini yükle
const vapidKeys = webpush.generateVAPIDKeys();
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
process.env.ALLOW_LOCAL_DEV_STORE = 'true';
process.env.ALLOW_LOCAL_PUSH_TEST = 'true';
process.env.VAPID_PUBLIC_KEY = vapidKeys.publicKey;
process.env.VITE_VAPID_PUBLIC_KEY = vapidKeys.publicKey;
process.env.VAPID_PRIVATE_KEY = vapidKeys.privateKey;
process.env.VAPID_SUBJECT = 'mailto:test@halilhocamat.com';
process.env.APP_AUTH_SECRET = crypto.randomBytes(32).toString('hex');
process.env.CRON_SECRET = 'test-cron-secret-2026';

const LOCAL_STORE_FILE = path.resolve(process.cwd(), '.local-dev-store.json');
if (fs.existsSync(LOCAL_STORE_FILE)) {
  fs.unlinkSync(LOCAL_STORE_FILE);
}

const { default: authHandler } = await import('../api/auth.js');
const { default: pushHandler } = await import('../api/push.js');
const { default: notificationsHandler } = await import('../api/notifications.js');
const { default: cronHandler } = await import('../api/cron-reminders.js');
const { seedLocalDevSiteState, createScheduledLessonReminder } = await import(
  '../server/dataStore.js'
);
const { parseIstanbulDateTime, computeReminderIso } = await import('../server/timezone.js');

/**
 * Gerçek ECDH P-256 tarayıcı push abonelik anahtarları üretir (RFC 8291 uyumlu)
 */
function generateBrowserSubscriptionKeys() {
  const ecdh = crypto.createECDH('prime256v1');
  ecdh.generateKeys();
  return {
    p256dh: ecdh.getPublicKey().toString('base64url'),
    auth: crypto.randomBytes(16).toString('base64url'),
  };
}

/**
 * Serverless fonksiyonlarını bellekte HTTP req/res simülasyonu ile çağırır
 */
async function callApi(handler, { method = 'GET', url = '/', token = null, headers = {}, body = null } = {}) {
  const reqHeaders = { ...headers };
  if (token) reqHeaders.authorization = `Bearer ${token}`;

  const req = {
    method,
    url,
    headers: reqHeaders,
    body,
    socket: { remoteAddress: '127.0.0.1' },
  };

  let statusCode = 200;
  const resHeaders = {};
  let rawBody = '';

  const res = {
    set statusCode(code) {
      statusCode = code;
    },
    get statusCode() {
      return statusCode;
    },
    setHeader(k, v) {
      resHeaders[k.toLowerCase()] = v;
    },
    end(chunk) {
      rawBody = chunk || '';
    },
  };

  await handler(req, res);
  return {
    status: statusCode,
    headers: resHeaders,
    json: rawBody ? JSON.parse(rawBody) : null,
  };
}

test('Halilhocamat PWA & Gerçek Web Push Uçtan Uca Kalite Kontrol Testleri', async (t) => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'halilhocamat-tls-'));
  const keyPath = path.join(tmpDir, 'key.pem');
  const certPath = path.join(tmpDir, 'cert.pem');
  execSync(
    `openssl req -x509 -newkey rsa:2048 -nodes -keyout "${keyPath}" -out "${certPath}" -days 1 -subj "/CN=127.0.0.1" 2>/dev/null`
  );

  // Sahte APNs / FCM Web Push TLS Alıcı Sunucusu (Gerçek HTTPS + VAPID + şifreli paketleri doğrular)
  const receivedPushes = [];
  const pushServer = https.createServer(
    {
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath),
    },
    (req, res) => {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => {
        const buf = Buffer.concat(chunks);
        if (req.url?.includes('/expired-410')) {
          res.writeHead(410, { 'Content-Type': 'text/plain' });
          res.end('Gone');
          return;
        }
        receivedPushes.push({
          url: req.url,
          headers: req.headers,
          byteLength: buf.length,
        });
        res.writeHead(201);
        res.end();
      });
    }
  );

  await new Promise((resolve) => pushServer.listen(0, '127.0.0.1', resolve));
  const pushPort = pushServer.address().port;
  const pushBaseUrl = `https://127.0.0.1:${pushPort}`;

  t.after(() => {
    pushServer.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
    if (fs.existsSync(LOCAL_STORE_FILE)) {
      fs.unlinkSync(LOCAL_STORE_FILE);
    }
  });

  // 0. Mevcut öğrenci verilerini hazırla
  const sampleStudents = [
    {
      code: 'KEREM-8A',
      name: 'Kerem Yılmaz',
      grade: '8. Sınıf',
      scoreUnit: 'Net',
      homeworks: [{ id: 'hw-lgs-1', title: 'Kareköklü İfadeler 40 Soru', status: 'Devam Ediyor' }],
    },
    { code: 'ELIF-7B', name: 'Elif Kaya', grade: '7. Sınıf', scoreUnit: 'Puan', homeworks: [] },
  ];
  seedLocalDevSiteState({
    settings: { adminPin: '0101', teacherName: 'Halil Şenlen' },
    students: sampleStudents,
  });

  // 1. Yönetici PIN Doğrulaması & Hatalı PIN Reddi
  const badPinRes = await callApi(authHandler, {
    method: 'POST',
    url: '/api/auth',
    body: { action: 'admin_login', pin: '9999' },
  });
  assert.equal(badPinRes.status, 401, 'Hatalı yönetici PIN kodu 401 dönmeli');

  const adminLoginRes = await callApi(authHandler, {
    method: 'POST',
    url: '/api/auth',
    body: { action: 'admin_login', pin: '0101', clientHints: { students: sampleStudents } },
  });
  assert.equal(adminLoginRes.status, 200);
  assert.ok(adminLoginRes.json.token, 'Yönetici imzalı oturum jetonu üretilmeli');
  const adminToken = adminLoginRes.json.token;

  // 2. Öğrenci ve Veli Ayrı Rol Girişleri
  const studentLoginRes = await callApi(authHandler, {
    method: 'POST',
    url: '/api/auth',
    body: { action: 'portal_login', role: 'student', studentCode: 'kerem-8a' },
  });
  assert.equal(studentLoginRes.status, 200);
  assert.equal(studentLoginRes.json.user.role, 'student');
  const keremStudentToken = studentLoginRes.json.token;

  const parentLoginRes = await callApi(authHandler, {
    method: 'POST',
    url: '/api/auth',
    body: { action: 'portal_login', role: 'parent', studentCode: 'KEREM-8A' },
  });
  assert.equal(parentLoginRes.status, 200);
  assert.equal(parentLoginRes.json.user.role, 'parent');
  assert.notEqual(
    studentLoginRes.json.user.id,
    parentLoginRes.json.user.id,
    'Öğrenci ve Veli hesapları ayrı kimliklere sahip olmalı'
  );
  const keremParentToken = parentLoginRes.json.token;

  const elifStudentRes = await callApi(authHandler, {
    method: 'POST',
    url: '/api/auth',
    body: { action: 'portal_login', role: 'student', studentCode: 'ELIF-7B' },
  });
  const elifStudentToken = elifStudentRes.json.token;

  // 3. Güvenlik Testi: Yetkisiz kullanıcı bildirim gönderememeli (401 & 403)
  const unauthSend = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    body: { action: 'send_manual', title: 'Hack', body: 'Deneme' },
  });
  assert.equal(unauthSend.status, 401);

  const studentAttemptSend = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: keremStudentToken,
    body: { action: 'send_manual', title: 'Sahte Duyuru', body: 'Tatil oldu' },
  });
  assert.equal(studentAttemptSend.status, 403, 'Öğrenci rolü asla bildirim gönderememeli');

  const parentAttemptAdminHistory = await callApi(notificationsHandler, {
    method: 'GET',
    url: '/api/notifications?scope=admin',
    token: keremParentToken,
  });
  assert.equal(parentAttemptAdminHistory.status, 403, 'Veli yönetici geçmişini görememeli');

  // 4. SSRF Güvenliği: Özel ağ adresine abonelik reddedilmeli
  const ssrfAttempt = await callApi(pushHandler, {
    method: 'POST',
    url: '/api/push',
    token: keremStudentToken,
    body: {
      action: 'subscribe',
      subscription: {
        endpoint: 'https://192.168.1.25/push',
        keys: generateBrowserSubscriptionKeys(),
      },
    },
  });
  assert.equal(ssrfAttempt.status, 400, 'Özel IP push endpoint SSRF korumasıyla engellenmeli');

  // 5. Çoklu Cihaz Push Aboneliği & Mükerrer Kayıt Önleme
  const iphoneKeys = generateBrowserSubscriptionKeys();
  const ipadKeys = generateBrowserSubscriptionKeys();
  const parentIphoneKeys = generateBrowserSubscriptionKeys();
  const expiredKeys = generateBrowserSubscriptionKeys();
  const adminIphoneKeys = generateBrowserSubscriptionKeys();

  // Kerem Öğrenci Cihaz 1 (iPhone)
  const sub1 = await callApi(pushHandler, {
    method: 'POST',
    url: '/api/push',
    token: keremStudentToken,
    body: {
      action: 'subscribe',
      subscription: { endpoint: `${pushBaseUrl}/kerem-iphone`, keys: iphoneKeys },
      deviceInfo: { label: 'iPhone (iOS PWA)', isIOS: true, isStandalone: true },
    },
  });
  assert.equal(sub1.status, 200);
  assert.equal(sub1.json.subscriptionsCount, 1);

  // Aynı cihaza tekrar abone olma -> Mükerrer kayıt oluşturmamalı!
  const sub1Dup = await callApi(pushHandler, {
    method: 'POST',
    url: '/api/push',
    token: keremStudentToken,
    body: {
      action: 'subscribe',
      subscription: { endpoint: `${pushBaseUrl}/kerem-iphone`, keys: iphoneKeys },
      deviceInfo: { label: 'iPhone (iOS PWA)', isIOS: true, isStandalone: true },
    },
  });
  assert.equal(sub1Dup.json.subscriptionsCount, 1, 'Aynı endpoint mükerrer abonelik oluşturmamalı');

  // Kerem Öğrenci Cihaz 2 (iPad - Çoklu Cihaz)
  const sub2 = await callApi(pushHandler, {
    method: 'POST',
    url: '/api/push',
    token: keremStudentToken,
    body: {
      action: 'subscribe',
      subscription: { endpoint: `${pushBaseUrl}/kerem-ipad`, keys: ipadKeys },
      deviceInfo: { label: 'iPad (iOS PWA)', isIOS: true, isStandalone: true },
    },
  });
  assert.equal(sub2.json.subscriptionsCount, 2, 'Çoklu cihaz aboneliği desteklenmeli');

  // Kerem Veli Cihaz 1 + Süresi Dolmuş (410) Eski Cihaz
  await callApi(pushHandler, {
    method: 'POST',
    url: '/api/push',
    token: keremParentToken,
    body: {
      action: 'subscribe',
      subscription: { endpoint: `${pushBaseUrl}/parent-iphone`, keys: parentIphoneKeys },
      deviceInfo: { label: 'iPhone (iOS PWA)', isIOS: true, isStandalone: true },
    },
  });
  await callApi(pushHandler, {
    method: 'POST',
    url: '/api/push',
    token: keremParentToken,
    body: {
      action: 'subscribe',
      subscription: { endpoint: `${pushBaseUrl}/expired-410`, keys: expiredKeys },
      deviceInfo: { label: 'Eski Cihaz' },
    },
  });

  // Yönetici (Öğretmen) iPhone Aboneliği
  await callApi(pushHandler, {
    method: 'POST',
    url: '/api/push',
    token: adminToken,
    body: {
      action: 'subscribe',
      subscription: { endpoint: `${pushBaseUrl}/admin-iphone`, keys: adminIphoneKeys },
      deviceInfo: { label: 'Halil Hoca iPhone', isIOS: true, isStandalone: true },
    },
  });

  // 6. Yönetici Bildirim Merkezi Toplu Gönderim + 410 Geçersiz Abonelik Temizliği
  const broadcastRes = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: adminToken,
    body: {
      action: 'send_manual',
      title: 'Hafta Sonu Deneme Duyurusu',
      body: 'Cumartesi saat 10:00 LGS genel denemesi yapılacaktır.',
      type: 'exam_result',
      targetAudience: 'all',
      actionUrl: '/veli',
    },
  });
  assert.equal(broadcastRes.status, 200);
  assert.equal(broadcastRes.json.stats.sentCount, 3, '3 geçerli cihaza gerçek Web Push iletilmeli');
  assert.equal(
    broadcastRes.json.stats.invalidCleanedCount,
    1,
    'HTTP 410 dönen geçersiz abonelik otomatik temizlenmeli'
  );
  assert.equal(
    broadcastRes.json.stats.unsubscribedUsersCount,
    2,
    'Elif Öğrenci ve Elif Veli abonesiz kullanıcı olarak sayılmalı'
  );

  // Gönderilen gerçek VAPID paket başlıklarını doğrula (iOS APNs zorunlulukları)
  assert.equal(receivedPushes.length, 3);
  assert.match(String(receivedPushes[0].headers.authorization || ''), /^vapid t=/i);
  assert.equal(receivedPushes[0].headers.urgency, 'high');
  assert.equal(receivedPushes[0].headers.ttl, '86400');
  assert.ok(receivedPushes[0].byteLength > 50, 'Şifrelenmiş Web Push yükü (aes128gcm) boş olmamalı');

  // 7. Otomatik Bildirimler & Tekilleştirme (Idempotency)
  // A) Ödev eklendiğinde -> Öğrenciye "Yeni Ödevin Var!", Veliye "Öğrenciniz için yeni ödev oluşturuldu."
  const autoHw = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: adminToken,
    body: {
      action: 'trigger_auto',
      eventType: 'new_homework',
      studentCode: 'KEREM-8A',
      studentName: 'Kerem Yılmaz',
      homeworkId: 'hw-101',
      homeworkTitle: 'Köklü İfadeler 40 Soru',
    },
  });
  assert.equal(autoHw.status, 200);
  assert.equal(autoHw.json.studentRes.duplicate, false);
  assert.equal(autoHw.json.parentRes.duplicate, false);

  // Aynı ödev olayı tekrar tetiklenirse mükerrer bildirim gitmemeli!
  const autoHwDup = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: adminToken,
    body: {
      action: 'trigger_auto',
      eventType: 'new_homework',
      studentCode: 'KEREM-8A',
      studentName: 'Kerem Yılmaz',
      homeworkId: 'hw-101',
      homeworkTitle: 'Köklü İfadeler 40 Soru',
    },
  });
  assert.equal(autoHwDup.json.studentRes.duplicate, true, 'Aynı olay için mükerrer bildirim engellenmeli');

  // B) Türkiye Saat Dilimi (Europe/Istanbul UTC+03:00) ve 30 Dakika Ders Hatırlatması
  const istanbulIso = parseIstanbulDateTime('2027-01-15', '18:30');
  assert.equal(istanbulIso, '2027-01-15T15:30:00.000Z', '18:30 TSİ kesin olarak 15:30 UTC olmalı');
  assert.equal(
    computeReminderIso(istanbulIso, 30),
    '2027-01-15T15:00:00.000Z',
    '30 dakika öncesi kesin olarak 15:00 UTC (18:00 TSİ) olmalı'
  );

  // Vadesi gelmiş bir 30 dk ders hatırlatması oluştur ve cron ile tetikle
  const dueStart = new Date(Date.now() + 25 * 60_000).toISOString();
  const dueRemind = new Date(Date.now() - 60_000).toISOString();
  await createScheduledLessonReminder({
    studentCode: 'KEREM-8A',
    studentName: 'Kerem Yılmaz',
    lessonTitle: 'LGS Yeni Nesil Kampı',
    lessonStartAt: dueStart,
    remindAt: dueRemind,
    eventKey: 'test_due_30min_kerem',
  });

  const cronRes = await callApi(cronHandler, {
    method: 'POST',
    url: '/api/cron-reminders',
    headers: { authorization: 'Bearer test-cron-secret-2026' },
  });
  assert.equal(cronRes.status, 200);
  assert.equal(cronRes.json.triggeredCount, 1, '30 dakika kala hatırlatması tetiklenmeli');

  // C) Özel Ders Talebi Geldiğinde Yöneticiye Bildirim
  const beforeAdminPushCount = receivedPushes.filter((p) => p.url === '/admin-iphone').length;
  const reqPushRes = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    body: {
      action: 'notify_lesson_request',
      requestId: 'req-555',
      parentName: 'Mehmet Bey',
      grade: '8. Sınıf (LGS)',
      day: 'Çarşamba',
      timeSlot: '17:30 - 18:30',
      lessonType: 'Online (Tablet Ekranlı)',
    },
  });
  assert.equal(reqPushRes.status, 200);
  const afterAdminPushCount = receivedPushes.filter((p) => p.url === '/admin-iphone').length;
  assert.equal(afterAdminPushCount, beforeAdminPushCount + 1, 'Yönetici cihazına talep bildirimi gitmeli');

  // 8. Veri İzolasyonu ve Okundu/Okunmadı İşaretleme
  const keremInbox = await callApi(notificationsHandler, {
    method: 'GET',
    url: '/api/notifications?scope=my',
    token: keremStudentToken,
  });
  assert.equal(keremInbox.status, 200);
  assert.ok(
    keremInbox.json.items.some((i) => i.title === 'Yeni Ödevin Var!'),
    'Kerem kendi ödev bildirimini görmeli'
  );
  assert.ok(
    !keremInbox.json.items.some((i) => i.title === 'Öğrenciniz için yeni ödev oluşturuldu.'),
    'Öğrenci veliye özel ödev metnini görmemeli'
  );

  const elifInbox = await callApi(notificationsHandler, {
    method: 'GET',
    url: '/api/notifications?scope=my',
    token: elifStudentToken,
  });
  assert.equal(
    elifInbox.json.items.some((i) => i.title === 'Yeni Ödevin Var!'),
    false,
    'Elif başka bir öğrencinin (Kerem) ödev bildirimini ASLA görmemeli'
  );
  assert.equal(
    elifInbox.json.items.some((i) => i.title === 'Hafta Sonu Deneme Duyurusu'),
    true,
    'Push aboneliği olmayan Elif bile genel duyuruyu uygulama içi geçmişinde görmeli'
  );

  // Okundu & Okunmadı işaretleme testi
  const firstNotif = keremInbox.json.items[0];
  await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: keremStudentToken,
    body: { action: 'mark_read', recipientId: firstNotif.recipientId },
  });
  const afterRead = await callApi(notificationsHandler, {
    method: 'GET',
    url: '/api/notifications?scope=my',
    token: keremStudentToken,
  });
  assert.equal(
    afterRead.json.items.find((i) => i.recipientId === firstNotif.recipientId).isRead,
    true
  );

  await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: keremStudentToken,
    body: { action: 'mark_unread', recipientId: firstNotif.recipientId },
  });
  const afterUnread = await callApi(notificationsHandler, {
    method: 'GET',
    url: '/api/notifications?scope=my',
    token: keremStudentToken,
  });
  assert.equal(
    afterUnread.json.items.find((i) => i.recipientId === firstNotif.recipientId).isRead,
    false
  );

  // 9. Çıkış Yapıldığında Cihaz Aboneliğini Güvenli Ayırma
  await callApi(pushHandler, {
    method: 'POST',
    url: '/api/push',
    token: keremStudentToken,
    body: { action: 'detach_on_logout', endpoint: `${pushBaseUrl}/kerem-iphone` },
  });
  const pushStatusAfterLogout = await callApi(pushHandler, {
    method: 'GET',
    url: `/api/push?endpoint=${encodeURIComponent(`${pushBaseUrl}/kerem-iphone`)}`,
    token: keremStudentToken,
  });
  assert.equal(pushStatusAfterLogout.json.currentEndpointSubscribed, false);
  assert.equal(pushStatusAfterLogout.json.subscriptionsCount, 1);

  // 10. Gönderilen Bildirimi Düzenleme ve Silme (Yetki Koruması + Öğrenci/Veli Senkronizasyonu)
  const adminHistoryBefore = await callApi(notificationsHandler, {
    method: 'GET',
    url: '/api/notifications?scope=admin',
    token: adminToken,
  });
  const targetNotif = adminHistoryBefore.json.history.find(
    (n) => n.title === 'Hafta Sonu Deneme Duyurusu'
  );
  assert.ok(targetNotif, 'Genel duyuru yönetici geçmişinde bulunmalı');

  // Öğrenci jetonuyla düzenleme/silme kesinlikle 403 dönmeli
  const unauthEdit = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: keremStudentToken,
    body: {
      action: 'update_notification',
      notificationId: targetNotif.id,
      title: 'Yetkisiz Değişiklik',
      body: 'Engellenmeli',
    },
  });
  assert.equal(unauthEdit.status, 403);

  const unauthDelete = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: keremParentToken,
    body: {
      action: 'delete_notification',
      notificationId: targetNotif.id,
    },
  });
  assert.equal(unauthDelete.status, 403);

  // Yönetici tarafından sessiz düzenleme + öğrenci kutusunda anlık yansıma
  const editRes = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: adminToken,
    body: {
      action: 'update_notification',
      notificationId: targetNotif.id,
      title: 'Hafta Sonu Deneme Duyurusu (Saat Güncellendi)',
      body: 'Cumartesi deneme sınavımız saat 11:00’e alınmıştır.',
      type: 'exam_result',
      actionUrl: '/veli',
      resendPush: false,
    },
  });
  assert.equal(editRes.status, 200);
  assert.equal(editRes.json.resentPush, false);
  assert.ok(editRes.json.notification.stats.editedAt);

  const elifInboxAfterEdit = await callApi(notificationsHandler, {
    method: 'GET',
    url: '/api/notifications?scope=my',
    token: elifStudentToken,
  });
  assert.equal(
    elifInboxAfterEdit.json.items.some(
      (i) => i.title === 'Hafta Sonu Deneme Duyurusu (Saat Güncellendi)'
    ),
    true,
    'Düzenlenen bildirim öğrenci uygulama içi geçmişinde anında güncellenmeli'
  );

  // Yönetici tarafından tekrar Push ile düzenleme
  const pushesBeforeRePush = receivedPushes.length;
  const editRepushRes = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: adminToken,
    body: {
      action: 'update_notification',
      notificationId: targetNotif.id,
      title: 'Hafta Sonu Deneme Duyurusu (Kesin Saat)',
      body: 'Sınav saat 11:00’de başlayacaktır.',
      type: 'exam_result',
      actionUrl: '/veli',
      resendPush: true,
    },
  });
  assert.equal(editRepushRes.status, 200);
  assert.equal(editRepushRes.json.resentPush, true);
  assert.ok(receivedPushes.length > pushesBeforeRePush, 'Tekrar push seçildiğinde cihazlara gitmeli');

  // Yönetici tarafından silme -> hem geçmişten hem öğrenci kutusundan kalkmalı
  const delRes = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: adminToken,
    body: {
      action: 'delete_notification',
      notificationId: targetNotif.id,
    },
  });
  assert.equal(delRes.status, 200);

  const elifInboxAfterDelete = await callApi(notificationsHandler, {
    method: 'GET',
    url: '/api/notifications?scope=my',
    token: elifStudentToken,
  });
  assert.equal(
    elifInboxAfterDelete.json.items.some((i) => i.notificationId === targetNotif.id),
    false,
    'Silinen bildirim öğrencinin uygulama içi bildirim geçmişinden de kalkmalı'
  );

  // 11. İşlenen Ders Konusu, Ödev Durumu ve Özet Bildiriminin Veliye Anlık İletimi
  assert.equal(
    adminHistoryBefore.json.subscriberStats.perStudentDevices?.['KEREM-8A']?.parentDevices,
    1,
    'Öğrenci bazlı veli cihaz sayısı doğru raporlanmalı'
  );

  const parentPushesBefore = receivedPushes.filter((p) => p.url === '/parent-iphone').length;

  // 11a) İşlenen konu -> Veliye özel başlık ve push gitmeli
  const topicAutoRes = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: adminToken,
    body: {
      action: 'trigger_auto',
      eventType: 'new_topic',
      studentCode: 'KEREM-8A',
      studentName: 'Kerem Yılmaz',
      topicId: 'top-lgs-101',
      topicTitle: 'Kareköklü İfadeler Yeni Nesil Soru Çözümü',
      topicDate: '18 Aralık',
      topicStatus: 'Tamamlandı',
    },
  });
  assert.equal(topicAutoRes.status, 200);
  assert.equal(topicAutoRes.json.parentRes.stats.sentCount, 1);

  // 11b) Ödev Durumu ("Eksik" ve "Tamamlandı") -> Veliye anlık push gitmeli
  const hwStatusRes = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: adminToken,
    body: {
      action: 'trigger_auto',
      eventType: 'homework_status',
      studentCode: 'KEREM-8A',
      studentName: 'Kerem Yılmaz',
      homeworkId: 'hw-99',
      homeworkTitle: 'Üslü İfadeler 40 Yeni Nesil Soru',
      homeworkStatus: 'Tamamlandı',
    },
  });
  assert.equal(hwStatusRes.status, 200);
  assert.equal(hwStatusRes.json.parentRes.stats.sentCount, 1);

  // 11c) Tek dokunuşla Ders & Ödev Özeti -> Veliye anlık push gitmeli
  const summaryRes = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: adminToken,
    body: {
      action: 'trigger_auto',
      eventType: 'parent_lesson_summary',
      studentCode: 'KEREM-8A',
      studentName: 'Kerem Yılmaz',
      latestTopic: 'Kareköklü İfadeler (18 Aralık)',
      activeHomeworksText: 'Kareköklü İfadeler 30 Soru',
    },
  });
  assert.equal(summaryRes.status, 200);
  assert.equal(summaryRes.json.parentRes.stats.sentCount, 1);

  const parentPushesAfter = receivedPushes.filter((p) => p.url === '/parent-iphone').length;
  assert.equal(
    parentPushesAfter,
    parentPushesBefore + 3,
    'Veli iPhone cihazına işlenen konu, ödev durumu ve ders özeti için 3 gerçek Web Push gitmeli'
  );

  const parentInbox = await callApi(notificationsHandler, {
    method: 'GET',
    url: '/api/notifications?scope=my',
    token: keremParentToken,
  });
  assert.equal(parentInbox.status, 200);
  assert.ok(
    parentInbox.json.items.some((i) => i.title === 'Kerem Yılmaz — İşlenen Ders Konusu'),
    'Veli kutusunda işlenen ders konusu bildirimi görünmeli'
  );
  assert.ok(
    parentInbox.json.items.some((i) => i.title === 'Kerem Yılmaz — Ödev Tamamlandı'),
    'Veli kutusunda ödev tamamlandı bildirimi görünmeli'
  );
  assert.ok(
    parentInbox.json.items.some((i) => i.title === 'Kerem Yılmaz — Ders & Ödev Bilgilendirmesi'),
    'Veli kutusunda ders & ödev özeti bildirimi görünmeli'
  );

  // 12. Yeni Geliştirmeler (#1 Çift Yönlü Ödev Bildirimi, #4 Ders Paketi Sayacı, #2 MEB 2026-2027 Müfredat Haritası)
  // 12a) Güvenlik: Başka öğrenci (Elif) Kerem'in ödevini "Bitirdim" yapamaz (403)
  const crossStudentSubmit = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: elifStudentToken,
    body: {
      action: 'student_submit_homework',
      studentCode: 'KEREM-8A',
      homeworkId: 'hw-lgs-1',
      studentNote: 'Yetkisiz deneme',
    },
  });
  assert.equal(crossStudentSubmit.status, 403, 'Başka öğrencinin ödevine bildirim gönderilememeli');

  // 12b) Kerem kendi ödevini "Ödevi Bitirdim, Hocama Bildir" ile gönderdiğinde öğretmenin iPhone'una push gitmeli
  const adminPushesBeforeSubmit = receivedPushes.filter((p) => p.url === '/admin-iphone').length;
  const hwSubmitRes = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: keremStudentToken,
    body: {
      action: 'student_submit_homework',
      studentCode: 'KEREM-8A',
      homeworkId: 'hw-lgs-1',
      studentNote: '40 sorunun 38 tanesini çözdüm, 2 sorum boş.',
    },
  });
  assert.equal(hwSubmitRes.status, 200);
  assert.equal(hwSubmitRes.json.homework.studentSubmitted, true);
  assert.equal(
    hwSubmitRes.json.homework.studentNote,
    '40 sorunun 38 tanesini çözdüm, 2 sorum boş.'
  );
  const adminPushesAfterSubmit = receivedPushes.filter((p) => p.url === '/admin-iphone').length;
  assert.equal(
    adminPushesAfterSubmit,
    adminPushesBeforeSubmit + 1,
    'Öğrenci ödevi tamamladığında öğretmenin iPhone cihazına anlık Web Push düşmeli'
  );

  // 12c) Yapılan Ders & Paket Sayacı (7/8 ders -> son 1 ders uyarısıyla veliye bildirim)
  const parentPushesBeforePkg = receivedPushes.filter((p) => p.url === '/parent-iphone').length;
  const pkgLogRes = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: adminToken,
    body: {
      action: 'trigger_auto',
      eventType: 'lesson_completed_log',
      studentCode: 'KEREM-8A',
      studentName: 'Kerem Yılmaz',
      logId: 'lslog-test-7',
      lessonDate: '18 Aralık',
      lessonCount: 1,
      topicSummary: 'Kareköklü İfadeler Deneme Analizi',
      homeworkTitle: 'Fenomen 8. Sınıf sf. 42–45',
      homeworkDueDate: '25 Aralık',
      packageSize: 8,
      usedInPackage: 7,
      totalCompleted: 15,
    },
  });
  assert.equal(pkgLogRes.status, 200);
  assert.equal(pkgLogRes.json.parentRes.stats.sentCount, 2, 'Yapılan ders kaydı hem veli hem öğrenciye bildirilmeli');

  // 12d) MEB 2026-2027 Müfredat Motoru Doğrulaması + Müfredat İlerlemesi Veli Push Bildirimi
  const {
    normalizeCurriculumJson,
    resolveStudentCurriculumTrack,
    computeTrackProgress,
  } = await import('../src/lib/curriculum.js');
  const rawCurriculum = JSON.parse(
    fs.readFileSync(
      path.resolve(process.cwd(), 'public/data/meb_matematik_mufredat_5_12_2026_2027.json'),
      'utf8'
    )
  );
  const normalizedCurr = normalizeCurriculumJson(rawCurriculum);
  assert.equal(normalizedCurr.tracks.length, 10, '5-12. sınıflar (8 ve 12 çift programlı) 10 müfredat izi olmalı');

  const keremTrack = resolveStudentCurriculumTrack({ grade: '8. Sınıf (LGS)' }, normalizedCurr.tracks);
  assert.equal(keremTrack.trackKey, '8_MEB2018', '8. sınıf için 2026-2027 aktif LGS müfredatı seçilmeli');
  assert.equal(keremTrack.themes.length, 12);

  const grade9Track = resolveStudentCurriculumTrack({ grade: '9. Sınıf' }, normalizedCurr.tracks);
  assert.equal(grade9Track.trackKey, '9_TYMM', '9. sınıf için 2026-2027 aktif TYMM müfredatı seçilmeli');

  const progressSample = computeTrackProgress(keremTrack, {
    themes: {
      [keremTrack.themes[0].themeKey]: 'completed',
      [keremTrack.themes[1].themeKey]: 'completed',
      [keremTrack.themes[2].themeKey]: 'in_progress',
    },
    outcomes: {},
  });
  assert.equal(progressSample.completedThemesCount, 2);
  assert.equal(progressSample.inProgressThemesCount, 1);
  assert.ok(progressSample.overallPercent > 0 && progressSample.overallPercent < 100);

  const currPushRes = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: adminToken,
    body: {
      action: 'trigger_auto',
      eventType: 'curriculum_progress',
      studentCode: 'KEREM-8A',
      studentName: 'Kerem Yılmaz',
      themeKey: keremTrack.themes[1].themeKey,
      themeName: keremTrack.themes[1].name,
      themeStatus: 'completed',
      overallPercent: progressSample.overallPercent,
      curriculumTitle: '8. Sınıf Matematik (2026-2027 Aktif LGS Müfredatı)',
    },
  });
  assert.equal(currPushRes.status, 200);
  assert.equal(currPushRes.json.parentRes.stats.sentCount, 1);

  const parentPushesAfterPkgAndCurr = receivedPushes.filter((p) => p.url === '/parent-iphone').length;
  assert.equal(
    parentPushesAfterPkgAndCurr,
    parentPushesBeforePkg + 2,
    'Veli cihazına hem ders kaydı hem de müfredat ilerlemesi push bildirimi gitmeli'
  );

  // =========================================================================
  // 13) TOPLU BİLDİRİM SİLME, TÜMÜNÜ TEMİZLEME VE KALAN DERS YASAĞI TESTİ
  // =========================================================================
  const lessonLogPush = receivedPushes.find((p) => String(p.payload?.title || '').includes('Yapılan Ders Kaydı'));
  if (lessonLogPush) {
    assert.equal(
      /kalan/i.test(String(lessonLogPush.payload?.body || '')),
      false,
      'Ders kaydı bildiriminde kalan ders sayısı kesinlikle geçmemeli'
    );
  }

  const histBeforeBulk = await callApi(notificationsHandler, {
    method: 'GET',
    url: '/api/notifications?scope=admin',
    token: adminToken,
  });
  assert.equal(histBeforeBulk.status, 200);
  const allHistIds = (histBeforeBulk.json.history || []).map((n) => n.id);
  assert.ok(allHistIds.length >= 2, 'Toplu silme testi için en az 2 bildirim kaydı olmalı');

  // Yetkisiz (veli) toplu silme reddedilmeli
  const unauthBulk = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: keremParentToken,
    body: { action: 'delete_notifications_bulk', notificationIds: [allHistIds[0]] },
  });
  assert.equal(unauthBulk.status, 403);

  // Yönetici seçili 2 bildirimi toplu silebilmeli
  const bulkDelRes = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: adminToken,
    body: { action: 'delete_notifications_bulk', notificationIds: allHistIds.slice(0, 2) },
  });
  assert.equal(bulkDelRes.status, 200);
  assert.equal(bulkDelRes.json.deletedCount, 2);

  // Yetkisiz tümünü temizleme reddedilmeli
  const unauthClearAll = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: keremParentToken,
    body: { action: 'clear_all_notifications' },
  });
  assert.equal(unauthClearAll.status, 403);

  // Yönetici tüm bildirimleri temizleyebilmeli
  const clearAllRes = await callApi(notificationsHandler, {
    method: 'POST',
    url: '/api/notifications',
    token: adminToken,
    body: { action: 'clear_all_notifications' },
  });
  assert.equal(clearAllRes.status, 200);

  const histAfterClear = await callApi(notificationsHandler, {
    method: 'GET',
    url: '/api/notifications?scope=admin',
    token: adminToken,
  });
  assert.equal(histAfterClear.json.history.length, 0, 'Tüm bildirimler temizlendikten sonra geçmiş boş olmalı');
});


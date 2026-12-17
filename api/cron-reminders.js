import { extractSessionFromReq } from '../server/authToken.js';
import { sendJson } from '../server/rateLimit.js';
import { ISTANBUL_TZ, formatIstanbulDateTime } from '../server/timezone.js';
import { processDueRemindersInternal } from './notifications.js';

/**
 * Zamanlanmış Ders Hatırlatmaları Tetikleyicisi (/api/cron-reminders)
 * - Derse 30 dakika kala "Dersine 30 dakika kaldı." bildirimlerini gönderir.
 * - CRON_SECRET ortam değişkeni tanımlıysa Authorization: Bearer <CRON_SECRET>
 *   veya yönetici oturum jetonu ile doğrulanır.
 * - Türkiye saat dilimi (Europe/Istanbul) ile çalışır.
 */
export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Yalnızca GET ve POST desteklenir.' });
  }

  const cronSecret = (process.env.CRON_SECRET || '').trim();
  const session = extractSessionFromReq(req);

  if (cronSecret && session?.role !== 'admin') {
    const authHeader = String(req.headers?.authorization || '');
    const url = new URL(req.url || '/api/cron-reminders', 'http://localhost');
    const tokenParam = url.searchParams.get('secret') || '';
    const bearerMatch = authHeader === `Bearer ${cronSecret}` || tokenParam === cronSecret;

    if (!bearerMatch) {
      return sendJson(res, 401, { ok: false, error: 'Yetkisiz zamanlayıcı isteği.' });
    }
  }

  try {
    const processed = await processDueRemindersInternal();
    return sendJson(res, 200, {
      ok: true,
      timezone: ISTANBUL_TZ,
      checkedAtIstanbul: formatIstanbulDateTime(new Date().toISOString()),
      triggeredCount: processed.length,
      results: processed,
    });
  } catch (err) {
    console.error('[api/cron-reminders] Hata:', err);
    return sendJson(res, 500, {
      ok: false,
      error: 'Zamanlanmış bildirimler kontrol edilirken hata oluştu.',
    });
  }
}

import { createPublicLessonRequest } from '../server/dataStore.js';
import {
  checkRateLimit,
  getClientIp,
  parseJsonBody,
  sendJson,
} from '../server/rateLimit.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Yalnızca POST desteklenir.' });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`lesson_req:${ip}`, { max: 20, windowMs: 60_000 });
  if (!rl.allowed) {
    return sendJson(res, 429, {
      ok: false,
      error: 'Çok fazla kayıt denemesi. Lütfen biraz bekleyin.',
    });
  }

  try {
    const body = await parseJsonBody(req);
    const result = await createPublicLessonRequest(body || {});
    return sendJson(res, 200, result);
  } catch (err) {
    const status = err?.code === 'BAD_INPUT' ? 400 : err?.code === 'CONFIG_MISSING' ? 503 : 500;
    return sendJson(res, status, {
      ok: false,
      error: err?.message || 'Kayıt veritabanına kaydedilemedi.',
    });
  }
}

import crypto from 'node:crypto';
import {
  diagnoseSupabaseConnection,
  ensureAppUser,
  getAdminPinAndStudents,
  getBackendConfigStatus,
  syncAllStudentAccounts,
} from '../server/dataStore.js';
import { extractSessionFromReq, signSessionToken } from '../server/authToken.js';
import {
  checkRateLimit,
  getClientIp,
  parseJsonBody,
  sendJson,
} from '../server/rateLimit.js';

function timingSafePinMatch(inputPin, actualPin) {
  const h1 = crypto.createHash('sha256').update(String(inputPin)).digest();
  const h2 = crypto.createHash('sha256').update(String(actualPin)).digest();
  return crypto.timingSafeEqual(h1, h2);
}

export default async function handler(req, res) {
  const ip = getClientIp(req);

  if (req.method === 'GET') {
    const session = extractSessionFromReq(req);
    const url = new URL(req.url || '/api/auth', 'http://localhost');
    const wantDiagnose = url.searchParams.get('diagnose') === '1';

    let diagnostic = null;
    if (wantDiagnose) {
      const rl = checkRateLimit(`auth_diag:${ip}`, { max: 20, windowMs: 60_000 });
      if (rl.allowed) {
        diagnostic = await diagnoseSupabaseConnection();
      }
    }

    return sendJson(res, 200, {
      ok: true,
      authenticated: Boolean(session),
      session: session || null,
      backendStatus: getBackendConfigStatus(),
      ...(diagnostic ? { diagnostic } : {}),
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
  const teacherId = 'halilhocamat_01';

  try {
    if (action === 'verify') {
      const session = extractSessionFromReq(req);
      return sendJson(res, 200, {
        ok: true,
        authenticated: Boolean(session),
        session: session || null,
        backendStatus: getBackendConfigStatus(),
      });
    }

    if (action === 'admin_login') {
      const rl = checkRateLimit(`admin_login:${ip}`, { max: 12, windowMs: 5 * 60_000 });
      if (!rl.allowed) {
        return sendJson(res, 429, {
          ok: false,
          error: `Çok fazla hatalı giriş denemesi. Lütfen ${rl.retryAfterSec} saniye sonra tekrar deneyin.`,
        });
      }

      const submittedPin = String(body?.pin || '').trim();
      if (!submittedPin) {
        return sendJson(res, 400, { ok: false, error: 'Lütfen PIN kodunu girin.' });
      }

      const { adminPin } = await getAdminPinAndStudents(teacherId, body?.clientHints);
      if (!timingSafePinMatch(submittedPin, adminPin)) {
        return sendJson(res, 401, {
          ok: false,
          error: 'Hatalı yönetici PIN kodu.',
        });
      }

      await syncAllStudentAccounts(teacherId, body?.clientHints);
      const adminUser = await ensureAppUser({
        teacherId,
        role: 'admin',
        studentCode: null,
        displayName: 'Halil Şenlen (Yönetici)',
        grade: '',
      });

      const token = signSessionToken({
        userId: adminUser.id,
        role: 'admin',
        studentCode: null,
        displayName: adminUser.display_name,
        teacherId,
      });

      return sendJson(res, 200, {
        ok: true,
        token,
        user: {
          id: adminUser.id,
          role: 'admin',
          studentCode: null,
          displayName: adminUser.display_name,
        },
        backendStatus: getBackendConfigStatus(),
      });
    }

    if (action === 'portal_login') {
      const rl = checkRateLimit(`portal_login:${ip}`, { max: 15, windowMs: 60_000 });
      if (!rl.allowed) {
        return sendJson(res, 429, {
          ok: false,
          error: 'Çok fazla giriş denemesi yapıldı. Lütfen biraz bekleyip tekrar deneyin.',
        });
      }

      const normalizeCode = (raw) =>
        String(raw || '')
          .trim()
          .replace(/İ/g, 'I')
          .replace(/ı/g, 'I')
          .replace(/i/g, 'I')
          .normalize('NFKD')
          .replace(/[\u0300-\u036f]/g, '')
          .toUpperCase();

      const rawCodeInput = String(body?.studentCode || '').trim();
      const hasTrailingDot = /\.+$/.test(rawCodeInput);
      const isPreview = Boolean(body?.previewMode || hasTrailingDot);
      const cleanCodeInput = rawCodeInput.replace(/\.+$/, '').trim();

      const role = body?.role === 'student' ? 'student' : 'parent';
      const inputNorm = normalizeCode(cleanCodeInput);
      if (!inputNorm) {
        return sendJson(res, 400, { ok: false, error: 'Lütfen öğrenci erişim kodunu girin.' });
      }

      const { students } = await getAdminPinAndStudents(teacherId, body?.clientHints);
      const matched = students.find((s) => normalizeCode(s?.code) === inputNorm);

      if (!matched) {
        return sendJson(res, 404, {
          ok: false,
          error: 'Bu koda ait öğrenci kaydı bulunamadı. Lütfen öğretmeninizin verdiği kodu kontrol edin.',
        });
      }

      const code = String(matched.code || '').trim().toUpperCase();

      // Hem öğrenci hem veli hesabını senkronla ki hedef kitle sayıları tam olsun
      const studentAccount = await ensureAppUser({
        teacherId,
        role: 'student',
        studentCode: code,
        displayName: matched.name || code,
        grade: matched.grade || '',
      });
      const parentAccount = await ensureAppUser({
        teacherId,
        role: 'parent',
        studentCode: code,
        displayName: `${matched.name || code} (Veli)`,
        grade: matched.grade || '',
      });

      const activeAccount = role === 'student' ? studentAccount : parentAccount;
      const token = signSessionToken({
        userId: activeAccount.id,
        role,
        studentCode: code,
        displayName: activeAccount.display_name,
        grade: matched.grade || '',
        teacherId,
        preview: isPreview,
      });

      return sendJson(res, 200, {
        ok: true,
        token,
        preview: isPreview,
        user: {
          id: activeAccount.id,
          role,
          studentCode: code,
          studentName: matched.name || code,
          displayName: activeAccount.display_name,
          grade: matched.grade || '',
          preview: isPreview,
        },
      });
    }

    return sendJson(res, 400, { ok: false, error: 'Geçersiz kimlik doğrulama işlemi.' });
  } catch (err) {
    console.error('[api/auth] Hata:', err);
    const diagnostic = await diagnoseSupabaseConnection().catch(() => null);
    const status = err?.code === 'CONFIG_MISSING' ? 503 : 500;
    return sendJson(res, status, {
      ok: false,
      code: diagnostic?.issueCode && diagnostic.issueCode !== 'NONE'
        ? diagnostic.issueCode
        : err?.code || 'SERVER_ERROR',
      diagnostic,
      error:
        diagnostic && !diagnostic.ready && diagnostic.messageTr
          ? diagnostic.messageTr
          : err?.code === 'CONFIG_MISSING'
            ? err.message
            : 'Sunucu oturum doğrulaması sırasında bir hata oluştu.',
    });
  }
}

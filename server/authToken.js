import crypto from 'node:crypto';

/**
 * Sunucu Taraflı İmzalı Oturum Jetonu (HMAC-SHA256)
 * İstemci tarafındaki admin/öğrenci/veli bilgisinin sahte isteklerle
 * taklit edilmesini (spoofing) kesin olarak engeller.
 */

function getSigningSecret() {
  const explicit = process.env.APP_AUTH_SECRET?.trim();
  if (explicit && explicit.length >= 16) {
    return explicit;
  }

  const vapidPriv = process.env.VAPID_PRIVATE_KEY?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (vapidPriv || serviceKey) {
    return crypto
      .createHash('sha256')
      .update(`halilhocamat-auth:${vapidPriv || ''}:${serviceKey || ''}`)
      .digest('hex');
  }

  if (process.env.ALLOW_LOCAL_DEV_STORE === 'true') {
    return 'halilhocamat-local-dev-only-signing-secret-key-2026';
  }

  throw new Error('CONFIG_AUTH_SECRET_MISSING');
}

function base64UrlEncode(input) {
  return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(input) {
  return Buffer.from(input, 'base64url').toString('utf8');
}

export function signSessionToken(claims, ttlSeconds = 60 * 60 * 24 * 30) {
  const secret = getSigningSecret();
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = {
    sub: claims.userId,
    role: claims.role,
    studentCode: claims.studentCode || null,
    displayName: claims.displayName || '',
    grade: claims.grade || '',
    teacherId: claims.teacherId || 'halilhocamat_01',
    iat: nowSec,
    exp: nowSec + ttlSeconds,
  };

  const headerB64 = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const data = `${headerB64}.${payloadB64}`;
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const secret = getSigningSecret();
    const [headerB64, payloadB64, signature] = parts;
    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(`${headerB64}.${payloadB64}`)
      .digest('base64url');

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    const payload = JSON.parse(base64UrlDecode(payloadB64));
    const nowSec = Math.floor(Date.now() / 1000);
    if (!payload.sub || !payload.role || (payload.exp && payload.exp < nowSec)) {
      return null;
    }

    return {
      userId: payload.sub,
      role: payload.role,
      studentCode: payload.studentCode || null,
      displayName: payload.displayName || '',
      grade: payload.grade || '',
      teacherId: payload.teacherId || 'halilhocamat_01',
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

export function extractSessionFromReq(req) {
  const authHeader = req.headers?.authorization || req.headers?.Authorization;
  if (!authHeader || typeof authHeader !== 'string') return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  return verifySessionToken(match[1].trim());
}

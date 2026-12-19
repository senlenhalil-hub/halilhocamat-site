
import { createClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';

import { extractSessionFromReq } from '../server/authToken.js';
import {
  checkRateLimit,
  getClientIp,
  parseJsonBody,
  sendJson,
} from '../server/rateLimit.js';

const ALLOWED_CATEGORIES = [
  'homework',
  'topic',
  'exam',
  'weekly_goal',
  'streak',
  'teacher_bonus',
];

function getDatabase() {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !key) {
    throw new Error('Supabase sunucu bağlantısı yapılandırılmamış.');
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

async function verifyStudent(db, teacherId, code) {
  const { data, error } = await db
    .from('app_users')
    .select('id')
    .eq('teacher_id', teacherId)
    .eq('role', 'student')
    .eq('student_code', code)
    .eq('is_active', true)
    .maybeSingle();

  if (error) throw error;
  return data;
}

async function getStudentSummary(db, teacherId, code) {
  const [statsRes, levelsRes, eventsRes, badgesRes] =
    await Promise.all([
      db
        .from('student_gamification')
        .select('total_xp, level_no, updated_at')
        .eq('teacher_id', teacherId)
        .eq('student_code', code)
        .maybeSingle(),

      db
        .from('student_level_config')
        .select('level_no, level_name, min_xp, description')
        .order('level_no'),

      db
        .from('student_xp_events')
        .select('points, category, reason, created_at')
        .eq('teacher_id', teacherId)
        .eq('student_code', code)
        .order('created_at', { ascending: false })
        .limit(15),

      db
        .from('student_badge_awards')
        .select(`
          badge_code,
          awarded_at,
          student_badge_catalog (
            title,
            description,
            icon
          )
        `)
        .eq('teacher_id', teacherId)
        .eq('student_code', code)
        .order('awarded_at', { ascending: false }),
    ]);

  if (statsRes.error) throw statsRes.error;
  if (levelsRes.error) throw levelsRes.error;
  if (eventsRes.error) throw eventsRes.error;
  if (badgesRes.error) throw badgesRes.error;

  const levels = levelsRes.data || [];
  const totalXp = statsRes.data?.total_xp || 0;
  const levelNo = statsRes.data?.level_no || 1;

  const currentLevel =
    levels.find((level) => level.level_no === levelNo) ||
    levels[0];

  const nextLevel =
    levels.find((level) => level.level_no > levelNo) || null;

  const currentMinXp = currentLevel?.min_xp || 0;
  const nextMinXp = nextLevel?.min_xp || totalXp;

  const progress = nextLevel
    ? Math.min(
        100,
        Math.max(
          0,
          ((totalXp - currentMinXp) /
            (nextMinXp - currentMinXp)) * 100
        )
      )
    : 100;

  return {
    totalXp,
    levelNo,
    levelName: currentLevel?.level_name || 'Matematik Çırağı',
    currentLevelMinXp: currentMinXp,
    nextLevelName: nextLevel?.level_name || null,
    nextLevelXp: nextLevel?.min_xp || null,
    remainingXp: nextLevel
      ? Math.max(0, nextLevel.min_xp - totalXp)
      : 0,
    progressPercent: Math.round(progress),
    levels,
    recentEvents: eventsRes.data || [],
    badges: badgesRes.data || [],
  };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET' && req.method !== 'POST') {
    return sendJson(res, 405, {
      ok: false,
      error: 'Desteklenmeyen istek.',
    });
  }

  const session = extractSessionFromReq(req);

  if (!session) {
    return sendJson(res, 401, {
      ok: false,
      error: 'Oturum açmanız gerekiyor.',
    });
  }

  try {
    const db = getDatabase();
    const teacherId = session.teacherId || 'halilhocamat_01';

    if (req.method === 'GET') {
      if (!['admin', 'student', 'parent'].includes(session.role)) {
        return sendJson(res, 403, {
          ok: false,
          error: 'Bu işlem için yetkiniz yok.',
        });
      }

      const url = new URL(req.url || '/api/gamification', 'http://localhost');

      const code = session.role === 'admin'
        ? String(url.searchParams.get('studentCode') || '').trim().toUpperCase()
        : String(session.studentCode || '').trim().toUpperCase();

      if (!code) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Öğrenci kodu bulunamadı.',
        });
      }

      const student = await verifyStudent(db, teacherId, code);

      if (!student) {
        return sendJson(res, 404, {
          ok: false,
          error: 'Öğrenci kaydı bulunamadı.',
        });
      }

      const summary = await getStudentSummary(db, teacherId, code);

      return sendJson(res, 200, {
        ok: true,
        studentCode: code,
        summary,
      });
    }

    // XP verme işlemini yalnızca öğretmen/yönetici yapabilir.
    if (session.role !== 'admin') {
      return sendJson(res, 403, {
        ok: false,
        error: 'XP verme yetkiniz bulunmuyor.',
      });
    }

    const ip = getClientIp(req);
    const limit = checkRateLimit(`gamification:${ip}`, {
      max: 30,
      windowMs: 60_000,
    });

    if (!limit.allowed) {
      return sendJson(res, 429, {
        ok: false,
        error: 'Çok fazla işlem yapıldı. Biraz sonra tekrar deneyin.',
      });
    }

    const body = await parseJsonBody(req);

    const code = String(body?.studentCode || '')
      .trim()
      .toUpperCase();

    const points = Number(body?.points);
    const category = String(body?.category || '');
    const reason = String(body?.reason || '').trim();

    const eventKey = String(
      body?.eventKey || crypto.randomUUID()
    ).trim();

    if (!code || !reason || reason.length > 180) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Öğrenci kodu ve geçerli açıklama gerekli.',
      });
    }

    if (
      !Number.isInteger(points) ||
      points < 1 ||
      points > 250
    ) {
      return sendJson(res, 400, {
        ok: false,
        error: 'XP değeri 1 ile 250 arasında olmalıdır.',
      });
    }

    if (!ALLOWED_CATEGORIES.includes(category)) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Geçersiz XP kategorisi.',
      });
    }

    if (!eventKey || eventKey.length > 150) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Geçersiz işlem anahtarı.',
      });
    }

    const student = await verifyStudent(db, teacherId, code);

    if (!student) {
      return sendJson(res, 404, {
        ok: false,
        error: 'Bu öğrenci bulunamadı.',
      });
    }

    const { error: insertError } = await db
      .from('student_xp_events')
      .insert({
        teacher_id: teacherId,
        student_code: code,
        event_key: eventKey,
        category,
        points,
        reason,
        created_by: session.userId,
      });

    if (insertError) {
      if (insertError.code === '23505') {
        return sendJson(res, 409, {
          ok: false,
          error: 'Bu XP işlemi daha önce kaydedilmiş.',
        });
      }

      throw insertError;
    }

    const summary = await getStudentSummary(db, teacherId, code);

    return sendJson(res, 200, {
      ok: true,
      message: 'XP başarıyla eklendi.',
      summary,
    });

  } catch (error) {
    console.error('[api/gamification]', error);

    return sendJson(res, 500, {
      ok: false,
      error: 'İşlem sırasında bir sunucu hatası oluştu.',
    });
  }
}

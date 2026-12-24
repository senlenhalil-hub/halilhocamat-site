import { createClient } from '@supabase/supabase-js';

/**
 * Otomatik XP (yalnızca sunucu tarafı, service role).
 * event_key UNIQUE olduğu için aynı ödev/konu için ikinci kez XP yazılmaz.
 * Hata olursa ana akışı (bildirim) bozmaz.
 */
export const AUTO_XP = { homework: 20, topic: 10 };

function getDb() {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function awardXpOnce({ teacherId, studentCode, kind, sourceId, reason, createdBy }) {
  try {
    const db = getDb();
    const code = String(studentCode || '').trim().toUpperCase();
    const src = String(sourceId || '').trim();
    const points = AUTO_XP[kind];
    if (!db || !code || !src || !points) return { awarded: false, reason: 'skipped' };

    const { data: student } = await db
      .from('app_users')
      .select('id')
      .eq('teacher_id', teacherId)
      .eq('role', 'student')
      .eq('student_code', code)
      .eq('is_active', true)
      .maybeSingle();
    if (!student) return { awarded: false, reason: 'no_student' };

    const { error } = await db.from('student_xp_events').insert({
      teacher_id: teacherId,
      student_code: code,
      event_key: `auto:${kind}:${code}:${src}`.slice(0, 150),
      category: kind === 'homework' ? 'homework' : 'topic',
      points,
      reason: String(reason || '').slice(0, 180),
      created_by: createdBy || null,
    });
    if (error) {
      if (error.code === '23505') return { awarded: false, reason: 'duplicate' };
      return { awarded: false, reason: 'error' };
    }
    return { awarded: true, points };
  } catch {
    return { awarded: false, reason: 'error' };
  }
}

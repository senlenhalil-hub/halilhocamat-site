import { supabase } from './supabase';

export async function fetchBookedSlots() {
  const { data, error } = await supabase
    .from('booked_slots')
    .select('id, lesson_date, start_time, end_time, status, student_name')
    .order('lesson_date', { ascending: true })
    .order('start_time', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function createLessonRequest(input) {
  const { data, error } = await supabase
    .from('lesson_requests')
    .insert({
      ...input,
      status: 'onay_bekliyor',
      is_makeup: input.is_makeup ?? false,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateLessonRequestStatus(requestId, status) {
  const { data, error } = await supabase
    .from('lesson_requests')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', requestId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function awardAssignmentXp(studentId, xpGain, completedCount, totalCount) {
  const { data: current } = await supabase
    .from('student_xp')
    .select('xp, level, weekly_streak')
    .eq('student_id', studentId)
    .maybeSingle();

  const nextXp = (current?.xp ?? 0) + xpGain;
  const nextLevel = Math.max(1, Math.floor(nextXp / 100) + 1);
  const nextStreak = Math.max(1, current?.weekly_streak ?? 1);

  await supabase.from('student_xp').upsert({
    student_id: studentId,
    xp: nextXp,
    level: nextLevel,
    weekly_streak: nextStreak,
    updated_at: new Date().toISOString(),
  });

  const rate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const badgesToGrant = [{ key: 'weekly_streak', title: 'Haftalık Çalışma Serisi' }];
  if (rate >= 80) badgesToGrant.push({ key: 'consistent_student', title: 'İstikrarlı Öğrenci' });
  if (completedCount >= 5) badgesToGrant.push({ key: 'topic_master', title: 'Konu Ustası' });

  for (const b of badgesToGrant) {
    await supabase
      .from('student_badges')
      .upsert(
        { student_id: studentId, badge_key: b.key, badge_title: b.title },
        { onConflict: 'student_id,badge_key', ignoreDuplicates: true }
      );
  }

  const { data: badges } = await supabase
    .from('student_badges')
    .select('badge_key, badge_title, earned_at')
    .eq('student_id', studentId)
    .order('earned_at', { ascending: false });

  return {
    student_id: studentId,
    xp: nextXp,
    level: nextLevel,
    weekly_streak: nextStreak,
    badges: badges ?? [],
  };
}

export async function upsertStudentSummary(summary) {
  const { data, error } = await supabase
    .from('student_summaries')
    .upsert({ ...summary, updated_at: new Date().toISOString() })
    .select()
    .single();

  if (error) throw error;
  return data;
}

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('http') &&
    !supabaseUrl.includes('PROJE_ID')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const LOCAL_PREFIX = 'halilhocamat_live_v1_';

export function hasLocalCache(key) {
  try {
    return localStorage.getItem(LOCAL_PREFIX + key) !== null;
  } catch {
    return false;
  }
}

export function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(LOCAL_PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeLocal(key, value) {
  try {
    localStorage.setItem(LOCAL_PREFIX + key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export async function loadAllSiteState(defaults) {
  if (!supabase) {
    return {
      settings: readLocal('settings', defaults.settings),
      schedule: readLocal('schedule', defaults.schedule),
      students: readLocal('students', defaults.students),
      videos: readLocal('videos', defaults.videos),
      reviews: readLocal('reviews', defaults.reviews),
      quotes: readLocal('quotes', defaults.quotes),
      requests: readLocal('requests', []),
      cloudConnected: false,
      error: null,
    };
  }

  try {
    const [stateRes, quotesRes, requestsRes] = await Promise.all([
      supabase.from('site_state').select('key, value'),
      supabase.from('motivation_quotes').select('*').order('created_at', { ascending: false }),
      supabase.from('lesson_requests').select('*').order('created_at', { ascending: false }),
    ]);

    if (stateRes.error) throw stateRes.error;

    const map = {};
    for (const row of stateRes.data || []) {
      map[row.key] = row.value;
    }

    const quotes =
      !quotesRes.error && quotesRes.data && quotesRes.data.length > 0
        ? quotesRes.data.map((q) => ({ id: q.id, text: q.text, author: q.author }))
        : defaults.quotes;

    const requests =
      !requestsRes.error && requestsRes.data
        ? requestsRes.data.map((r) => ({
            id: r.id,
            parentName: r.parent_name,
            phone: r.phone,
            grade: r.grade,
            lessonType: r.lesson_type,
            day: r.day,
            timeSlot: r.time_slot,
            note: r.note || '',
            studentCode: r.student_code || '',
            requestType: r.request_type || 'new',
            targetLessonId: r.target_lesson_id || '',
            teacherNote: r.teacher_note || '',
            approvedLessonId: r.approved_lesson_id || '',
            status: r.status || 'bekliyor',
            createdAt: r.created_at,
          }))
        : [];

    const resolvedSettings = { ...defaults.settings, ...(map.settings || {}) };
    const resolvedSchedule = map.schedule || defaults.schedule;
    const resolvedVideos = map.videos || defaults.videos;
    const resolvedReviews = map.reviews || defaults.reviews;

    // Canlı takvim ve genel site ayarlarını yerel önbelleğe yaz (bir sonraki açılışta 0ms'de doğru sayı görünsün, 14->15 sıçraması olmasın)
    writeLocal('settings', resolvedSettings);
    writeLocal('schedule', resolvedSchedule);
    writeLocal('videos', resolvedVideos);
    writeLocal('reviews', resolvedReviews);

    return {
      settings: resolvedSettings,
      schedule: resolvedSchedule,
      students: map.students || defaults.students,
      videos: resolvedVideos,
      reviews: resolvedReviews,
      quotes,
      requests,
      cloudConnected: true,
      error: null,
    };
  } catch (err) {
    console.error('Supabase veri okuma hatası:', err);
    return {
      settings: readLocal('settings', defaults.settings),
      schedule: readLocal('schedule', defaults.schedule),
      students: readLocal('students', defaults.students),
      videos: readLocal('videos', defaults.videos),
      reviews: readLocal('reviews', defaults.reviews),
      quotes: readLocal('quotes', defaults.quotes),
      requests: readLocal('requests', []),
      cloudConnected: false,
      error: err?.message || 'Bağlantı hatası',
    };
  }
}

export async function saveStateKey(key, value) {
  writeLocal(key, value);
  if (!supabase) return { ok: true, mode: 'local' };

  const { error } = await supabase
    .from('site_state')
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' });

  if (error) {
    console.error(`Supabase kaydetme hatası (${key}):`, error);
    return { ok: false, error: error.message };
  }
  return { ok: true, mode: 'cloud' };
}

export async function createLessonRequest(reqData) {
  try {
    const resp = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reqData || {}),
    });
    const data = await resp.json().catch(() => ({}));
    if (resp.ok && data?.ok && data?.item) {
      return { ok: true, mode: data.mode || 'cloud', item: data.item };
    }
    return {
      ok: false,
      error: data?.error || 'Kayıt veritabanına yazılamadı. Lütfen tekrar deneyin.',
    };
  } catch (err) {
    return {
      ok: false,
      error: err?.message || 'Sunucuya bağlanılamadı. Lütfen internetinizi kontrol edin.',
    };
  }
}

export async function updateLessonRequestStatus(id, status, allRequests) {
  const updated = allRequests.map((r) => (r.id === id ? { ...r, status } : r));
  writeLocal('requests', updated);
  if (!supabase) return { ok: true };

  const { error } = await supabase.from('lesson_requests').update({ status }).eq('id', id);
  return { ok: !error, error: error?.message };
}

export async function deleteLessonRequest(id, allRequests) {
  const updated = allRequests.filter((r) => r.id !== id);
  writeLocal('requests', updated);
  if (!supabase) return { ok: true };

  const { error } = await supabase.from('lesson_requests').delete().eq('id', id);
  return { ok: !error, error: error?.message };
}

export async function addMotivationQuote(text, author, allQuotes) {
  const localQuote = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    text,
    author: author || 'Veli / Öğrenci',
  };

  if (!supabase) {
    writeLocal('quotes', [localQuote, ...allQuotes]);
    return { ok: true, item: localQuote };
  }

  const { data, error } = await supabase
    .from('motivation_quotes')
    .insert({ text, author: author || 'Veli / Öğrenci' })
    .select()
    .single();

  if (error) {
    return { ok: false, item: localQuote, error: error.message };
  }

  return { ok: true, item: { id: data.id, text: data.text, author: data.author } };
}

export async function deleteMotivationQuote(id, allQuotes) {
  writeLocal('quotes', allQuotes.filter((q) => q.id !== id));
  if (!supabase) return { ok: true };

  const { error } = await supabase.from('motivation_quotes').delete().eq('id', id);
  return { ok: !error, error: error?.message };
}

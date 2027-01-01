import { saveStateKey, updateLessonRequestStatus, deleteLessonRequest } from './supabase';

const PRIVATE_LOCAL_KEY = 'halilhocamat_teacher_private_v1';

export function readLocalTeacherPrivate() {
  try {
    const raw = localStorage.getItem(PRIVATE_LOCAL_KEY);
    if (!raw) return { payments: [], templates: [], privateNotes: [] };
    const parsed = JSON.parse(raw);
    return {
      payments: Array.isArray(parsed?.payments) ? parsed.payments : [],
      templates: Array.isArray(parsed?.templates) ? parsed.templates : [],
      privateNotes: Array.isArray(parsed?.privateNotes) ? parsed.privateNotes : [],
    };
  } catch {
    return { payments: [], templates: [], privateNotes: [] };
  }
}

export function writeLocalTeacherPrivate(data) {
  try {
    localStorage.setItem(
      PRIVATE_LOCAL_KEY,
      JSON.stringify({
        payments: Array.isArray(data?.payments) ? data.payments : [],
        templates: Array.isArray(data?.templates) ? data.templates : [],
        privateNotes: Array.isArray(data?.privateNotes) ? data.privateNotes : [],
      })
    );
  } catch {
    // ignore storage quota errors
  }
}

export async function fetchTeacherPrivateData(adminToken) {
  const local = readLocalTeacherPrivate();
  if (!adminToken) {
    return { ok: true, needsMigration: false, ...local };
  }
  try {
    const resp = await fetch('/api/teacher', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data.ok) {
      throw new Error(data.error || 'Öğretmen özel verileri alınamadı.');
    }
    if (data.needsMigration) {
      return {
        ok: true,
        needsMigration: true,
        payments: Array.isArray(data.payments) && data.payments.length > 0 ? data.payments : local.payments,
        templates: Array.isArray(data.templates) && data.templates.length > 0 ? data.templates : local.templates,
        privateNotes: Array.isArray(data.privateNotes) && data.privateNotes.length > 0 ? data.privateNotes : local.privateNotes,
      };
    }
    const merged = {
      payments: Array.isArray(data.payments) ? data.payments : local.payments,
      templates: Array.isArray(data.templates) ? data.templates : local.templates,
      privateNotes: Array.isArray(data.privateNotes) ? data.privateNotes : local.privateNotes,
    };
    writeLocalTeacherPrivate(merged);
    return { ok: true, needsMigration: false, ...merged };
  } catch {
    return { ok: false, needsMigration: false, ...local };
  }
}

export async function saveTeacherPrivateData(adminToken, patch) {
  const current = readLocalTeacherPrivate();
  const next = {
    payments: Array.isArray(patch?.payments) ? patch.payments : current.payments,
    templates: Array.isArray(patch?.templates) ? patch.templates : current.templates,
    privateNotes: Array.isArray(patch?.privateNotes) ? patch.privateNotes : current.privateNotes,
  };
  writeLocalTeacherPrivate(next);

  if (!adminToken) {
    return { ok: true, mode: 'local', ...next };
  }

  const resp = await fetch('/api/teacher', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      action: 'save_private_data',
      payments: next.payments,
      templates: next.templates,
      privateNotes: next.privateNotes,
    }),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Öğretmen özel verileri sunucuya kaydedilemedi.');
  }
  return { ok: true, needsMigration: Boolean(data.needsMigration), ...next };
}

export async function saveAdminStateViaApi(adminToken, key, value) {
  if (!adminToken) {
    return saveStateKey(key, value);
  }
  const resp = await fetch('/api/teacher', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ action: 'save_state', key, value }),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Sunucuya kayıt sırasında hata oluştu.');
  }
  try {
    localStorage.setItem(`halilhocamat_${key}`, JSON.stringify(value));
  } catch {
    // ignore
  }
  return data;
}

export async function updateLessonRequestViaApi(adminToken, id, status, requestsList, extra = {}) {
  if (!adminToken) {
    return updateLessonRequestStatus(id, status, requestsList);
  }
  const resp = await fetch('/api/teacher', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      action: 'update_lesson_request',
      id,
      status,
      ...(extra.teacherNote !== undefined ? { teacherNote: extra.teacherNote } : {}),
      ...(extra.approvedLessonId !== undefined ? { approvedLessonId: extra.approvedLessonId } : {}),
    }),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Talep durumu güncellenemedi.');
  }
  return data;
}

export async function deleteLessonRequestViaApi(adminToken, id, requestsList) {
  if (!adminToken) {
    return deleteLessonRequest(id, requestsList);
  }
  const resp = await fetch('/api/teacher', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ action: 'delete_lesson_request', id }),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Talep silinemedi.');
  }
  return data;
}

export async function cancelScheduledReminderViaApi(adminToken, { studentCode, lessonId }) {
  if (!adminToken) return { ok: true, skipped: true };
  try {
    const resp = await fetch('/api/teacher', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        action: 'cancel_scheduled_reminder',
        studentCode,
        lessonId,
      }),
    });
    return await resp.json().catch(() => ({ ok: false }));
  } catch {
    return { ok: false };
  }
}

export async function syncBookedSlotViaApi(adminToken, payload) {
  if (!adminToken) return { ok: true, skipped: true };
  try {
    const resp = await fetch('/api/teacher', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        action: 'sync_booked_slot',
        ...payload,
      }),
    });
    return await resp.json().catch(() => ({ ok: false }));
  } catch {
    return { ok: false };
  }
}

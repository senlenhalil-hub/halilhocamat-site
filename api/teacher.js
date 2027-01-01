import {
  cancelScheduledRemindersByLesson,
  deleteAdminLessonRequest,
  getTeacherPrivateState,
  saveAdminSiteStateKey,
  saveTeacherPrivateState,
  syncBookedSlotRecord,
  updateAdminLessonRequestStatus,
} from '../server/dataStore.js';
import { extractSessionFromReq } from '../server/authToken.js';
import {
  checkRateLimit,
  getClientIp,
  parseJsonBody,
  sendJson,
} from '../server/rateLimit.js';

export default async function handler(req, res) {
  const session = extractSessionFromReq(req);
  if (!session) {
    return sendJson(res, 401, { ok: false, error: 'Oturum doğrulaması gerekli.' });
  }
  if (session.role !== 'admin') {
    return sendJson(res, 403, { ok: false, error: 'Bu işlem yalnızca öğretmen oturumu ile yapılabilir.' });
  }

  const teacherId = session.teacherId || 'halilhocamat_01';
  const ip = getClientIp(req);

  if (req.method === 'GET') {
    try {
      const data = await getTeacherPrivateState(teacherId);
      return sendJson(res, 200, data);
    } catch (err) {
      return sendJson(res, err?.code === 'CONFIG_MISSING' ? 503 : 500, {
        ok: false,
        code: err?.code || 'SERVER_ERROR',
        error: err?.message || 'Öğretmen özel verileri okunamadı.',
      });
    }
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Yalnızca GET ve POST desteklenir.' });
  }

  const rl = checkRateLimit(`teacher_write:${ip}`, { max: 120, windowMs: 60_000 });
  if (!rl.allowed) {
    return sendJson(res, 429, { ok: false, error: 'Çok fazla işlem isteği. Lütfen biraz bekleyin.' });
  }

  let body;
  try {
    body = await parseJsonBody(req);
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Geçersiz JSON verisi.' });
  }

  const action = String(body?.action || '').trim();

  try {
    if (action === 'save_private_data') {
      const result = await saveTeacherPrivateState(teacherId, {
        payments: body?.payments,
        templates: body?.templates,
        privateNotes: body?.privateNotes,
      });
      return sendJson(res, 200, result);
    }

    if (action === 'save_state') {
      const key = String(body?.key || '').trim();
      const result = await saveAdminSiteStateKey(key, body?.value);
      return sendJson(res, 200, result);
    }

    if (action === 'update_lesson_request') {
      const id = String(body?.id || '').trim();
      const status = String(body?.status || 'onaylandi').trim();
      if (!id) return sendJson(res, 400, { ok: false, error: 'Talep kimliği gerekli.' });
      const result = await updateAdminLessonRequestStatus(id, status, {
        teacherNote: body?.teacherNote,
        approvedLessonId: body?.approvedLessonId,
      });
      return sendJson(res, 200, result);
    }

    if (action === 'delete_lesson_request') {
      const id = String(body?.id || '').trim();
      if (!id) return sendJson(res, 400, { ok: false, error: 'Talep kimliği gerekli.' });
      const result = await deleteAdminLessonRequest(id);
      return sendJson(res, 200, result);
    }

    if (action === 'cancel_scheduled_reminder') {
      const result = await cancelScheduledRemindersByLesson({
        teacherId,
        studentCode: body?.studentCode,
        lessonId: body?.lessonId,
      });
      return sendJson(res, 200, result);
    }

    if (action === 'sync_booked_slot') {
      const result = await syncBookedSlotRecord({
        lessonDate: body?.lessonDate,
        startTime: body?.startTime,
        endTime: body?.endTime,
        status: body?.status,
        studentName: body?.studentName,
        action: body?.slotAction || 'upsert',
      });
      return sendJson(res, 200, result);
    }

    return sendJson(res, 400, { ok: false, error: `Bilinmeyen işlem: ${action}` });
  } catch (err) {
    return sendJson(res, err?.code === 'CONFIG_MISSING' ? 503 : 500, {
      ok: false,
      code: err?.code || 'SERVER_ERROR',
      error: err?.message || 'Kayıt işlemi başarısız oldu.',
    });
  }
}

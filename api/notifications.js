import {
  addStudentQuestion,
  answerStudentQuestion,
  claimDueScheduledReminders,
  createScheduledLessonReminder,
  deleteNotificationRecord,
  deleteNotificationsBulk,
  deleteStudentQuestion,
  getBackendConfigStatus,
  getSubscriberStats,
  listAdminNotificationHistory,
  listScheduledReminders,
  listUserNotifications,
  markHomeworkSubmittedByStudent,
  setNotificationReadState,
  syncAllStudentAccounts,
  syncStudentPortalProgress,
  updateNotificationRecord,
} from '../server/dataStore.js';
import { extractSessionFromReq } from '../server/authToken.js';
import { dispatchNotification } from '../server/pushEngine.js';
import { awardXpOnce } from '../server/xpAwards.js';
import {
  checkRateLimit,
  getClientIp,
  parseJsonBody,
  sendJson,
} from '../server/rateLimit.js';
import {
  computeReminderIso,
  formatIstanbulDateTime,
  parseIstanbulDateTime,
} from '../server/timezone.js';

export async function processDueRemindersInternal() {
  const dueList = await claimDueScheduledReminders();
  const results = [];
  for (const rem of dueList) {
    const formattedStart = formatIstanbulDateTime(rem.lesson_start_at);
    const res = await dispatchNotification({
      teacherId: rem.teacher_id || 'halilhocamat_01',
      title: 'Dersine 30 dakika kaldı.',
      body: `${rem.student_name ? rem.student_name + ', ' : ''}${formattedStart} dersine 30 dakika kaldı.${
        rem.lesson_title ? ' (' + rem.lesson_title + ')' : ''
      } Hazırlıklarını tamamlayabilirsin!`,
      type: 'lesson_reminder',
      targetAudience: rem.target_audience || 'student_and_parent',
      targetStudentCode: rem.student_code,
      actionUrl: '/veli',
      eventKey: rem.event_key || `due_reminder:${rem.id}`,
    });
    results.push({ reminderId: rem.id, ...res });
  }
  return results;
}

function isValidOptionalHttpsImage(urlStr) {
  if (!urlStr) return true;
  try {
    const u = new URL(urlStr);
    return u.protocol === 'https:';
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  const session = extractSessionFromReq(req);
  const ip = getClientIp(req);
  const url = new URL(req.url || '/api/notifications', 'http://localhost');

  if (req.method === 'GET') {
    if (!session) {
      return sendJson(res, 401, { ok: false, error: 'Oturum doğrulaması gerekli.' });
    }

    const scope = url.searchParams.get('scope') || 'my';

    try {
      // Vadesi gelen 30 dk ders hatırlatmalarını fırsatçı olarak da kontrol et
      await processDueRemindersInternal().catch(() => []);

      if (scope === 'admin') {
        if (session.role !== 'admin') {
          return sendJson(res, 403, {
            ok: false,
            error: 'Bu alana yalnızca yönetici erişebilir.',
          });
        }

        await syncAllStudentAccounts(session.teacherId);
        const [history, subscriberStats, scheduledReminders] = await Promise.all([
          listAdminNotificationHistory({ teacherId: session.teacherId, limit: 40 }),
          getSubscriberStats({ teacherId: session.teacherId }),
          listScheduledReminders({ teacherId: session.teacherId, limit: 20 }),
        ]);

        return sendJson(res, 200, {
          ok: true,
          history,
          subscriberStats,
          scheduledReminders,
          backendStatus: getBackendConfigStatus(),
        });
      }

      // Kullanıcı yalnızca kendi bildirimlerini görebilir
      const { items, unreadCount } = await listUserNotifications({
        userId: session.userId,
        limit: 50,
      });

      return sendJson(res, 200, {
        ok: true,
        items,
        unreadCount,
      });
    } catch (err) {
      console.error('[api/notifications GET] Hata:', err);
      return sendJson(res, err?.code === 'CONFIG_MISSING' ? 503 : 500, {
        ok: false,
        code: err?.code || 'SERVER_ERROR',
        error:
          err?.code === 'CONFIG_MISSING'
            ? err.message
            : 'Bildirim geçmişi yüklenirken bir sorun oluştu.',
      });
    }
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

  try {
    // 1. Ziyaretçiden yeni özel ders talebi geldiğinde YÖNETİCİYE otomatik bildirim
    // (Sıkı rate-limit + sabit hedef 'admin' + eventKey tekilleştirme)
    if (action === 'notify_lesson_request') {
      const rl = checkRateLimit(`lesson_req_push:${ip}`, { max: 5, windowMs: 10 * 60_000 });
      if (!rl.allowed) {
        return sendJson(res, 429, { ok: false, error: 'Çok fazla istek gönderildi.' });
      }

      const reqId = String(body?.requestId || '').trim().slice(0, 80);
      const parentName = String(body?.parentName || '').trim().slice(0, 80);
      const grade = String(body?.grade || '').trim().slice(0, 40);
      const day = String(body?.day || '').trim().slice(0, 30);
      const timeSlot = String(body?.timeSlot || '').trim().slice(0, 40);
      const lessonType = String(body?.lessonType || '').trim().slice(0, 40);

      if (!parentName || !day || !timeSlot) {
        return sendJson(res, 400, { ok: false, error: 'Eksik talep bilgisi.' });
      }

      const eventKey = reqId
        ? `lesson_request:${reqId}`
        : `lesson_request:${parentName}:${day}:${timeSlot}`;

      const result = await dispatchNotification({
        teacherId: 'halilhocamat_01',
        title: 'Yeni Özel Ders Talebi!',
        body: `${parentName} (${grade || 'Öğrenci'}) — ${day} ${timeSlot} (${lessonType || 'Özel Ders'}) için yeni talep oluşturdu.`,
        type: 'lesson_request',
        targetAudience: 'admin',
        actionUrl: '/yonetim',
        eventKey,
      });

      return sendJson(res, 200, { ok: true, duplicate: result.duplicate });
    }

    // Bundan sonraki tüm işlemler geçerli oturum gerektirir
    if (!session) {
      return sendJson(res, 401, { ok: false, error: 'Bu işlem için giriş yapmanız gerekiyor.' });
    }

    // 2. Kullanıcı kendi bildirimlerini okundu / okunmadı olarak işaretler
    if (action === 'mark_read' || action === 'mark_unread' || action === 'mark_all_read') {
      await setNotificationReadState({
        userId: session.userId,
        recipientId: body?.recipientId || null,
        notificationId: body?.notificationId || null,
        isRead: action !== 'mark_unread',
        markAll: action === 'mark_all_read',
      });
      return sendJson(res, 200, { ok: true });
    }

    // 2B. Öğrenci / Veli -> Öğretmene "Ödevimi Bitirdim" Bildirimi (Çift Yönlü Takip)
    if (action === 'student_submit_homework') {
      if (session.role !== 'student' && session.role !== 'parent') {
        return sendJson(res, 403, {
          ok: false,
          error: 'Bu işlem öğrenci veya veli oturumu gerektirir.',
        });
      }

      const submitRl = checkRateLimit(`hw_submit:${session.userId}`, { max: 12, windowMs: 60_000 });
      if (!submitRl.allowed) {
        return sendJson(res, 429, {
          ok: false,
          error: 'Çok sık işlem yapıldı. Lütfen biraz bekleyin.',
        });
      }

      const requestedCode = String(body?.studentCode || session.studentCode || '')
        .trim()
        .toUpperCase();
      const sessionCode = String(session.studentCode || '')
        .trim()
        .toUpperCase();

      if (!sessionCode || requestedCode !== sessionCode) {
        return sendJson(res, 403, {
          ok: false,
          error: 'Yetkisiz işlem: Yalnızca kendi öğrenci kaydınızdaki ödevi bildirebilirsiniz.',
        });
      }

      const homeworkId = String(body?.homeworkId || '').trim();
      const studentNote = String(body?.studentNote || '').trim().slice(0, 240);
      if (!homeworkId) {
        return sendJson(res, 400, { ok: false, error: 'Ödev kimliği eksik.' });
      }

      let updated;
      try {
        updated = await markHomeworkSubmittedByStudent({
          teacherId: session.teacherId || 'halilhocamat_01',
          studentCode: sessionCode,
          homeworkId,
          studentNote,
          submittedByRole: session.role,
          clientHints: body?.clientHints || {},
        });
      } catch (subErr) {
        const statusCode = subErr?.code === 'NOT_FOUND' ? 404 : 400;
        return sendJson(res, statusCode, {
          ok: false,
          error: subErr?.message || 'Ödev güncellenemedi.',
        });
      }

      const actorLabel = session.role === 'parent' ? 'Velisi' : 'Öğrenci';
      const minuteBucket = Math.floor(Date.now() / 60_000);
      const pushRes = await dispatchNotification({
        teacherId: session.teacherId || 'halilhocamat_01',
        title: `🔔 ${updated.student.name} — Ödevi Tamamladı!`,
        body: `${updated.student.name} (${sessionCode} • ${actorLabel}), "${updated.homework.title}" ödevini bitirdiğini bildirdi${studentNote ? `: "${studentNote}"` : '.'} Onaylamak için dokunun.`,
        type: 'new_homework',
        targetAudience: 'admin',
        targetStudentCode: sessionCode,
        actionUrl: '/yonetim',
        eventKey: `hw_student_done:${sessionCode}:${homeworkId}:${minuteBucket}`,
        createdBy: session.userId,
        clientHints: { students: updated.students },
      });

      return sendJson(res, 200, {
        ok: true,
        homework: updated.homework,
        students: updated.students,
        teacherNotified: pushRes,
      });
    }

    // 2C. Öğrenci / Veli -> Sorumu Sor (Takıldığı Soru Fotoğrafı + Not)
    if (action === 'student_ask_question') {
      if (session.role !== 'student' && session.role !== 'parent') {
        return sendJson(res, 403, {
          ok: false,
          error: 'Bu işlem öğrenci veya veli oturumu gerektirir.',
        });
      }

      const askRl = checkRateLimit(`ask_q:${session.userId}`, { max: 10, windowMs: 60_000 });
      if (!askRl.allowed) {
        return sendJson(res, 429, {
          ok: false,
          error: 'Çok sık soru gönderildi. Lütfen biraz bekleyin.',
        });
      }

      const requestedCode = String(body?.studentCode || session.studentCode || '')
        .trim()
        .toUpperCase();
      const sessionCode = String(session.studentCode || '')
        .trim()
        .toUpperCase();

      if (!sessionCode || requestedCode !== sessionCode) {
        return sendJson(res, 403, {
          ok: false,
          error: 'Yetkisiz işlem: Yalnızca kendi öğrenci kaydınıza soru ekleyebilirsiniz.',
        });
      }

      try {
        const result = await addStudentQuestion({
          teacherId: session.teacherId || 'halilhocamat_01',
          studentCode: sessionCode,
          topic: body?.topic,
          note: body?.note,
          imageData: body?.imageData,
          askedByRole: session.role,
          clientHints: body?.clientHints || {},
        });

        const pushRes = await dispatchNotification({
          teacherId: session.teacherId || 'halilhocamat_01',
          title: `❓ ${result.student.name} — Takıldığı Soru Gönderdi!`,
          body: `${result.student.name} (${sessionCode}) "${result.question.topic}" konusundan soru gönderdi${
            result.question.note ? `: "${result.question.note.slice(0, 100)}"` : '.'
          } Sesli not veya derste çözüm için dokunun.`,
          type: 'new_homework',
          targetAudience: 'admin',
          targetStudentCode: sessionCode,
          actionUrl: '/yonetim',
          eventKey: `ask_q:${sessionCode}:${result.question.id}`,
          createdBy: session.userId,
          clientHints: { students: result.students },
        });

        return sendJson(res, 200, {
          ok: true,
          question: result.question,
          students: result.students,
          teacherNotified: pushRes,
        });
      } catch (qErr) {
        return sendJson(res, qErr?.code === 'NOT_FOUND' ? 404 : 400, {
          ok: false,
          error: qErr?.message || 'Soru kaydedilemedi.',
        });
      }
    }

    // 2C-2. Öğrenci / Veli -> Hata defteri, oyun ilerlemesi, tanı testi ve kazanım haritası senkronizasyonu
    if (action === 'portal_sync_progress') {
      if (session.role !== 'student' && session.role !== 'parent') {
        return sendJson(res, 403, { ok: false, error: 'Öğrenci veya veli oturumu gerektirir.' });
      }
      const sessionCode = String(session.studentCode || '').trim().toUpperCase();
      if (!sessionCode) {
        return sendJson(res, 403, { ok: false, error: 'Geçersiz öğrenci oturumu.' });
      }
      try {
        const result = await syncStudentPortalProgress({
          teacherId: session.teacherId || 'halilhocamat_01',
          studentCode: sessionCode,
          mistakes: body?.mistakes,
          gameStats: body?.gameStats,
          spacedReviews: body?.spacedReviews,
          diagnosticResult: body?.diagnosticResult,
          curriculumMastery: body?.curriculumMastery,
          clientHints: body?.clientHints || {},
        });
        return sendJson(res, 200, result);
      } catch (syncErr) {
        return sendJson(res, syncErr?.code === 'NOT_FOUND' ? 404 : 400, {
          ok: false,
          error: syncErr?.message || 'Öğrenci ilerlemesi sunucuya kaydedilemedi.',
        });
      }
    }

    // 2D. Öğrenci / Veli -> Kendi sorduğu soruyu silme
    if (action === 'student_delete_question') {
      if (session.role !== 'student' && session.role !== 'parent') {
        return sendJson(res, 403, { ok: false, error: 'Öğrenci veya veli oturumu gerektirir.' });
      }
      const sessionCode = String(session.studentCode || '').trim().toUpperCase();
      try {
        const result = await deleteStudentQuestion({
          teacherId: session.teacherId || 'halilhocamat_01',
          studentCode: sessionCode,
          questionId: body?.questionId,
          clientHints: body?.clientHints || {},
        });
        return sendJson(res, 200, { ok: true, students: result.students });
      } catch (delErr) {
        return sendJson(res, 400, { ok: false, error: delErr?.message || 'Soru silinemedi.' });
      }
    }

    // 3. YÖNETİCİ YETKİSİ ZORUNLU İŞLEMLER (Manuel Gönderim & Otomatik Öğretmen Tetikleyicileri)
    if (session.role !== 'admin') {
      return sendJson(res, 403, {
        ok: false,
        error: 'Yetkisiz erişim: Bildirim gönderme yetkisi yalnızca yöneticiye aittir.',
      });
    }

    // 3A. Öğretmen -> Öğrenci sorusunu sesli not / yazılı yanıt / "Derste Çözelim" ile yanıtlama
    if (action === 'admin_answer_question') {
      try {
        const targetCode = String(body?.studentCode || '').trim().toUpperCase();
        const result = await answerStudentQuestion({
          teacherId: session.teacherId || 'halilhocamat_01',
          studentCode: targetCode,
          questionId: body?.questionId,
          status: body?.status || 'answered',
          teacherReplyText: body?.teacherReplyText || '',
          teacherVoiceData: body?.teacherVoiceData || '',
          teacherReplyImageData: body?.teacherReplyImageData || '',
          clientHints: body?.clientHints || {},
        });

        const hasVoice = Boolean(result.question.teacherVoiceData);
        const hasImage = Boolean(result.question.teacherReplyImageData);
        const statusTitle =
          result.question.status === 'in_lesson'
            ? `🏫 ${result.student.name} — Sorun Derste Çözülecek!`
            : hasImage && hasVoice
              ? `📸🎙️ ${result.student.name} — Halil Hoca Görsel & Sesli Çözüm Gönderdi!`
              : hasImage
                ? `📸 ${result.student.name} — Halil Hoca Çözüm Görseli Gönderdi!`
                : hasVoice
                  ? `🎙️ ${result.student.name} — Halil Hoca Sesli Yanıt Gönderdi!`
                  : `✅ ${result.student.name} — Halil Hoca Sorunu Yanıtladı!`;
        const statusBody =
          result.question.status === 'in_lesson'
            ? `"${result.question.topic}" sorunuz bir sonraki derste çözülmek üzere işaretlendi.${
                result.question.teacherReplyText ? ' Not: ' + result.question.teacherReplyText : ''
              }`
            : `"${result.question.topic}" sorunuz yanıtlandı.${
                hasImage
                  ? ' Görsel çözümü incelemek için portala girin.'
                  : hasVoice
                    ? ' Sesli çözümü dinlemek için portala girin.'
                    : ''
              }`;

        const pushRes = await dispatchNotification({
          teacherId: session.teacherId || 'halilhocamat_01',
          title: statusTitle,
          body: statusBody,
          type: 'general_announcement',
          targetAudience: 'both',
          targetStudentCode: targetCode,
          actionUrl: '/veli',
          eventKey: `answer_q:${targetCode}:${result.question.id}:${Date.now()}`,
          createdBy: session.userId,
          clientHints: { students: result.students },
        });

        return sendJson(res, 200, {
          ok: true,
          question: result.question,
          students: result.students,
          notified: pushRes,
        });
      } catch (ansErr) {
        return sendJson(res, ansErr?.code === 'NOT_FOUND' ? 404 : 400, {
          ok: false,
          error: ansErr?.message || 'Soru yanıtlanamadı.',
        });
      }
    }

    const adminRl = checkRateLimit(`admin_notif:${session.userId}`, { max: 30, windowMs: 60_000 });
    if (!adminRl.allowed) {
      return sendJson(res, 429, {
        ok: false,
        error: 'Gönderim hız sınırına ulaşıldı. Lütfen birkaç saniye bekleyin.',
      });
    }

    // A) Yönetici Bildirim Merkezi Manuel Gönderimi
    if (action === 'send_manual') {
      const allowedAudiences = new Set([
        'all',
        'students',
        'parents',
        'student_specific',
        'parent_specific',
        'student_and_parent',
        'admin',
      ]);
      const allowedTypes = new Set([
        'general_announcement',
        'new_homework',
        'lesson_reminder',
        'new_topic',
        'exam_result',
        'private_lesson_info',
        'other',
      ]);

      const targetAudience = allowedAudiences.has(body?.targetAudience)
        ? body.targetAudience
        : 'all';
      const notifType = allowedTypes.has(body?.type) ? body.type : 'general_announcement';
      const imageUrl = body?.imageUrl ? String(body.imageUrl).trim() : null;

      if (!isValidOptionalHttpsImage(imageUrl)) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Bildirim görseli geçerli bir https:// bağlantısı olmalıdır.',
        });
      }

      // Tek iPhone üzerinden kilit ekranı testi yapılabilmesi için isteğe bağlı sunucu gecikmesi (maks 8 sn)
      const delaySeconds = Math.min(8, Math.max(0, Number(body?.delaySeconds || 0)));
      if (delaySeconds > 0) {
        await new Promise((resolve) => setTimeout(resolve, Math.round(delaySeconds * 1000)));
      }

      const defaultActionUrl =
        targetAudience === 'admin' && !body?.actionUrl
          ? '/yonetim'
          : notifType === 'general_announcement' && body?.actionUrl
            ? String(body.actionUrl).trim()
            : body?.actionUrl
              ? String(body.actionUrl).trim()
              : targetAudience === 'all' && notifType === 'general_announcement'
                ? '/'
                : '/veli';

      const result = await dispatchNotification({
        teacherId: session.teacherId,
        title: body?.title,
        body: body?.body,
        imageUrl,
        type: notifType,
        targetAudience,
        targetStudentCode: body?.targetStudentCode || null,
        actionUrl: defaultActionUrl,
        createdBy: session.userId,
        clientHints: body?.clientHints,
      });

      return sendJson(res, 200, result);
    }

    // A2) Gönderilmiş Bildirimi Düzenleme (Uygulama İçi Güncelleme + İsteğe Bağlı Tekrar Push)
    if (action === 'update_notification') {
      const notificationId = String(body?.notificationId || '').trim();
      const cleanTitle = String(body?.title || '').trim();
      const cleanBody = String(body?.body || '').trim();
      const imageUrl = body?.imageUrl ? String(body.imageUrl).trim() : null;
      const actionUrl = body?.actionUrl ? String(body.actionUrl).trim() : '/veli';
      const resendPush = Boolean(body?.resendPush);

      if (!notificationId) {
        return sendJson(res, 400, { ok: false, error: 'Düzenlenecek bildirim kimliği eksik.' });
      }
      if (!cleanTitle || !cleanBody) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Bildirim başlığı ve mesajı boş bırakılamaz.',
        });
      }
      if (cleanTitle.length > 140 || cleanBody.length > 1000) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Başlık en fazla 140, mesaj en fazla 1000 karakter olabilir.',
        });
      }
      if (!isValidOptionalHttpsImage(imageUrl)) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Bildirim görseli geçerli bir https:// bağlantısı olmalıdır.',
        });
      }

      const allowedTypes = new Set([
        'general_announcement',
        'new_homework',
        'lesson_reminder',
        'new_topic',
        'exam_result',
        'private_lesson_info',
        'lesson_request',
        'other',
      ]);
      const nextType =
        body?.type && allowedTypes.has(body.type) ? body.type : undefined;

      const updated = await updateNotificationRecord({
        teacherId: session.teacherId,
        notificationId,
        title: cleanTitle,
        body: cleanBody,
        imageUrl,
        type: nextType,
        actionUrl,
        markUnread: resendPush,
      });

      if (!updated) {
        return sendJson(res, 404, {
          ok: false,
          error: 'Düzenlenmek istenen bildirim kaydı bulunamadı.',
        });
      }

      if (resendPush) {
        const pushRes = await dispatchNotification({
          teacherId: session.teacherId,
          title: updated.title,
          body: updated.body,
          imageUrl: updated.image_url,
          type: updated.type,
          targetAudience: updated.target_audience || 'all',
          targetStudentCode: updated.target_student_code || null,
          actionUrl: updated.action_url || '/veli',
          createdBy: session.userId,
          clientHints: body?.clientHints || {},
          existingNotification: updated,
        });
        return sendJson(res, 200, {
          ok: true,
          resentPush: true,
          notification: pushRes.notification,
          stats: pushRes.stats,
        });
      }

      return sendJson(res, 200, {
        ok: true,
        resentPush: false,
        notification: updated,
      });
    }

    // A3) Gönderilmiş Bildirimi Silme (Hem Yönetici Geçmişinden Hem Öğrenci/Veli Kutularından Siler)
    if (action === 'delete_notification') {
      const notificationId = String(body?.notificationId || '').trim();
      if (!notificationId) {
        return sendJson(res, 400, { ok: false, error: 'Silinecek bildirim kimliği eksik.' });
      }

      const delRes = await deleteNotificationRecord({
        teacherId: session.teacherId,
        notificationId,
      });

      if (!delRes.deleted) {
        return sendJson(res, 404, {
          ok: false,
          error: 'Silinmek istenen bildirim kaydı bulunamadı.',
        });
      }

      return sendJson(res, 200, { ok: true, deletedId: notificationId });
    }

    // A4) Birden Fazla Bildirimi Seçerek Silme
    if (action === 'delete_notifications_bulk') {
      const ids = Array.isArray(body?.notificationIds)
        ? body.notificationIds.map((id) => String(id || '').trim()).filter(Boolean)
        : [];
      if (ids.length === 0) {
        return sendJson(res, 400, { ok: false, error: 'Silinecek bildirim seçilmedi.' });
      }
      const delRes = await deleteNotificationsBulk({
        teacherId: session.teacherId,
        notificationIds: ids,
        clearAll: false,
      });
      return sendJson(res, 200, { ok: true, deletedCount: delRes.deletedCount });
    }

    // A5) Tüm Bildirim Geçmişini Temizleme
    if (action === 'clear_all_notifications') {
      const delRes = await deleteNotificationsBulk({
        teacherId: session.teacherId,
        clearAll: true,
      });
      return sendJson(res, 200, { ok: true, deletedCount: delRes.deletedCount });
    }

    // B) Uygulama İçi Gerçek İşlemlere Bağlı Otomatik Bildirimler (Tekilleştirmeli)
    if (action === 'trigger_auto') {
      const eventType = String(body?.eventType || '').trim();
      const studentCode = String(body?.studentCode || '').trim().toUpperCase();
      const studentName = String(body?.studentName || studentCode).trim();
      const clientHints = body?.clientHints || {};

      if (eventType === 'new_homework') {
        const hwId = String(body?.homeworkId || '').trim();
        const hwTitle = String(body?.homeworkTitle || '').trim();
        if (!studentCode || !hwId || !hwTitle) {
          return sendJson(res, 400, { ok: false, error: 'Ödev bildirim verisi eksik.' });
        }

        // 1) Öğrenciye: "Yeni Ödevin Var!"
        const studentRes = await dispatchNotification({
          teacherId: session.teacherId,
          title: 'Yeni Ödevin Var!',
          body: `${hwTitle} ödevi sisteme eklendi. Detayları incelemek için dokun.`,
          type: 'new_homework',
          targetAudience: 'student_specific',
          targetStudentCode: studentCode,
          actionUrl: '/veli',
          eventKey: `auto_hw_student:${studentCode}:${hwId}`,
          createdBy: session.userId,
          clientHints,
        });

        // 2) Veliye: "Öğrenciniz için yeni ödev oluşturuldu."
        const parentRes = await dispatchNotification({
          teacherId: session.teacherId,
          title: 'Öğrenciniz için yeni ödev oluşturuldu.',
          body: `${studentName} için yeni ödev verildi: "${hwTitle}". Veli Takip Panelinden inceleyebilirsiniz.`,
          type: 'new_homework',
          targetAudience: 'parent_specific',
          targetStudentCode: studentCode,
          actionUrl: '/veli',
          eventKey: `auto_hw_parent:${studentCode}:${hwId}`,
          createdBy: session.userId,
          clientHints,
        });

        return sendJson(res, 200, { ok: true, studentRes, parentRes });
      }

      if (eventType === 'homework_status') {
        const hwId = String(body?.homeworkId || '').trim();
        const hwTitle = String(body?.homeworkTitle || '').trim();
        const hwStatus = String(body?.homeworkStatus || '').trim();
        if (!studentCode || !hwId || !hwTitle || !hwStatus) {
          return sendJson(res, 400, { ok: false, error: 'Ödev durum verisi eksik.' });
        }

        const isDone = hwStatus === 'Tamamlandı';
        const isMissing = hwStatus === 'Eksik';
        if (!isDone && !isMissing) {
          return sendJson(res, 200, { ok: true, skipped: true });
        }

        const minuteBucket = Math.floor(Date.now() / 60_000);
        const parentRes = await dispatchNotification({
          teacherId: session.teacherId,
          title: isDone
            ? `${studentName} — Ödev Tamamlandı`
            : `${studentName} — Eksik Ödev Bilgilendirmesi`,
          body: isDone
            ? `Tebrikler! ${studentName}, "${hwTitle}" ödevini başarıyla tamamladı.`
            : `${studentName}, "${hwTitle}" ödevini henüz tamamlamadı (Eksik olarak işaretlendi). Kontrol etmenizi rica ederim.`,
          type: 'new_homework',
          targetAudience: 'parent_specific',
          targetStudentCode: studentCode,
          actionUrl: '/veli',
          eventKey: `auto_hw_status:${studentCode}:${hwId}:${hwStatus}:${minuteBucket}`,
          createdBy: session.userId,
          clientHints,
        });

        const xpRes = isDone
          ? await awardXpOnce({
              teacherId: session.teacherId,
              studentCode,
              kind: 'homework',
              sourceId: hwId,
              reason: `Ödev tamamlandı: ${hwTitle}`,
              createdBy: session.userId,
            })
          : null;

        return sendJson(res, 200, { ok: true, parentRes, xpRes });
      }

      if (eventType === 'new_topic') {
        const topicId = String(body?.topicId || '').trim();
        const topicTitle = String(body?.topicTitle || '').trim();
        const topicDate = String(body?.topicDate || 'Bugün').trim();
        const topicStatus = String(body?.topicStatus || 'Tamamlandı').trim();
        if (!studentCode || !topicId || !topicTitle) {
          return sendJson(res, 400, { ok: false, error: 'Konu bildirim verisi eksik.' });
        }

        const isTaught = topicStatus === 'Tamamlandı';

        // 1) Veliye özel net ders konusu bilgilendirmesi
        const parentRes = await dispatchNotification({
          teacherId: session.teacherId,
          title: isTaught
            ? `${studentName} — İşlenen Ders Konusu`
            : `${studentName} — Sıradaki Ders Konusu`,
          body: isTaught
            ? `${studentName} ile derste (${topicDate}) "${topicTitle}" konusu işlendi. Veli Takip Panelinden detayları görebilirsiniz.`
            : `${studentName} için sıradaki ders konusu planlandı: "${topicTitle}" (${topicDate}).`,
          type: 'new_topic',
          targetAudience: 'parent_specific',
          targetStudentCode: studentCode,
          actionUrl: '/veli',
          eventKey: `auto_topic_parent:${studentCode}:${topicId}`,
          createdBy: session.userId,
          clientHints,
        });

        // 2) Öğrenciye konu bilgilendirmesi
        const studentRes = await dispatchNotification({
          teacherId: session.teacherId,
          title: 'Yeni konu sisteme eklendi.',
          body: `"${topicTitle}" (${topicDate}) konusu takip paneline eklendi.`,
          type: 'new_topic',
          targetAudience: 'student_specific',
          targetStudentCode: studentCode,
          actionUrl: '/veli',
          eventKey: `auto_topic_student:${studentCode}:${topicId}`,
          createdBy: session.userId,
          clientHints,
        });

        const xpRes = isTaught
          ? await awardXpOnce({
              teacherId: session.teacherId,
              studentCode,
              kind: 'topic',
              sourceId: topicId,
              reason: `Konu işlendi: ${topicTitle}`,
              createdBy: session.userId,
            })
          : null;

        return sendJson(res, 200, { ok: true, parentRes, studentRes, xpRes });
      }

      if (eventType === 'parent_lesson_summary') {
        const latestTopic = String(body?.latestTopic || '').trim();
        const activeHomeworksText = String(body?.activeHomeworksText || '').trim();
        if (!studentCode) {
          return sendJson(res, 400, { ok: false, error: 'Öğrenci kodu eksik.' });
        }

        const summaryParts = [];
        if (latestTopic) summaryParts.push(`İşlenen Konu: ${latestTopic}`);
        if (activeHomeworksText) summaryParts.push(`Verilen Ödev: ${activeHomeworksText}`);
        const summaryBody =
          summaryParts.length > 0
            ? `${studentName} — ${summaryParts.join(' • ')}. Detaylar için dokunun.`
            : `${studentName} için güncel ders ve ödev takip raporu güncellendi. İncelemek için dokunun.`;

        const minuteBucket = Math.floor(Date.now() / 30_000);
        const parentRes = await dispatchNotification({
          teacherId: session.teacherId,
          title: `${studentName} — Ders & Ödev Bilgilendirmesi`,
          body: summaryBody,
          type: 'new_homework',
          targetAudience: 'parent_specific',
          targetStudentCode: studentCode,
          actionUrl: '/veli',
          eventKey: `parent_summary:${studentCode}:${minuteBucket}`,
          createdBy: session.userId,
          clientHints,
        });

        return sendJson(res, 200, { ok: true, parentRes });
      }

      if (eventType === 'exam_result') {
        const scoreKey = String(body?.scoreKey || '').trim();
        const scoreLabel = String(body?.scoreLabel || '').trim();
        const scoreValue = body?.scoreValue;
        const scoreUnit = String(body?.scoreUnit || 'Puan').trim();
        if (!studentCode || !scoreLabel || scoreValue === undefined) {
          return sendJson(res, 400, { ok: false, error: 'Deneme sonucu verisi eksik.' });
        }

        const resExam = await dispatchNotification({
          teacherId: session.teacherId,
          title: 'Deneme sınavı sonucun hazır.',
          body: `${studentName} — ${scoreLabel}: ${scoreValue} ${scoreUnit} gelişim grafiğine işlendi.`,
          type: 'exam_result',
          targetAudience: 'student_and_parent',
          targetStudentCode: studentCode,
          actionUrl: '/veli',
          eventKey: `auto_exam:${studentCode}:${scoreKey || scoreLabel}`,
          createdBy: session.userId,
          clientHints,
        });

        return sendJson(res, 200, resExam);
      }

      if (eventType === 'lesson_scheduled') {
        const lessonId = String(body?.lessonId || '').trim();
        const lessonDate = String(body?.lessonDate || '').trim();
        const lessonTime = String(body?.lessonTime || '').trim();
        const lessonTitle = String(body?.lessonTitle || 'Birebir Matematik Dersi').trim();

        if (!studentCode || !lessonDate || !lessonTime) {
          return sendJson(res, 400, { ok: false, error: 'Ders tarih ve saat bilgisi eksik.' });
        }

        const lessonStartIso = parseIstanbulDateTime(lessonDate, lessonTime);
        const remindIso = computeReminderIso(lessonStartIso, 30);
        const formattedTr = formatIstanbulDateTime(lessonStartIso);
        const stableId = lessonId || `${lessonDate}_${lessonTime}`;

        // 1) Anında bildirim: "Yeni ders programın oluşturuldu."
        const immediateRes = await dispatchNotification({
          teacherId: session.teacherId,
          title: 'Yeni ders programın oluşturuldu.',
          body: `${studentName} için ${formattedTr} (TSİ) tarihinde "${lessonTitle}" planlandı.`,
          type: 'private_lesson_info',
          targetAudience: 'student_and_parent',
          targetStudentCode: studentCode,
          actionUrl: '/veli',
          eventKey: `auto_lesson_plan:${studentCode}:${stableId}`,
          createdBy: session.userId,
          clientHints,
        });

        // 2) Ders gelecekteyse 30 dakika kala hatırlatma planla (Europe/Istanbul)
        let scheduledReminder = null;
        if (new Date(lessonStartIso).getTime() > Date.now() + 2 * 60_000) {
          const sched = await createScheduledLessonReminder({
            teacherId: session.teacherId,
            studentCode,
            studentName,
            lessonTitle,
            lessonStartAt: lessonStartIso,
            remindAt: remindIso,
            targetAudience: 'student_and_parent',
            eventKey: `auto_lesson_rem30:${studentCode}:${stableId}`,
          });
          scheduledReminder = sched.item;
        }

        return sendJson(res, 200, {
          ok: true,
          immediateRes,
          scheduledReminder,
        });
      }

      if (eventType === 'new_announcement') {
        const announcementId = String(body?.announcementId || '').trim();
        const title = String(body?.title || '').trim();
        const grade = String(body?.grade || '').trim();
        if (!announcementId || !title) {
          return sendJson(res, 400, { ok: false, error: 'Duyuru verisi eksik.' });
        }

        const resAnnounce = await dispatchNotification({
          teacherId: session.teacherId,
          title: 'Halilhocamat’tan yeni duyuru!',
          body: `${grade ? grade + ' — ' : ''}"${title}" sisteme eklendi. Hemen inceleyebilirsin!`,
          type: 'general_announcement',
          targetAudience: 'all',
          actionUrl: '/#kaynaklar',
          eventKey: `auto_announce:${announcementId}`,
          createdBy: session.userId,
          clientHints,
        });

        return sendJson(res, 200, resAnnounce);
      }

      if (eventType === 'lesson_completed_log') {
        const logId = String(body?.logId || Date.now()).trim();
        const lessonDate = String(body?.lessonDate || 'Bugün').trim();
        const topicSummary = String(body?.topicSummary || '').trim();
        const homeworkTitle = String(body?.homeworkTitle || '').trim();
        const homeworkDueDate = String(body?.homeworkDueDate || '').trim();

        if (!studentCode) {
          return sendJson(res, 400, { ok: false, error: 'Öğrenci kodu eksik.' });
        }

        const title = homeworkTitle
          ? `${studentName} — Ders Özeti & Yeni Ödev`
          : `${studentName} — Yapılan Ders Kaydı`;
        const parts = [`${lessonDate} tarihli dersimiz tamamlandı`];
        if (topicSummary) parts.push(`Konu: "${topicSummary}"`);
        if (homeworkTitle) {
          parts.push(`Ödev: "${homeworkTitle}"${homeworkDueDate ? ` (Teslim: ${homeworkDueDate})` : ''}`);
        }
        const bodyText = `${parts.join(' · ')}. Ayrıntıları Veli ve Öğrenci Panelinden inceleyebilirsiniz.`;

        const parentRes = await dispatchNotification({
          teacherId: session.teacherId,
          title,
          body: bodyText,
          type: 'private_lesson_info',
          targetAudience: 'student_and_parent',
          targetStudentCode: studentCode,
          actionUrl: '/veli',
          eventKey: `auto_lesson_log:${studentCode}:${logId}`,
          createdBy: session.userId,
          clientHints,
        });

        return sendJson(res, 200, { ok: true, parentRes });
      }

      if (eventType === 'curriculum_progress') {
        const themeKey = String(body?.themeKey || Date.now()).trim();
        const themeName = String(body?.themeName || '').trim();
        const themeStatus = String(body?.themeStatus || 'completed').trim();
        const overallPercent = Math.min(100, Math.max(0, Math.round(Number(body?.overallPercent || 0))));
        const curriculumTitle = String(body?.curriculumTitle || 'MEB Matematik Müfredatı').trim();

        if (!studentCode || !themeName) {
          return sendJson(res, 400, { ok: false, error: 'Müfredat bildirim verisi eksik.' });
        }

        const statusPhrase =
          themeStatus === 'completed'
            ? 'başarıyla tamamlandı'
            : 'işlenmeye başlandı';
        const minuteBucket = Math.floor(Date.now() / 30_000);

        const parentRes = await dispatchNotification({
          teacherId: session.teacherId,
          title: `${studentName} — Müfredat İlerlemesi (%${overallPercent})`,
          body: `${curriculumTitle} kapsamında "${themeName}" ünitesi ${statusPhrase}. Genel müfredat tamamlanma oranı: %${overallPercent}.`,
          type: 'new_topic',
          targetAudience: 'parent_specific',
          targetStudentCode: studentCode,
          actionUrl: '/veli',
          eventKey: `auto_curr:${studentCode}:${themeKey}:${themeStatus}:${minuteBucket}`,
          createdBy: session.userId,
          clientHints,
        });

        return sendJson(res, 200, { ok: true, parentRes });
      }

      if (eventType === 'homework_revision_requested') {
        const homeworkId = String(body?.homeworkId || Date.now()).trim();
        const homeworkTitle = String(body?.homeworkTitle || 'Ödev').trim();
        const teacherFeedback = String(body?.teacherFeedback || '').trim();

        if (!studentCode) {
          return sendJson(res, 400, { ok: false, error: 'Öğrenci kodu eksik.' });
        }

        const revRes = await dispatchNotification({
          teacherId: session.teacherId,
          title: `${studentName} — Ödev Tekrar Gözden Geçirme`,
          body: `"${homeworkTitle}" ödevi için öğretmen notu: ${teacherFeedback || 'Lütfen eksik veya hatalı soruları tekrar kontrol et.'}`,
          type: 'homework',
          targetAudience: 'student_and_parent',
          targetStudentCode: studentCode,
          actionUrl: '/veli',
          eventKey: `auto_hw_rev:${studentCode}:${homeworkId}:${Math.floor(Date.now() / 60_000)}`,
          createdBy: session.userId,
          clientHints,
        });

        return sendJson(res, 200, { ok: true, revRes });
      }

      return sendJson(res, 400, { ok: false, error: 'Tanımsız otomatik bildirim türü.' });
    }

    return sendJson(res, 400, { ok: false, error: 'Geçersiz bildirim işlemi.' });
  } catch (err) {
    console.error('[api/notifications POST] Hata:', err);
    return sendJson(res, err?.code === 'CONFIG_MISSING' ? 503 : 500, {
      ok: false,
      code: err?.code || 'SERVER_ERROR',
      error: err?.message || 'Bildirim işlemi sırasında sunucu hatası oluştu.',
    });
  }
}

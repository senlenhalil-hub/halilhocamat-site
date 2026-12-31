/**
 * Veli bilgilendirme ve ders talebi onay WhatsApp şablonları.
 */

const STATUS_LABELS = {
  green: 'İyi',
  yellow: 'Orta',
  red: 'Gelişmeli',
};

export function formatParentSalutation(parentName, parentTitle) {
  const cleanName = String(parentName || '').trim();
  const cleanTitle = String(parentTitle || '').trim();
  if (!cleanName) return 'Merhaba';
  if (/\b(hanım|hanim|bey)\b$/i.test(cleanName)) {
    return `Merhaba ${cleanName}`;
  }
  if (cleanTitle) {
    return `Merhaba ${cleanName} ${cleanTitle}`;
  }
  return `Merhaba ${cleanName}`;
}

export function getParentPhone(student, fallbackNumber) {
  const phone = String(student?.parentPhone || '').trim();
  return phone || String(fallbackNumber || '').trim();
}

export function buildParentStatusMessage(student) {
  const salutation = formatParentSalutation(student?.parentName, student?.parentTitle);
  const studentName = student?.name || 'öğrencimiz';
  const lastLog = Array.isArray(student?.lessonLogs) ? student.lessonLogs[0] : null;
  const lines = [
    `${salutation}, ${studentName} öğrencimizin ders durumu hakkında bilgilendirme yapmak istedim.`,
  ];

  if (lastLog?.topicSummary) {
    lines.push(`• Son işlenen konu: ${lastLog.topicSummary}`);
  }
  if (lastLog?.homeworkGiven) {
    lines.push(`• Verilen ödev: ${lastLog.homeworkGiven}`);
  }
  if (lastLog?.teacherNote) {
    lines.push(`• Değerlendirme: ${lastLog.teacherNote}`);
  } else if (student?.weeklyNote) {
    lines.push(`• Not: ${student.weeklyNote}`);
  }

  lines.push('İyi günler dilerim. – Halil Hoca');
  return lines.join('\n');
}

export function buildTodayLessonReminderMessage(student, studentName, time) {
  const salutation = formatParentSalutation(student?.parentName, student?.parentTitle);
  const name = studentName || student?.name || 'öğrencimiz';
  const timeText = time ? `saat ${time}` : 'planlı';
  return `${salutation}, ${name} ile bugün ${timeText} dersimizi hatırlatmak istedim. Görüşmek üzere! – Halil Hoca`;
}

export function buildFinishLessonWhatsAppMessage(student, payload = {}) {
  const salutation = formatParentSalutation(student?.parentName, student?.parentTitle);
  const studentName = student?.name || 'öğrencimiz';
  const lines = [
    `${salutation}, ${studentName} öğrencimizin bugünkü matematik dersi tamamlandı.`,
  ];

  if (payload.topicTitle) {
    lines.push(`• İşlenen Konu: ${payload.topicTitle}`);
  }
  if (payload.attendance || payload.understanding) {
    const att = STATUS_LABELS[payload.attendance] || payload.attendance || '-';
    const und = STATUS_LABELS[payload.understanding] || payload.understanding || '-';
    lines.push(`• Katılım: ${att} | Anlama: ${und}`);
  }
  if (payload.homeworkTitle) {
    const duePart = payload.homeworkDue ? ` (${payload.homeworkDue})` : '';
    lines.push(`• Ödev: ${payload.homeworkTitle}${duePart}`);
  }
  if (payload.parentComment) {
    lines.push(`• Değerlendirme: ${payload.parentComment}`);
  }
  if (payload.eveningQuestion) {
    lines.push(`• Bu akşam sorabilirsiniz: ${payload.eveningQuestion}`);
  }

  lines.push('İyi akşamlar dilerim. – Halil Hoca');
  return lines.join('\n');
}

export function buildLessonRequestApprovalMessage(req, matchedStudent) {
  const parentName = req?.parentName || matchedStudent?.parentName || '';
  const parentTitle = req?.parentTitle || matchedStudent?.parentTitle || '';
  const salutation = formatParentSalutation(parentName, parentTitle);
  const day = req?.day || '';
  const timeSlot = req?.timeSlot || '';
  const lessonType = req?.lessonType ? ` (${req.lessonType})` : '';
  const gradePart = req?.grade ? ` ${req.grade}` : '';
  return `${salutation},${gradePart} ${day} ${timeSlot}${lessonType} için oluşturduğunuz özel ders talebiniz onaylanmıştır. Dersimiz programımıza eklendi, görüşmek üzere! – Halil Hoca`;
}

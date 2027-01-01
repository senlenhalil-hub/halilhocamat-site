import { extractStartTimeKey, TURKISH_DAYS_ORDER } from '../data/teacherWeeklyLessons.js';
import { addDaysIstanbulIso, getIstanbulTodayIso, getIstanbulWeekdayName } from './dateTr.js';

export const LESSON_STATUS_META = {
  planned: {
    id: 'planned',
    label: 'Planlandı',
    pill: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
    dot: 'bg-indigo-500',
    cardBorder: 'border-indigo-200 dark:border-indigo-800',
  },
  completed: {
    id: 'completed',
    label: 'Tamamlandı',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    dot: 'bg-emerald-500',
    cardBorder: 'border-emerald-200 dark:border-emerald-800',
  },
  cancelled: {
    id: 'cancelled',
    label: 'İptal',
    pill: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
    dot: 'bg-rose-500',
    cardBorder: 'border-rose-200 dark:border-rose-800',
  },
  makeup: {
    id: 'makeup',
    label: 'Telafi Gerekli',
    pill: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    dot: 'bg-amber-500',
    cardBorder: 'border-amber-200 dark:border-amber-800',
  },
  rescheduled: {
    id: 'rescheduled',
    label: 'Ertelendi',
    pill: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    dot: 'bg-slate-400',
    cardBorder: 'border-slate-200 dark:border-slate-700',
  },
};

export function normalizeLessonStatus(raw) {
  const s = String(raw || '').toLocaleLowerCase('tr-TR').trim();
  if (!s || s === 'completed' || s === 'tamamlandı' || s === 'tamamlandi') return 'completed';
  if (s === 'cancelled' || s === 'iptal' || s === 'iptal edildi') return 'cancelled';
  if (s === 'makeup' || s === 'telafi' || s === 'telafi gerekli') return 'makeup';
  if (s === 'rescheduled' || s === 'ertelendi') return 'rescheduled';
  if (s === 'planned' || s === 'planlandı' || s === 'planlandi') return 'planned';
  return 'completed';
}

export function isCountableCompletedLesson(log) {
  if (!log) return false;
  const st = normalizeLessonStatus(log.lessonStatus || log.status || 'completed');
  return st === 'completed';
}

export function getRequestStatusMeta(rawStatus) {
  const s = String(rawStatus || '').toLocaleLowerCase('tr-TR').trim();
  if (s === 'onaylandi' || s === 'approved' || s === 'onaylandı') {
    return { id: 'onaylandi', label: 'Onaylandı', pill: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800' };
  }
  if (s === 'alternatif' || s === 'alternative') {
    return { id: 'alternatif', label: 'Alternatif Saat', pill: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800' };
  }
  if (s === 'reddedildi' || s === 'rejected') {
    return { id: 'reddedildi', label: 'Reddedildi', pill: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800' };
  }
  return { id: 'bekliyor', label: 'Onay Bekliyor', pill: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800' };
}

export function getRequestTypeLabel(type) {
  const t = String(type || 'new').toLowerCase();
  if (t === 'makeup') return 'Telafi Talebi';
  if (t === 'reschedule') return 'Erteleme Talebi';
  return 'Yeni Ders Talebi';
}

export function getNextDateForTurkishDay(dayName, fromIso = getIstanbulTodayIso()) {
  const todayName = getIstanbulWeekdayName(fromIso);
  const todayIdx = TURKISH_DAYS_ORDER.indexOf(todayName);
  const targetIdx = TURKISH_DAYS_ORDER.indexOf(dayName);
  if (todayIdx === -1 || targetIdx === -1) return fromIso;
  const diff = (targetIdx - todayIdx + 7) % 7;
  return addDaysIstanbulIso(fromIso, diff);
}

export function normalizeSlotStartHHMM(timeStr) {
  const key = extractStartTimeKey(timeStr);
  return key === '99:99' ? '17:00' : key;
}

/**
 * Bir öğrencinin onaylı & gelecek derslerini (plannedLessons + haftalık eşleşmeler) tek kaynaktan sıralar.
 */
export function getUpcomingLessonsForStudent(student, { todayIso = getIstanbulTodayIso() } = {}) {
  const raw = Array.isArray(student?.plannedLessons) ? student.plannedLessons : [];
  return raw
    .filter((ls) => {
      if (!ls) return false;
      const st = normalizeLessonStatus(ls.status || 'planned');
      if (st === 'cancelled' || st === 'rescheduled' || st === 'completed') return false;
      if (ls.date && ls.date < todayIso) return false;
      return true;
    })
    .sort((a, b) =>
      `${a.date || '9999-99-99'} ${normalizeSlotStartHHMM(a.time)}`.localeCompare(
        `${b.date || '9999-99-99'} ${normalizeSlotStartHHMM(b.time)}`
      )
    );
}

/**
 * Tek takvim kaynağında verilen tarih+saat için başka bir onaylı dersle çakışma olup olmadığını kontrol eder.
 */
export function findLessonConflict({ students = [], date, time, excludeLessonId = '', excludeStudentCode = '' }) {
  if (!date || !time) return null;
  const targetTime = normalizeSlotStartHHMM(time);
  for (const s of students || []) {
    if (s.archived) continue;
    for (const ls of s.plannedLessons || []) {
      if (!ls?.date) continue;
      if (excludeLessonId && ls.id === excludeLessonId) continue;
      if (excludeStudentCode && s.code === excludeStudentCode && ls.date === date && normalizeSlotStartHHMM(ls.time) === targetTime) continue;
      const st = normalizeLessonStatus(ls.status || 'planned');
      if (st === 'cancelled' || st === 'rescheduled') continue;
      if (ls.date === date && normalizeSlotStartHHMM(ls.time) === targetTime) {
        return { student: s, lesson: ls };
      }
    }
  }
  return null;
}

/**
 * Bir öğrencinin eşleştiği talepleri (student_code, telefon veya ad eşleşmesiyle) bulur.
 */
export function getRequestsForStudent(requests = [], student = null, submittedIds = []) {
  if (!student) return [];
  const normCode = String(student.code || '').trim().toUpperCase();
  const normPhone = String(student.parentPhone || '').replace(/\D/g, '').slice(-10);
  const normName = String(student.name || '').toLocaleLowerCase('tr-TR').trim();
  const idSet = new Set(Array.isArray(submittedIds) ? submittedIds : []);

  return (requests || []).filter((req) => {
    if (!req) return false;
    if (idSet.has(req.id)) return true;
    if (normCode && String(req.studentCode || '').trim().toUpperCase() === normCode) return true;
    const reqPhone = String(req.phone || '').replace(/\D/g, '').slice(-10);
    if (normPhone && reqPhone && reqPhone === normPhone) return true;
    const reqParent = String(req.parentName || '').toLocaleLowerCase('tr-TR');
    if (normName && reqParent.includes(normName)) return true;
    return false;
  });
}

/**
 * Sıradaki derse kalan süreyi insan dostu Türkçe metin olarak döndürür.
 */
export function formatTimeUntilLesson(dateIso, timeStr) {
  if (!dateIso) return '';
  const hhmm = normalizeSlotStartHHMM(timeStr);
  const target = new Date(`${dateIso}T${hhmm}:00+03:00`);
  if (Number.isNaN(target.getTime())) return '';
  const diffMs = target.getTime() - Date.now();
  if (diffMs <= 0) return 'Bugün / Yaklaşıyor';
  const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  if (days > 0) return `${days} gün ${hours > 0 ? `${hours} saat` : ''} kaldı`.trim();
  if (hours > 0) return `${hours} saat kaldı`;
  const mins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
  return `${mins} dk kaldı`;
}

/**
 * Bir dersin takvim rengini/durumunu belirler (Bugün için lessonLogs eşleşmesine bakar).
 */
export function resolveLessonDayStatus({ student, lesson, lessonDate }) {
  if (!lesson) return 'planned';
  if (lesson.status && lesson.status !== 'planned') {
    return normalizeLessonStatus(lesson.status);
  }
  const targetDate = lesson.date || lessonDate;
  if (!student || !targetDate) return 'planned';
  const matchedLog = (student.lessonLogs || []).find((l) => {
    if (lesson.id && l.plannedLessonId && l.plannedLessonId === lesson.id) return true;
    const lDate = String(l.isoDate || l.date || '').slice(0, 10);
    return lDate === targetDate;
  });
  if (matchedLog) {
    return normalizeLessonStatus(matchedLog.lessonStatus || matchedLog.status || 'completed');
  }
  return 'planned';
}

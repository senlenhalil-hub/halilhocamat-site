import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
  MessageSquare,
  RotateCcw,
  Send,
  Star,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { parseLessonDateObj } from '../LessonPackageTracker';
import {
  TURKISH_DAYS_ORDER,
  extractStartTimeKey,
  getTurkishDayNameFromDate,
} from '../../data/teacherWeeklyLessons';
import {
  buildTodayLessonReminderMessage,
  getParentPhone,
} from '../../lib/whatsappTemplates';
import { getIstanbulTodayIso } from '../../lib/dateTr';
import {
  LESSON_STATUS_META,
  getRequestTypeLabel,
  resolveLessonDayStatus,
} from '../../lib/calendarSync';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Günaydın, Halil Hocam';
  if (h < 18) return 'İyi dersler, Halil Hocam';
  return 'İyi akşamlar, Halil Hocam';
}

function getWeekBoundsIso() {
  const now = new Date();
  const day = now.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const start = new Date(now);
  start.setDate(now.getDate() + diffToMon);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

export default function TeacherTodayView({
  students,
  weeklyLessons = [],
  schedule = [],
  requests,
  reviews,
  buildWhatsAppUrl,
  settings,
  onOpenFinishLesson,
  onOpenAddStudentWithName,
  onRescheduleLesson,
  onApproveRequest,
  onUpdateRequestStatus,
  onDeleteRequest,
  onQuickAnswerQuestion,
  onApproveHomework,
  onRequestHomeworkRevision,
  onApproveReview,
  onDeleteReview,
  onOpenStudent,
}) {
  const [inlineAnswers, setInlineAnswers] = useState({});
  const [answeringId, setAnsweringId] = useState('');
  const [pendingFilter, setPendingFilter] = useState('all'); // 'all' | 'request' | 'homework' | 'question' | 'review'
  const [revisionHwKey, setRevisionHwKey] = useState('');
  const [revisionNote, setRevisionNote] = useState('');
  const [altReqId, setAltReqId] = useState('');
  const [altReqNote, setAltReqNote] = useState('');

  const todayIso = getIstanbulTodayIso();
  const todayDayName = getTurkishDayNameFromDate(new Date());
  const formattedDate = useMemo(
    () =>
      new Date().toLocaleDateString('tr-TR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
    []
  );

  const findStudentByName = (name) => {
    const q = String(name || '').toLocaleLowerCase('tr-TR').trim();
    if (!q) return null;
    return (students || []).find((s) => String(s.name || '').toLocaleLowerCase('tr-TR').trim() === q) || null;
  };

  // Bugünkü ve bu haftaki dersler (tek kaynak: haftalık program + takvim dolu + planlı dersler)
  const { todaysLessons, weekLessonsCount } = useMemo(() => {
    const { start, end } = getWeekBoundsIso();
    const todayList = [];
    let weekCount = 0;
    const coveredKeys = new Set();

    for (const wl of weeklyLessons || []) {
      weekCount += 1;
      coveredKeys.add(`${wl.day}|${extractStartTimeKey(wl.time).slice(0, 2)}`);
      if (wl.day === todayDayName) {
        const matched = findStudentByName(wl.studentName);
        todayList.push({
          id: wl.id,
          date: todayIso,
          time: wl.time,
          title: wl.note || 'Haftalık Özel Ders',
          studentName: wl.studentName,
          student: matched,
          isWeekly: true,
        });
      }
    }

    for (const dayObj of schedule || []) {
      for (const slot of dayObj.slots || []) {
        if (slot.status !== 'dolu') continue;
        const key = `${dayObj.day}|${extractStartTimeKey(slot.time).slice(0, 2)}`;
        if (coveredKeys.has(key)) continue;
        weekCount += 1;
        if (dayObj.day === todayDayName) {
          todayList.push({
            id: `sched-${slot.id}`,
            date: todayIso,
            time: slot.time,
            title: 'Takvimde Dolu Özel Ders',
            studentName: 'Özel Ders',
            student: null,
            isWeekly: true,
          });
        }
      }
    }

    for (const s of students || []) {
      if (s.archived) continue;
      for (const ls of s.plannedLessons || []) {
        if (!ls?.date) continue;
        if (ls.status === 'rescheduled') continue;
        if (ls.date === todayIso) {
          todayList.push({
            ...ls,
            studentName: s.name,
            student: s,
            isWeekly: false,
          });
        }
        const dt = new Date(`${ls.date}T12:00:00`);
        if (!Number.isNaN(dt.getTime()) && dt >= start && dt <= end) {
          weekCount += 1;
        }
      }
    }

    todayList.sort((a, b) =>
      extractStartTimeKey(a.time).localeCompare(extractStartTimeKey(b.time))
    );
    return { todaysLessons: todayList, weekLessonsCount: weekCount };
  }, [students, weeklyLessons, schedule, todayIso, todayDayName]);

  // Bekleyen İşler (gruplanmış: talepler + ödev onayları + sorular + yorumlar)
  const pendingItems = useMemo(() => {
    const items = [];
    for (const req of requests || []) {
      if (req.status !== 'onaylandi' && req.status !== 'reddedildi') {
        items.push({ kind: 'request', id: `req-${req.id}`, req });
      }
    }
    for (const s of students || []) {
      if (s.archived) continue;
      for (const hw of s.homeworks || []) {
        if (hw.studentSubmitted && hw.status !== 'Tamamlandı') {
          items.push({ kind: 'homework', id: `hw-${s.code}-${hw.id}`, student: s, homework: hw });
        }
      }
      for (const q of s.askedQuestions || []) {
        if (q.status === 'waiting') {
          items.push({ kind: 'question', id: `q-${s.code}-${q.id}`, student: s, question: q });
        }
      }
    }
    for (const rev of reviews || []) {
      if (rev.status === 'pending') {
        items.push({ kind: 'review', id: `rev-${rev.id}`, review: rev });
      }
    }
    return items;
  }, [requests, students, reviews]);

  const pendingCounts = useMemo(
    () => ({
      all: pendingItems.length,
      request: pendingItems.filter((i) => i.kind === 'request').length,
      homework: pendingItems.filter((i) => i.kind === 'homework').length,
      question: pendingItems.filter((i) => i.kind === 'question').length,
      review: pendingItems.filter((i) => i.kind === 'review').length,
    }),
    [pendingItems]
  );

  const visiblePending =
    pendingFilter === 'all'
      ? pendingItems
      : pendingItems.filter((i) => i.kind === pendingFilter);

  // İlgi İsteyenler
  const attentionStudents = useMemo(() => {
    const now = Date.now();
    const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
    const list = [];

    for (const s of students || []) {
      if (s.archived) continue;
      const reasons = [];

      const pendingHw = (s.homeworks || []).filter((h) => h.status !== 'Tamamlandı');
      if (pendingHw.length >= 2) {
        reasons.push(`${pendingHw.length} bekleyen ödev`);
      }

      if (s.understanding === 'red' || s.understanding === 'yellow') {
        reasons.push(s.understanding === 'red' ? 'Anlama düzeyi düşük' : 'Anlama takibi gerekli');
      }

      const logs = Array.isArray(s.lessonLogs) ? s.lessonLogs : [];
      if (logs.length > 0) {
        let latestMs = 0;
        for (const l of logs) {
          const d = parseLessonDateObj(l.date);
          if (d && d.getTime() > latestMs) latestMs = d.getTime();
        }
        if (latestMs > 0 && now - latestMs > fourteenDaysMs) {
          reasons.push('2+ haftadır ders yapılmadı');
        }
      }

      if (reasons.length > 0) {
        list.push({ student: s, reasons });
      }
    }
    return list;
  }, [students]);

  const handleInlineAnswerSubmit = async (student, question) => {
    const key = `${student.code}-${question.id}`;
    const text = (inlineAnswers[key] || '').trim();
    if (!text) return;
    setAnsweringId(key);
    try {
      await onQuickAnswerQuestion(student, question, text);
      setInlineAnswers((p) => {
        const next = { ...p };
        delete next[key];
        return next;
      });
    } finally {
      setAnsweringId('');
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Selam, Tarih ve 3 Temiz Özet Sayı */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div>
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 capitalize">
            {formattedDate}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
            {getGreeting()}
          </h2>
        </div>

        <div className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800 pt-3">
          <div className="pr-3">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Bugünkü Ders</div>
            <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-0.5">
              {todaysLessons.length}
            </div>
          </div>
          <div className="px-3">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Bekleyen İş</div>
            <div
              className={`text-2xl font-black mt-0.5 ${
                pendingItems.length > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {pendingItems.length}
            </div>
          </div>
          <div className="pl-3">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Bu Hafta</div>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
              {weekLessonsCount}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Bugünkü Dersler (Saat sırasıyla + canlı durum rengi) */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600" />
            <span>Bugünkü Dersler ({todayDayName})</span>
          </h3>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Saat sırasıyla
          </span>
        </div>

        {todaysLessons.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Bugün ({todayDayName}) için özel ders görünmüyor.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {todaysLessons.map((ls) => {
              const statusId = resolveLessonDayStatus({ student: ls.student, lesson: ls, lessonDate: todayIso });
              const statusMeta = LESSON_STATUS_META[statusId] || LESSON_STATUS_META.planned;
              const existingLog = ls.student
                ? (ls.student.lessonLogs || []).find(
                    (l) => (ls.id && l.plannedLessonId === ls.id) || String(l.isoDate || l.date || '').slice(0, 10) === todayIso
                  ) || null
                : null;
              const pendingHws = ls.student
                ? (ls.student.homeworks || []).filter((h) => h.status !== 'Tamamlandı')
                : [];

              return (
                <div
                  key={`${ls.student?.code || 'wl'}-${ls.id}`}
                  className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-extrabold tabular-nums">
                        {ls.time || 'Saat yok'}
                      </span>
                      {ls.student ? (
                        <button
                          type="button"
                          onClick={() => onOpenStudent(ls.student.code)}
                          className="text-sm font-extrabold text-slate-900 dark:text-white hover:text-indigo-600 truncate"
                        >
                          {ls.studentName}
                        </button>
                      ) : (
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                          {ls.studentName}
                        </span>
                      )}
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-bold ${statusMeta.pill}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                        {statusMeta.label}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {ls.title || 'Birebir Matematik Dersi'}
                      {ls.student && pendingHws.length > 0 ? ` • ${pendingHws.length} bekleyen ödev` : ''}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        ls.student
                          ? onOpenFinishLesson(ls.student, {
                              plannedLesson: ls.isWeekly ? null : ls,
                              existingLog,
                            })
                          : onOpenAddStudentWithName?.(ls.studentName)
                      }
                      className="min-h-[40px] px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {!ls.student ? 'Öğrenci Ekle' : existingLog ? 'Dersi Düzenle' : 'Dersi Bitir'}
                      </span>
                    </button>
                    {ls.student && !ls.isWeekly && (
                      <button
                        type="button"
                        onClick={() => onRescheduleLesson(ls.student, ls)}
                        className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1"
                      >
                        <CalendarClock className="w-3.5 h-3.5" />
                        <span>Ertele</span>
                      </button>
                    )}
                    <a
                      href={buildWhatsAppUrl(
                        getParentPhone(ls.student, settings?.whatsappNumber),
                        buildTodayLessonReminderMessage(ls.student, ls.studentName, ls.time)
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-emerald-400 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Net Gruplanmış Bekleyen İşler (Ders Talepleri | Ödev Onayları | Öğrenci Soruları | Yorumlar) */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-indigo-600" />
              <span>Bekleyen İşler</span>
            </h3>
            {pendingItems.length > 0 && (
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300">
                {pendingItems.length} işlem
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: `Tümü (${pendingCounts.all})` },
              { id: 'request', label: `Ders Talepleri (${pendingCounts.request})` },
              { id: 'homework', label: `Ödev Onayları (${pendingCounts.homework})` },
              { id: 'question', label: `Öğrenci Soruları (${pendingCounts.question})` },
              ...(pendingCounts.review > 0 ? [{ id: 'review', label: `Yorumlar (${pendingCounts.review})` }] : []),
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setPendingFilter(t.id)}
                className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold border transition ${
                  pendingFilter === t.id
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {visiblePending.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Bu grupta onay veya yanıt bekleyen iş bulunmuyor.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {visiblePending.map((item) => {
              if (item.kind === 'request') {
                const req = item.req;
                const isAltOpen = altReqId === req.id;
                return (
                  <div key={item.id} className="p-4 sm:px-5 space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full border bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300">
                            {getRequestTypeLabel(req.requestType)}
                          </span>
                          <span className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                            {req.parentName}
                          </span>
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          {req.day} • {req.timeSlot} | {req.grade} | {req.lessonType}
                          {req.phone && req.phone !== 'Portal Talebi' ? ` | ${req.phone}` : ''}
                        </div>
                        {req.note && (
                          <div className="text-xs text-slate-500 dark:text-slate-400">Not: {req.note}</div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onApproveRequest(req)}
                          className="min-h-[38px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Onayla</span>
                        </button>
                        {onUpdateRequestStatus && (
                          <button
                            type="button"
                            onClick={() => {
                              setAltReqId(isAltOpen ? '' : req.id);
                              setAltReqNote(req.teacherNote || '');
                            }}
                            className="min-h-[38px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200"
                          >
                            Alternatif / Reddet
                          </button>
                        )}
                        {req.phone && req.phone !== 'Portal Talebi' && (
                          <a
                            href={buildWhatsAppUrl(
                              req.phone,
                              `Merhaba ${req.parentName}, ${req.day} ${req.timeSlot} özel ders talebiniz için ulaşıyorum.`
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="min-h-[38px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>WA</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteRequest(req)}
                          className="min-w-[38px] min-h-[38px] rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center"
                          aria-label="Talebi sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {isAltOpen && (
                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <input
                          value={altReqNote}
                          onChange={(e) => setAltReqNote(e.target.value)}
                          placeholder="Veliye iletilecek alternatif saat veya açıklama..."
                          className="flex-1 min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            await onUpdateRequestStatus(req, 'alternatif', altReqNote);
                            setAltReqId('');
                          }}
                          className="min-h-[38px] px-3 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold"
                        >
                          Alternatif Saat Öner
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await onUpdateRequestStatus(req, 'reddedildi', altReqNote);
                            setAltReqId('');
                          }}
                          className="min-h-[38px] px-3 rounded-xl bg-rose-600 text-white text-xs font-bold"
                        >
                          Reddet
                        </button>
                      </div>
                    )}
                  </div>
                );
              }

              if (item.kind === 'homework') {
                const { student, homework } = item;
                const hwKey = `${student.code}-${homework.id}`;
                const isRevOpen = revisionHwKey === hwKey;
                return (
                  <div key={item.id} className="p-4 sm:px-5 space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full border bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300">
                            Ödev Onayı
                          </span>
                          <span className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                            {student.name}
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                          {homework.title}
                        </div>
                        {homework.studentNote && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            Öğrenci notu: “{homework.studentNote}”
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onApproveHomework(student, homework)}
                          className="min-h-[38px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                        >
                          Onayla &amp; XP Ver
                        </button>
                        {onRequestHomeworkRevision && (
                          <button
                            type="button"
                            onClick={() => {
                              setRevisionHwKey(isRevOpen ? '' : hwKey);
                              setRevisionNote(homework.teacherFeedback || '');
                            }}
                            className="min-h-[38px] px-3 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-xs font-bold inline-flex items-center gap-1"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Tekrar Gözden Geçir</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {isRevOpen && (
                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <input
                          value={revisionNote}
                          onChange={(e) => setRevisionNote(e.target.value)}
                          placeholder="Öğrenci ve veliye ödev geri bildirimi (Örn: 7. ve 9. soruları tekrar dene)"
                          className="flex-1 min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            await onRequestHomeworkRevision(student, homework, revisionNote);
                            setRevisionHwKey('');
                            setRevisionNote('');
                          }}
                          className="min-h-[38px] px-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold"
                        >
                          Notu Gönder
                        </button>
                      </div>
                    )}
                  </div>
                );
              }

              if (item.kind === 'question') {
                const { student, question } = item;
                const qKey = `${student.code}-${question.id}`;
                return (
                  <div key={item.id} className="p-4 sm:px-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                          Öğrenci Sorusu
                        </span>
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                          {student.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenStudent(student.code, 'odev')}
                        className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                      >
                        Detay / Çizimle Çöz →
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      {question.note || 'Görsel soru gönderildi.'}
                    </p>
                    <div className="flex gap-2">
                      <input
                        value={inlineAnswers[qKey] || ''}
                        onChange={(e) =>
                          setInlineAnswers((p) => ({ ...p, [qKey]: e.target.value }))
                        }
                        placeholder="Yerinde kısa yanıt yazın..."
                        className="flex-1 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                      />
                      <button
                        type="button"
                        disabled={answeringId === qKey}
                        onClick={() => handleInlineAnswerSubmit(student, question)}
                        className="min-h-[40px] px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Yanıtla</span>
                      </button>
                    </div>
                  </div>
                );
              }

              // review
              const rev = item.review;
              return (
                <div
                  key={item.id}
                  className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1">
                        <Star className="w-3 h-3" /> Veli Yorumu
                      </span>
                      <span className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                        {rev.author}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">“{rev.text}”</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onApproveReview(rev)}
                      className="min-h-[38px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                    >
                      Yayınla
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteReview(rev)}
                      className="min-w-[38px] min-h-[38px] rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center"
                      aria-label="Yorumu sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. İlgi İsteyen Öğrenciler */}
      {attentionStudents.length > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              İlgi İsteyen Öğrenciler ({attentionStudents.length})
            </h3>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {attentionStudents.map(({ student, reasons }) => (
              <button
                key={student.code}
                type="button"
                onClick={() => onOpenStudent(student.code)}
                className="w-full text-left px-4 sm:px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                    {student.name} <span className="text-xs font-normal text-slate-500">({student.grade})</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {reasons.map((r, i) => (
                      <span
                        key={i}
                        className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
                <UserCheck className="w-4 h-4 text-indigo-600 shrink-0" />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

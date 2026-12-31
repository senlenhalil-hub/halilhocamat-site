import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
  MessageSquare,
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

function getTodayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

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
  onDeleteRequest,
  onQuickAnswerQuestion,
  onApproveHomework,
  onApproveReview,
  onDeleteReview,
  onOpenStudent,
}) {
  const [inlineAnswers, setInlineAnswers] = useState({});
  const [answeringId, setAnsweringId] = useState('');

  const todayIso = getTodayIso();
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

  // Bugünkü ve bu haftaki dersler (saat sırasıyla: haftalık program + takvim dolu saatler + tek seferlik planlı)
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

  // Bekleyen İşler (talepler + sorular + ödev onayları + yorum onayları)
  const pendingItems = useMemo(() => {
    const items = [];
    for (const req of requests || []) {
      if (req.status !== 'onaylandi') {
        items.push({ kind: 'request', id: `req-${req.id}`, req });
      }
    }
    for (const s of students || []) {
      if (s.archived) continue;
      for (const q of s.askedQuestions || []) {
        if (q.status === 'waiting') {
          items.push({ kind: 'question', id: `q-${s.code}-${q.id}`, student: s, question: q });
        }
      }
      for (const hw of s.homeworks || []) {
        if (hw.studentSubmitted && hw.status !== 'Tamamlandı') {
          items.push({ kind: 'homework', id: `hw-${s.code}-${hw.id}`, student: s, homework: hw });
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
      {/* Selam, Tarih ve 3 Sayı */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 capitalize">
              {formattedDate}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {getGreeting()}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 p-3.5">
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Bugünkü Ders</div>
            <div className="text-2xl font-extrabold text-indigo-700 dark:text-indigo-300 mt-0.5">
              {todaysLessons.length}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3.5">
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Bekleyen İş</div>
            <div
              className={`text-2xl font-extrabold mt-0.5 ${
                pendingItems.length > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {pendingItems.length}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3.5">
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Bu Haftaki Ders</div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {weekLessonsCount}
            </div>
          </div>
        </div>
      </div>

      {/* Bugünkü Dersler */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600" />
            <span>Bugünkü Dersler ({todayDayName})</span>
          </h3>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Saat sırasıyla
          </span>
        </div>

        {todaysLessons.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-center text-sm text-slate-500 dark:text-slate-400">
            Bugün ({todayDayName}) için özel ders görünmüyor. Aşağıdan haftalık programınızı görebilirsiniz.
          </div>
        ) : (
          <div className="space-y-2.5">
            {todaysLessons.map((ls) => (
              <div
                key={`${ls.student?.code || 'wl'}-${ls.id}`}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">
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
                    {ls.student?.grade && (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {ls.student.grade}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
                    {ls.title || 'Birebir Matematik Dersi'}
                  </div>
                  {ls.student && (() => {
                    const unresolvedMistake = (ls.student.mistakes || []).find((m) => !m?.solved);
                    const pendingHws = (ls.student.homeworks || []).filter((h) => h.status !== 'Tamamlandı');
                    const missingHw = pendingHws.find((h) => h.status === 'Eksik') || pendingHws[0];
                    const todayQ =
                      ls.student.parentQuestion ||
                      ls.student.eveningQuestion ||
                      ls.student.lessonLogs?.[0]?.topicSummary ||
                      '';
                    return (
                      <div className="mt-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 px-3 py-2 text-[11px] space-y-1">
                        <div className="font-extrabold text-indigo-700 dark:text-indigo-300">
                          ⚡ Ders Öncesi 30 sn Özet
                        </div>
                        <div className="text-slate-700 dark:text-slate-200">
                          <span className="font-bold">Son Hata:</span>{' '}
                          {unresolvedMistake
                            ? `${unresolvedMistake.topic}${unresolvedMistake.note ? ` (${unresolvedMistake.note})` : ''}`
                            : 'Açık hata kaydı yok'}
                        </div>
                        <div className="text-slate-700 dark:text-slate-200">
                          <span className="font-bold">Eksik / Bekleyen Ödev:</span>{' '}
                          {missingHw ? `${missingHw.title} (${pendingHws.length} adet)` : 'Eksik ödev yok'}
                        </div>
                        <div className="text-slate-700 dark:text-slate-200">
                          <span className="font-bold">Bugün Sorulacak:</span>{' '}
                          {todayQ || 'Son dersin kısa mantık sorusu'}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      ls.student
                        ? onOpenFinishLesson(ls.student)
                        : onOpenAddStudentWithName?.(ls.studentName)
                    }
                    className="min-h-[44px] px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{ls.student ? 'Dersi Bitir' : 'Öğrenci Ekle & Bitir'}</span>
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      getParentPhone(ls.student, settings?.whatsappNumber),
                      buildTodayLessonReminderMessage(ls.student, ls.studentName, ls.time)
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 ${
                      ls.student?.parentPhone
                        ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Veliye WhatsApp</span>
                  </a>
                  {ls.student && !ls.isWeekly && (
                    <button
                      type="button"
                      onClick={() => onRescheduleLesson(ls.student, ls)}
                      className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
                    >
                      <CalendarClock className="w-3.5 h-3.5" />
                      <span>Ertele</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Haftalık Özel Ders Programım (Dengeli 6 Gün Grid + Pazar Özeti) */}
      <section className="space-y-2.5">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <CalendarClock className="w-4 h-4 text-indigo-600" />
          <span>Haftalık Özel Ders Programım</span>
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {TURKISH_DAYS_ORDER.filter((d) => d !== 'Pazar').map((day) => {
            const dayLessons = (weeklyLessons || [])
              .filter((w) => w.day === day)
              .sort((a, b) => extractStartTimeKey(a.time).localeCompare(extractStartTimeKey(b.time)));
            const isToday = day === todayDayName;
            return (
              <div
                key={day}
                className={`rounded-2xl border p-3.5 space-y-2 ${
                  isToday
                    ? 'border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/50 dark:border-indigo-600'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {day} {isToday ? '• Bugün' : ''}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {dayLessons.length > 0 ? `${dayLessons.length} ders` : 'Boş'}
                  </span>
                </div>
                {dayLessons.length === 0 ? (
                  <div className="text-xs text-slate-400">Özel ders yok</div>
                ) : (
                  <div className="space-y-1.5">
                    {dayLessons.map((w) => {
                      const matched = findStudentByName(w.studentName);
                      return (
                        <div
                          key={w.id}
                          className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 px-2.5 py-1.5 text-xs"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              matched
                                ? onOpenStudent(matched.code)
                                : onOpenAddStudentWithName?.(w.studentName)
                            }
                            className="font-extrabold text-slate-900 dark:text-white hover:text-indigo-600 truncate text-left"
                          >
                            {w.studentName}
                          </button>
                          <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 shrink-0">
                            {w.time}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {(() => {
          const sundayLessons = (weeklyLessons || []).filter((w) => w.day === 'Pazar');
          const isSundayToday = todayDayName === 'Pazar';
          return (
            <div
              className={`rounded-2xl border px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs ${
                isSundayToday
                  ? 'border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/50 dark:border-indigo-600'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
              }`}
            >
              <span className="font-extrabold text-slate-900 dark:text-white">
                Pazar {isSundayToday ? '• Bugün' : ''}
              </span>
              {sundayLessons.length === 0 ? (
                <span className="text-slate-500 dark:text-slate-400">Planlı özel ders yok (Dinlenme / Kamp günü)</span>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {sundayLessons.map((w) => (
                    <span key={w.id} className="font-bold text-indigo-700 dark:text-indigo-300">
                      {w.studentName} ({w.time})
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
      </section>

      {/* Bekleyen İşler */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-indigo-600" />
            <span>Bekleyen İşler</span>
          </h3>
          {pendingItems.length > 0 && (
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
              {pendingItems.length} işlem
            </span>
          )}
        </div>

        {pendingItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Harika! Onay veya yanıt bekleyen iş bulunmuyor.
          </div>
        ) : (
          <div className="space-y-2.5">
            {pendingItems.map((item) => {
              if (item.kind === 'request') {
                const req = item.req;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                          Ders Talebi
                        </span>
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                          {req.parentName}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        {req.day} • {req.timeSlot} | {req.grade} | {req.lessonType} | {req.phone}
                      </div>
                      {req.note && (
                        <div className="text-xs text-slate-500 dark:text-slate-400">Not: {req.note}</div>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onApproveRequest(req)}
                        className="min-h-[44px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Onayla & WhatsApp Gönder</span>
                      </button>
                      <a
                        href={buildWhatsAppUrl(
                          req.phone,
                          `Merhaba ${req.parentName}, ${req.day} ${req.timeSlot} özel ders talebiniz için ulaşıyorum.`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => onDeleteRequest(req)}
                        className="min-w-[44px] min-h-[44px] rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center"
                        aria-label="Talebi sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              }

              if (item.kind === 'question') {
                const { student, question } = item;
                const qKey = `${student.code}-${question.id}`;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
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
                        className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                      />
                      <button
                        type="button"
                        disabled={answeringId === qKey}
                        onClick={() => handleInlineAnswerSubmit(student, question)}
                        className="min-h-[44px] px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Yanıtla</span>
                      </button>
                    </div>
                  </div>
                );
              }

              if (item.kind === 'homework') {
                const { student, homework } = item;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                          Ödev Onayı
                        </span>
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                          {student.name}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
                        {homework.title}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onApproveHomework(student, homework)}
                        className="min-h-[44px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                      >
                        Onayla & XP Ver
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenStudent(student.code, 'odev')}
                        className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200"
                      >
                        İncele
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
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1">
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
                      className="min-h-[44px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                    >
                      Yayınla
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteReview(rev)}
                      className="min-w-[44px] min-h-[44px] rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center"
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

      {/* İlgi İsteyenler */}
      <section className="space-y-3">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <span>İlgi İsteyen Öğrenciler</span>
        </h3>
        {attentionStudents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-center text-xs text-slate-500 dark:text-slate-400">
            Tüm aktif öğrencilerin takibi yolunda görünüyor.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-2.5">
            {attentionStudents.map(({ student, reasons }) => (
              <button
                key={student.code}
                type="button"
                onClick={() => onOpenStudent(student.code)}
                className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-indigo-300 dark:hover:border-indigo-700 transition flex items-center justify-between gap-3"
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
        )}
      </section>
    </div>
  );
}

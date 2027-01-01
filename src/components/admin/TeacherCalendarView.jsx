import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CalendarClock,
  Check,
  Pencil,
  Plus,
  Repeat,
  Trash2,
  X,
} from 'lucide-react';
import { extractStartTimeKey } from '../../data/teacherWeeklyLessons';
import {
  addDaysIstanbulIso,
  getIstanbulTodayIso,
  getIstanbulWeekdayName,
} from '../../lib/dateTr';
import {
  LESSON_STATUS_META,
  getRequestTypeLabel,
  resolveLessonDayStatus,
} from '../../lib/calendarSync';

const DAYS_ORDER = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

function getTurkishDayName(dateIso) {
  return getIstanbulWeekdayName(dateIso);
}

function getNextDateForDayName(dayName) {
  const todayIso = getIstanbulTodayIso();
  const todayName = getIstanbulWeekdayName(todayIso);
  const todayIdx = DAYS_ORDER.indexOf(todayName);
  const targetIdx = DAYS_ORDER.indexOf(dayName);
  if (todayIdx === -1 || targetIdx === -1) return todayIso;
  const diff = (targetIdx - todayIdx + 7) % 7;
  return addDaysIstanbulIso(todayIso, diff);
}

function addDaysIso(dateIso, days) {
  return addDaysIstanbulIso(dateIso, days);
}

export default function TeacherCalendarView({
  schedule,
  students,
  requests = [],
  weeklyLessons = [],
  onUpdateWeeklyLessons,
  onOpenFinishLesson,
  onApproveRequest,
  onToggleSlot,
  onAddSlot,
  onDeleteSlot,
  onPlanLessonsBulk,
  onRescheduleLesson,
  onDeletePlannedLesson,
  onNotify,
}) {
  const [viewMode, setViewMode] = useState('week'); // 'week' | 'day'
  const [selectedDay, setSelectedDay] = useState(
    () => getIstanbulWeekdayName(getIstanbulTodayIso()) || 'Pazartesi'
  );
  const [newSlotDay, setNewSlotDay] = useState('Pazartesi');
  const [newSlotTime, setNewSlotTime] = useState('');
  const [editingSlotName, setEditingSlotName] = useState(null); // { day, time, studentName }

  // Boş saatten ders planlama modalı
  const [planModal, setPlanModal] = useState(null); // { day, timeSlot, date, time, studentCodes, title, repeatWeeks }
  const [savingPlan, setSavingPlan] = useState(false);

  const findWeeklyLessonForSlot = (dayName, slotTime, slotStatus) => {
    const dayList = (weeklyLessons || []).filter((w) => w.day === dayName);
    const slotKey = extractStartTimeKey(slotTime);
    const exact = dayList.find((w) => extractStartTimeKey(w.time) === slotKey);
    if (exact) return exact;
    if (slotStatus === 'dolu') {
      return dayList.find((w) => extractStartTimeKey(w.time).slice(0, 2) === slotKey.slice(0, 2)) || null;
    }
    return null;
  };

  const handleSaveSlotStudentName = (e) => {
    e.preventDefault();
    if (!editingSlotName || !onUpdateWeeklyLessons) return;
    const { day, time, studentName } = editingSlotName;
    const trimmed = studentName.trim();
    const slotKey = extractStartTimeKey(time);
    const filtered = (weeklyLessons || []).filter(
      (w) => !(w.day === day && (extractStartTimeKey(w.time) === slotKey || extractStartTimeKey(w.time).slice(0, 2) === slotKey.slice(0, 2)))
    );
    const next = trimmed
      ? [...filtered, { id: `wl-${Date.now()}`, day, time, studentName: trimmed, note: 'Haftalık özel ders' }]
      : filtered;
    onUpdateWeeklyLessons(next);
    setEditingSlotName(null);
    onNotify?.(trimmed ? `${day} ${time} → ${trimmed} kaydedildi.` : 'Ders ismi kaldırıldı.');
  };

  const visibleDays = useMemo(() => {
    const list = Array.isArray(schedule) ? schedule : [];
    if (viewMode === 'day') {
      return list.filter((d) => d.day === selectedDay);
    }
    return list;
  }, [schedule, viewMode, selectedDay]);

  const allPlanned = useMemo(() => {
    const items = [];
    for (const s of students || []) {
      if (s.archived) continue;
      for (const ls of s.plannedLessons || []) {
        items.push({ ...ls, student: s, dayName: getTurkishDayName(ls.date) });
      }
    }
    items.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
    return items;
  }, [students]);

  const conflictWarning = useMemo(() => {
    if (!planModal?.date || !planModal?.time) return '';
    const hit = allPlanned.find(
      (ls) => ls.date === planModal.date && String(ls.time || '').slice(0, 5) === String(planModal.time).slice(0, 5)
    );
    if (hit) {
      return `Dikkat: ${planModal.date} ${planModal.time} saatinde ${hit.student.name} ile başka bir planlı ders görünüyor.`;
    }
    return '';
  }, [planModal?.date, planModal?.time, allPlanned]);

  const openPlanFromSlot = (dayName, slot) => {
    const startTime = String(slot.time || '').split(/[–-]/)[0].trim().replace('.', ':') || '17:00';
    setPlanModal({
      day: dayName,
      timeSlot: slot.time,
      date: getNextDateForDayName(dayName),
      time: startTime.length === 4 ? `0${startTime}` : startTime,
      studentCodes: students?.[0]?.code ? [students[0].code] : [],
      title: 'Birebir Matematik Dersi',
      repeatWeeks: 1,
    });
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();
    if (!planModal?.date || !planModal?.time || planModal.studentCodes.length === 0) {
      onNotify?.('Lütfen öğrenci, tarih ve saat seçin.', 'error');
      return;
    }
    setSavingPlan(true);
    try {
      const weeks = Math.max(1, Math.min(8, Number(planModal.repeatWeeks) || 1));
      const entries = [];
      for (let w = 0; w < weeks; w += 1) {
        entries.push({
          date: addDaysIso(planModal.date, w * 7),
          time: planModal.time,
          title: planModal.title.trim() || 'Birebir Matematik Dersi',
        });
      }
      await onPlanLessonsBulk(planModal.studentCodes, entries, {
        markSlotDay: planModal.day,
        markSlotTime: planModal.timeSlot,
      });
      setPlanModal(null);
    } catch (err) {
      onNotify?.(err?.message || 'Ders planlanamadı.', 'error');
    } finally {
      setSavingPlan(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Üst Kontroller */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
          <button
            type="button"
            onClick={() => setViewMode('week')}
            className={`min-h-[40px] px-3.5 rounded-lg text-xs font-bold transition ${
              viewMode === 'week'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Haftalık Görünüm
          </button>
          <button
            type="button"
            onClick={() => setViewMode('day')}
            className={`min-h-[40px] px-3.5 rounded-lg text-xs font-bold transition ${
              viewMode === 'day'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Günlük Görünüm
          </button>
        </div>

        {viewMode === 'day' && (
          <div className="flex flex-wrap gap-1.5">
            {[
              { full: 'Pazartesi', short: 'Pzt' },
              { full: 'Salı', short: 'Sal' },
              { full: 'Çarşamba', short: 'Çar' },
              { full: 'Perşembe', short: 'Per' },
              { full: 'Cuma', short: 'Cum' },
              { full: 'Cumartesi', short: 'Cmt' },
              { full: 'Pazar', short: 'Paz' },
            ].map((d) => (
              <button
                key={d.full}
                type="button"
                onClick={() => setSelectedDay(d.full)}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-bold border ${
                  selectedDay === d.full
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                {d.short}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Yeni Saat Dilimi Ekle */}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!newSlotTime.trim()) return;
          await onAddSlot(newSlotDay, newSlotTime.trim());
          setNewSlotTime('');
        }}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex flex-wrap gap-2"
      >
        <select
          value={newSlotDay}
          onChange={(e) => setNewSlotDay(e.target.value)}
          className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-bold text-slate-900 dark:text-white"
        >
          {DAYS_ORDER.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <input
          value={newSlotTime}
          onChange={(e) => setNewSlotTime(e.target.value)}
          placeholder="Saat aralığı (Örn: 17:00 – 18:30)"
          className="flex-1 min-w-[180px] min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
        />
        <button
          type="submit"
          className="min-h-[44px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Saat Ekle</span>
        </button>
      </form>

      {/* EN BAŞTA: BUGÜNÜN TAKVİMİ */}
      {(() => {
        const todayDayName = getTurkishDayName(getIstanbulTodayIso()) || 'Pazartesi';
        const todayObj = (schedule || []).find((d) => d.day === todayDayName);
        if (!todayObj) return null;
        return (
          <div className="rounded-3xl border-2 border-indigo-400/70 dark:border-indigo-700 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-600 text-white">
                  Bugün
                </span>
                <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  {todayObj.day}
                </h4>
              </div>
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                {(todayObj.slots || []).filter((s) => s.status === 'musait').length} müsait saat
              </span>
            </div>

            {(todayObj.slots || []).length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">Bugün için saat dilimi yok.</p>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {(todayObj.slots || []).map((slot) => {
                  const isAvailable = slot.status === 'musait';
                  const assigned = findWeeklyLessonForSlot(todayObj.day, slot.time, slot.status);
                  return (
                    <div
                      key={`today-${slot.id}`}
                      className={`rounded-2xl border p-2.5 flex items-center justify-between gap-2 ${
                        isAvailable
                          ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30'
                          : 'border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleSlot(todayObj.day, slot.id)}
                        className="text-left flex-1 min-w-0 space-y-1"
                        title="Durumu değiştir (Müsait / Dolu)"
                      >
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                            {slot.time}
                          </span>
                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                              isAvailable
                                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {isAvailable ? 'Müsait' : 'Dolu'}
                          </span>
                        </div>
                        {assigned?.studentName && !isAvailable && (
                          <div className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300 truncate">
                            {assigned.studentName}
                          </div>
                        )}
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingSlotName({
                              day: todayObj.day,
                              time: slot.time,
                              studentName: assigned?.studentName || '',
                            })
                          }
                          className="min-w-[36px] min-h-[36px] rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 flex items-center justify-center"
                          title="Öğrenci adı düzenle"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        {isAvailable && (
                          <button
                            type="button"
                            onClick={() => openPlanFromSlot(todayObj.day, slot)}
                            className="min-h-[36px] px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold"
                          >
                            Planla
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* AŞAĞISINDA: ANA SAYFADAKİ GİBİ KAYDIRMALI & DOKUNMALI HAFTALIK TAKVİM */}
      <div className="space-y-2">
        <div
          className={
            viewMode === 'day'
              ? 'grid grid-cols-1 gap-3'
              : 'flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory [-webkit-overflow-scrolling:touch] md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:overflow-visible md:pb-0'
          }
        >
          {visibleDays.map((dayObj) => {
            const isToday = dayObj.day === getTurkishDayName(getIstanbulTodayIso());
            return (
              <div
                key={dayObj.day}
                className={`rounded-3xl border bg-white dark:bg-slate-900 p-3.5 space-y-2.5 snap-start ${
                  viewMode === 'day' ? 'w-full' : 'min-w-[225px] md:min-w-0 shrink-0'
                } ${
                  isToday
                    ? 'border-indigo-400 dark:border-indigo-700'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 dark:border-slate-800">
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {dayObj.day} {isToday ? '• Bugün' : ''}
                  </h4>
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    {(dayObj.slots || []).filter((s) => s.status === 'musait').length} müsait
                  </span>
                </div>

                {(dayObj.slots || []).length === 0 ? (
                  <p className="text-xs text-slate-400 py-3 text-center">Saat dilimi yok.</p>
                ) : (
                  <div className={viewMode === 'day' ? 'grid sm:grid-cols-2 gap-2' : 'space-y-2'}>
                    {(dayObj.slots || []).map((slot) => {
                      const isAvailable = slot.status === 'musait';
                      const assigned = findWeeklyLessonForSlot(dayObj.day, slot.time, slot.status);
                      return (
                        <div
                          key={slot.id}
                          className={`rounded-2xl border p-2.5 space-y-2 transition ${
                            isAvailable
                              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/25'
                              : 'border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/20'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1.5">
                            <button
                              type="button"
                              onClick={() => onToggleSlot(dayObj.day, slot.id)}
                              className="text-left flex-1 min-w-0 space-y-1 active:scale-[0.98] transition"
                              title="Dokunarak Müsait / Dolu değiştir"
                            >
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                                    isAvailable
                                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                                  }`}
                                >
                                  {isAvailable ? 'Müsait' : 'Dolu'}
                                </span>
                                <span className="text-xs font-extrabold text-slate-900 dark:text-white tabular-nums">
                                  {slot.time}
                                </span>
                              </div>
                              {assigned?.studentName && !isAvailable && (
                                <div className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300 truncate">
                                  {assigned.studentName}
                                </div>
                              )}
                            </button>

                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingSlotName({
                                    day: dayObj.day,
                                    time: slot.time,
                                    studentName: assigned?.studentName || '',
                                  })
                                }
                                className="min-w-[34px] min-h-[34px] rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 flex items-center justify-center"
                                title="Öğrenci adı yaz / düzenle"
                                aria-label="Öğrenci adı düzenle"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteSlot(dayObj.day, slot.id)}
                                className="min-w-[34px] min-h-[34px] rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center"
                                aria-label="Saati sil"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {isAvailable && (
                            <button
                              type="button"
                              onClick={() => openPlanFromSlot(dayObj.day, slot)}
                              className="w-full min-h-[36px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold active:scale-[0.98] transition"
                            >
                              Bu Saate Ders Planla
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {viewMode === 'week' && (
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-1">
            ← Sağa-sola kaydırarak tüm haftayı inceleyin • Saate dokunup Müsait/Dolu değiştirin
          </p>
        )}
      </div>

      {/* Onay Bekleyen Ders / Telafi Talepleri (Takvimden Tek Tıkla Onay) */}
      {(() => {
        const pendingReqs = (requests || []).filter(
          (r) => r.status !== 'onaylandi' && r.status !== 'reddedildi'
        );
        if (pendingReqs.length === 0 || !onApproveRequest) return null;
        return (
          <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/30 p-4 space-y-2.5">
            <div className="text-xs font-extrabold text-amber-900 dark:text-amber-200">
              Onay Bekleyen Ders &amp; Telafi Talepleri ({pendingReqs.length})
            </div>
            <div className="divide-y divide-amber-200/60 dark:divide-amber-800/60">
              {pendingReqs.map((rq) => (
                <div key={rq.id} className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="font-extrabold text-slate-900 dark:text-white">{rq.parentName}</span>{' '}
                    <span className="text-slate-600 dark:text-slate-300">
                      — {getRequestTypeLabel(rq.requestType)} • {rq.day} {rq.timeSlot}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onApproveRequest(rq)}
                    className="min-h-[34px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold"
                  >
                    Takvime Onayla
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Yaklaşan Planlı Öğrenci Dersleri (Durum Rengi + Tıklayınca Birleşik Ders Yönetimi) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-600" />
            <span>Planlanmış Öğrenci Dersleri ({allPlanned.length})</span>
          </h4>
        </div>

        {allPlanned.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center">
            Henüz öğrenciye bağlı planlanmış ders yok. Müsait saatlerde &ldquo;Planla&rdquo;ya basarak ekleyebilirsiniz.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {allPlanned.map((ls) => {
              const stId = resolveLessonDayStatus({ student: ls.student, lesson: ls });
              const meta = LESSON_STATUS_META[stId] || LESSON_STATUS_META.planned;
              const existingLog = (ls.student.lessonLogs || []).find(
                (l) => l.plannedLessonId === ls.id || String(l.isoDate || l.date || '').slice(0, 10) === ls.date
              ) || null;
              return (
                <div
                  key={`${ls.student.code}-${ls.id}`}
                  className="py-2.5 flex flex-wrap items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => onOpenFinishLesson?.(ls.student, { plannedLesson: ls, existingLog })}
                    className="text-left min-w-0 flex-1 hover:opacity-85 transition"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                        {ls.student.name} • {ls.date} ({ls.dayName}) • {ls.time}
                      </span>
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${meta.pill}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                        {meta.label}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {ls.title}
                    </div>
                  </button>
                  <div className="flex items-center gap-1.5">
                    {onOpenFinishLesson && (
                      <button
                        type="button"
                        onClick={() => onOpenFinishLesson(ls.student, { plannedLesson: ls, existingLog })}
                        className="min-h-[36px] px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                      >
                        {existingLog ? 'Düzenle' : 'Dersi Yönet'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onRescheduleLesson(ls.student, ls)}
                      className="min-h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1"
                    >
                      <CalendarClock className="w-3.5 h-3.5" />
                      <span>Ertele</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePlannedLesson(ls.student, ls)}
                      className="min-w-[36px] min-h-[36px] rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center"
                      aria-label="Planlı dersi sil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Boş Saatten Ders Planlama Modalı */}
      {planModal && (
        <div className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[88dvh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Boş Saate Ders Planla
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {planModal.day} • {planModal.timeSlot}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPlanModal(null)}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="flex-1 overflow-y-auto p-5 space-y-4">
              {conflictWarning && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800 p-3 text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{conflictWarning}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Öğrenci(ler) — Grup dersi için birden fazla seçebilirsiniz
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1">
                  {(students || [])
                    .filter((s) => !s.archived)
                    .map((s) => {
                      const selected = planModal.studentCodes.includes(s.code);
                      return (
                        <button
                          key={s.code}
                          type="button"
                          onClick={() =>
                            setPlanModal((p) => ({
                              ...p,
                              studentCodes: selected
                                ? p.studentCodes.filter((c) => c !== s.code)
                                : [...p.studentCodes, s.code],
                            }))
                          }
                          className={`min-h-[38px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 ${
                            selected
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {selected && <Check className="w-3.5 h-3.5" />}
                          <span>{s.name}</span>
                        </button>
                      );
                    })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Tarih
                  </label>
                  <input
                    type="date"
                    value={planModal.date}
                    onChange={(e) => setPlanModal((p) => ({ ...p, date: e.target.value }))}
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Saat
                  </label>
                  <input
                    type="time"
                    value={planModal.time}
                    onChange={(e) => setPlanModal((p) => ({ ...p, time: e.target.value }))}
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Ders Başlığı / Not
                </label>
                <input
                  value={planModal.title}
                  onChange={(e) => setPlanModal((p) => ({ ...p, title: e.target.value }))}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 mb-1 flex items-center gap-1.5">
                  <Repeat className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Haftalık Tekrar</span>
                </label>
                <select
                  value={planModal.repeatWeeks}
                  onChange={(e) => setPlanModal((p) => ({ ...p, repeatWeeks: Number(e.target.value) }))}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-bold text-slate-900 dark:text-white"
                >
                  <option value={1}>Tek seferlik (1 hafta)</option>
                  <option value={2}>2 hafta tekrarla</option>
                  <option value={4}>4 hafta tekrarla (aylık)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={savingPlan}
                className="w-full min-h-[48px] rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-extrabold"
              >
                {savingPlan ? 'Planlanıyor...' : 'Dersi Planla & Hatırlatma Kur'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Saat Dilimi Öğrenci Adı Düzenleme Modalı */}
      {editingSlotName && (
        <div className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-sm bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Ders Öğrencisi
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {editingSlotName.day} • {editingSlotName.time} (yalnızca siz görürsünüz)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingSlotName(null)}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveSlotStudentName} className="space-y-3">
              <input
                autoFocus
                value={editingSlotName.studentName}
                onChange={(e) =>
                  setEditingSlotName((p) => ({ ...p, studentName: e.target.value }))
                }
                placeholder="Örn: Belis, Eliz, Can..."
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-extrabold"
              >
                Kaydet
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

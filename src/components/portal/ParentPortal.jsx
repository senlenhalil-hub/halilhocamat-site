import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  Clock,
  ExternalLink,
  FileText,
  HelpCircle,
  Loader2,
  MessageCircle,
  Plus,
  Send,
  TrendingUp,
  Video,
  X,
} from 'lucide-react';
import LessonPackageTracker, { parseLessonDateObj } from '../LessonPackageTracker';
import CurriculumProgressMap from '../CurriculumProgressMap';
import LevelProgressCard from '../gamification/LevelProgressCard';
import NotificationSettingsAndInbox from '../pwa/NotificationSettingsAndInbox';
import { analyzeStudent } from '../../lib/academicAnalysisEngine';
import {
  formatTimeUntilLesson,
  getRequestStatusMeta,
  getRequestTypeLabel,
  getRequestsForStudent,
  getUpcomingLessonsForStudent,
  isCountableCompletedLesson,
} from '../../lib/calendarSync';

function statusBadge(level) {
  const raw = String(level || '').trim();
  const low = raw.toLocaleLowerCase('tr-TR');
  if (low === 'green' || low === 'çok iyi' || low === 'iyi' || low === 'tam') {
    const label = low === 'green' ? 'İyi' : raw || 'İyi';
    return {
      dot: 'bg-emerald-500',
      pill: 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300',
      label,
    };
  }
  if (
    low === 'red' ||
    low === 'geliştirilmeli' ||
    low === 'eksik' ||
    low === 'düşük' ||
    low === 'katılmadı'
  ) {
    const label = low === 'red' ? 'Geliştirilmeli' : raw;
    return {
      dot: 'bg-rose-500',
      pill: 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-300',
      label,
    };
  }
  return {
    dot: 'bg-amber-500',
    pill: 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-300',
    label: low === 'yellow' ? 'Orta' : raw || 'Orta',
  };
}

function getHomeworkDisplayStatus(hw) {
  if (!hw) return { key: 'active', label: 'Aktif', pill: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800' };
  if (hw.status === 'Tamamlandı') {
    return { key: 'completed', label: 'Tamamlandı', pill: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800' };
  }
  if (hw.status === 'Eksik') {
    return { key: 'missing', label: 'Eksik', pill: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800' };
  }
  if (hw.status === 'Tekrar Gözden Geçir') {
    return { key: 'active', label: 'Tekrar Gözden Geçir', pill: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800' };
  }
  if (hw.studentSubmitted) {
    return { key: 'pending', label: 'Kontrol Bekliyor', pill: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800' };
  }
  return { key: 'active', label: 'Aktif', pill: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700' };
}

export default function ParentPortal({
  activeStudent,
  students = [],
  parentKnownCodes = [],
  portalSession,
  portalNavTab,
  onChangeTab,
  onUnreadCountChange,
  pushRefreshTick,
  requests = [],
  schedule = [],
  mySubmittedRequestIds = [],
  onSubmitPortalRequest,
  onOpenInstallModal,
  onNavigateActionUrl,
  displayTeacherName,
  portalTeacherWaUrl,
  studentCodeInput,
  setStudentCodeInput,
  showPortalCodeSwitcher,
  setShowPortalCodeSwitcher,
  onSwitchStudentCode,
  ScoreChart,
  notify,
}) {
  const [hwFilter, setHwFilter] = useState('active'); // 'active' | 'pending' | 'completed' | 'missing'
  const [reportModalOpen, setReportModalOpen] = useState(false);

  // Dersler sekmesi: Yeni / Telafi / Erteleme talep çekmecesi
  const [reqDrawerOpen, setReqDrawerOpen] = useState(false);
  const [reqType, setReqType] = useState('new'); // 'new' | 'makeup' | 'reschedule'
  const [reqTargetLessonId, setReqTargetLessonId] = useState('');
  const [reqDay, setReqDay] = useState('');
  const [reqTimeSlot, setReqTimeSlot] = useState('');
  const [reqLessonType, setReqLessonType] = useState('Online');
  const [reqNote, setReqNote] = useState('');
  const [reqBusy, setReqBusy] = useState(false);
  const [showLevelInfo, setShowLevelInfo] = useState(false);

  const rawStudentLogs = Array.isArray(activeStudent?.lessonLogs) ? activeStudent.lessonLogs : [];
  const studentLogs = useMemo(() => {
    return [...rawStudentLogs].sort((a, b) => {
      const dtA = parseLessonDateObj(a)?.getTime() || 0;
      const dtB = parseLessonDateObj(b)?.getTime() || 0;
      if (dtB !== dtA) return dtB - dtA;
      const crA = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
      const crB = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
      return crB - crA;
    });
  }, [rawStudentLogs]);

  // Geriye dönük: homeworks + yalnızca lessonLogs'ta yer alan ödevler birleşik
  const allHomeworks = useMemo(() => {
    const direct = Array.isArray(activeStudent?.homeworks) ? activeStudent.homeworks : [];
    const seenIds = new Set(direct.map((h) => h?.sourceLogId).filter(Boolean));
    const seenTitles = new Set(
      direct.map((h) => String(h?.title || '').trim().toLowerCase()).filter(Boolean)
    );
    const fromLogs = [];
    for (const log of studentLogs) {
      const hwText = String(log?.homework || log?.homeworkGiven || '').trim();
      if (!hwText) continue;
      if (seenIds.has(log.id) || seenTitles.has(hwText.toLowerCase())) continue;
      seenTitles.add(hwText.toLowerCase());
      fromLogs.push({
        id: `loghw-${log.id}`,
        sourceLogId: log.id,
        title: hwText,
        due: String(log.homeworkDueDate || '').trim() || 'Sonraki ders',
        topicSummary: String(log.topicSummary || '').trim(),
        status: 'Bekliyor',
      });
    }
    return [...direct, ...fromLogs];
  }, [activeStudent?.homeworks, studentLogs]);

  const hwBuckets = useMemo(() => {
    const active = [];
    const pending = [];
    const completed = [];
    const missing = [];
    for (const h of allHomeworks) {
      const st = getHomeworkDisplayStatus(h).key;
      if (st === 'completed') completed.push(h);
      else if (st === 'missing') missing.push(h);
      else if (st === 'pending') pending.push(h);
      else active.push(h);
    }
    return { active, pending, completed, missing };
  }, [allHomeworks]);

  const hwRate =
    allHomeworks.length > 0
      ? Math.round((hwBuckets.completed.length / allHomeworks.length) * 100)
      : Number(activeStudent?.homeworkRate ?? 0);

  const upcomingLessons = useMemo(
    () => getUpcomingLessonsForStudent(activeStudent),
    [activeStudent]
  );
  const nextPlannedLesson = upcomingLessons[0] || null;

  const latestLog = studentLogs[0] || null;
  const allTopics = Array.isArray(activeStudent?.topics) ? activeStudent.topics : [];
  const completedTopics = allTopics.filter((t) => t.status === 'Tamamlandı');

  const latestLessonDateRaw =
    latestLog?.date || activeStudent?.lastLessonSummary?.date || allTopics[0]?.date || '';
  const latestLessonDateObj = latestLessonDateRaw
    ? parseLessonDateObj({ date: latestLessonDateRaw, isoDate: latestLog?.isoDate })
    : null;
  const latestLessonDateDisplay = latestLessonDateObj
    ? latestLessonDateObj.toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : latestLessonDateRaw;

  const latestLessonTopic =
    latestLog?.topicSummary ||
    activeStudent?.lastLessonSummary?.topic ||
    allTopics[0]?.title ||
    '';

  const latestTeacherNote =
    latestLog?.teacherNote ||
    activeStudent?.lastLessonSummary?.teacherNote ||
    activeStudent?.weeklyNote ||
    '';

  const eveningQuestion =
    activeStudent?.parentQuestion ||
    activeStudent?.eveningQuestion ||
    '';

  const attendanceBadge = statusBadge(
    latestLog?.attendance || activeStudent?.attendance || activeStudent?.attendanceStatus || 'İyi'
  );
  const understandingBadge = statusBadge(
    latestLog?.understanding || latestLog?.understandingLevel || activeStudent?.understanding || 'İyi'
  );

  const approvedReports = Array.isArray(activeStudent?.approvedParentReports)
    ? activeStudent.approvedParentReports
    : [];
  const latestApprovedReport = approvedReports[0] || null;

  const nowDate = new Date();
  const currentMonthLabel = nowDate.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
  const monthlyLogsCount = studentLogs.filter((l) => {
    if (!isCountableCompletedLesson(l)) return false;
    const dt = parseLessonDateObj(l);
    return dt && dt.getMonth() === nowDate.getMonth() && dt.getFullYear() === nowDate.getFullYear();
  }).length;

  const myRequests = useMemo(
    () => getRequestsForStudent(requests, activeStudent, mySubmittedRequestIds),
    [requests, activeStudent, mySubmittedRequestIds]
  );

  const availableScheduleSlots = useMemo(() => {
    const out = [];
    for (const dayObj of schedule || []) {
      for (const sl of dayObj.slots || []) {
        if (sl.status === 'musait') {
          out.push({ day: dayObj.day, time: sl.time });
        }
      }
    }
    return out;
  }, [schedule]);

  const allScores = Array.isArray(activeStudent?.scores) ? activeStudent.scores : [];
  const latestScore = allScores.length > 0 ? allScores[allScores.length - 1] : null;
  const firstScore = allScores.length > 0 ? allScores[0] : null;
  const bestScoreVal =
    allScores.length > 0 ? Math.max(...allScores.map((s) => Number(s.value) || 0)) : null;
  const scoreDiffTotal =
    latestScore && firstScore && allScores.length > 1
      ? Number((Number(latestScore.value) - Number(firstScore.value)).toFixed(1))
      : null;

  const studentMistakes = Array.isArray(activeStudent?.mistakes) ? activeStudent.mistakes : [];
  const weakTopics = useMemo(() => {
    const items = [];
    const seen = new Set();
    const push = (t) => {
      const clean = String(t || '').trim();
      if (!clean) return;
      const key = clean.toLocaleLowerCase('tr-TR');
      if (seen.has(key)) return;
      seen.add(key);
      items.push(clean);
    };
    for (const log of studentLogs) {
      const u = String(log?.understanding || log?.understandingLevel || '').toLocaleLowerCase('tr-TR');
      if (u === 'red' || u === 'yellow' || u === 'geliştirilmeli' || u === 'düşük' || u === 'orta') {
        push(log.topicSummary);
      }
    }
    for (const m of studentMistakes) {
      if (!m?.resolved) push(m?.topic);
    }
    return items.slice(0, 6);
  }, [studentLogs, studentMistakes]);

  const studentInitials = activeStudent?.name
    ? activeStudent.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toLocaleUpperCase('tr-TR') || '')
        .join('')
    : 'VL';

  const currentTab = ['summary', 'lessons', 'homeworks', 'progress', 'profile'].includes(portalNavTab)
    ? portalNavTab
    : 'summary';

  const openRequestDrawer = (type = 'new', targetLesson = null) => {
    setReqType(type);
    setReqTargetLessonId(targetLesson?.id || upcomingLessons[0]?.id || '');
    const firstSlot = availableScheduleSlots[0];
    setReqDay(firstSlot?.day || 'Cumartesi');
    setReqTimeSlot(firstSlot?.time || '15:00 – 17:00');
    setReqNote('');
    setReqDrawerOpen(true);
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    if (!reqDay || !reqTimeSlot) {
      notify?.('Lütfen gün ve saat seçin.', 'error');
      return;
    }
    setReqBusy(true);
    try {
      const targetLesson = upcomingLessons.find((l) => l.id === reqTargetLessonId);
      const payload = {
        parentName: activeStudent.parentName
          ? `${activeStudent.parentName} (${activeStudent.name})`
          : activeStudent.name,
        phone: activeStudent.parentPhone || activeStudent.studentPhone || 'Portal Talebi',
        grade: activeStudent.grade || '8. Sınıf',
        lessonType: reqLessonType,
        day: reqDay,
        timeSlot: reqTimeSlot,
        studentCode: activeStudent.code,
        requestType: reqType,
        targetLessonId: reqType === 'reschedule' ? targetLesson?.id || '' : '',
        note: [
          reqType === 'reschedule' && targetLesson
            ? `Ertelenecek ders: ${targetLesson.date} ${targetLesson.time}`
            : null,
          reqNote.trim() || null,
        ]
          .filter(Boolean)
          .join(' · '),
      };
      if (onSubmitPortalRequest) {
        const res = await onSubmitPortalRequest(payload);
        if (res?.ok) {
          setReqDrawerOpen(false);
          setReqNote('');
          notify?.('Talebiniz öğretmeninize iletildi. Durumunu bu ekrandan takip edebilirsiniz.');
        } else {
          notify?.(res?.error || 'Talep gönderilemedi.', 'error');
        }
      }
    } finally {
      setReqBusy(false);
    }
  };

  const nearestDueHomework = hwBuckets.active[0] || hwBuckets.missing[0] || hwBuckets.pending[0] || null;
  const filteredHomeworks =
    hwFilter === 'pending'
      ? hwBuckets.pending
      : hwFilter === 'completed'
        ? hwBuckets.completed
        : hwFilter === 'missing'
          ? hwBuckets.missing
          : hwBuckets.active;

  return (
    <div className="space-y-4">
      {/* =====================================================================
          SEKME 1: ÖZET — SADECE 4 NET KART (3 SANİYEDE NET BİLGİ)
      ===================================================================== */}
      {currentTab === 'summary' && (
        <div className="space-y-4">
          {/* Öğrenci başlık şeridi */}
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <h2 className="text-lg font-black text-slate-900 dark:text-white truncate">
                {activeStudent.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {activeStudent.grade} • Veli Takip Özeti
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
              {activeStudent.code}
            </span>
          </div>

          {/* KART 1: SIRADAKİ DERS */}
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-700 dark:text-indigo-400">
                <Calendar className="w-4 h-4" />
                <span>Sıradaki Ders</span>
              </div>
              {nextPlannedLesson?.date && (
                <span className="rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                  {formatTimeUntilLesson(nextPlannedLesson.date, nextPlannedLesson.time)}
                </span>
              )}
            </div>

            {nextPlannedLesson ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="text-base font-extrabold text-slate-900 dark:text-white truncate">
                    {nextPlannedLesson.date} • {nextPlannedLesson.time}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <span>{nextPlannedLesson.title || 'Birebir Matematik Dersi'}</span>
                    <span className="text-slate-300 dark:text-slate-700">•</span>
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Video className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      {nextPlannedLesson.lessonType || 'Online / Birebir'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {nextPlannedLesson.meetingUrl && (
                    <a
                      href={nextPlannedLesson.meetingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 text-xs font-extrabold transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Derse Katıl</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => onChangeTab('lessons')}
                    className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-indigo-400 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 transition"
                  >
                    Dersler →
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Henüz planlanmış sıradaki ders bulunmuyor.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onChangeTab('lessons');
                    openRequestDrawer('new');
                  }}
                  className="shrink-0 min-h-[38px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 text-xs font-bold transition"
                >
                  Ders Talep Et
                </button>
              </div>
            )}
          </section>

          {/* KART 2: SON DERS & ÖĞRETMEN NOTU (+ kompakt akşam sorusu satırı) */}
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Son Ders &amp; Öğretmen Notu</span>
              </div>
              {latestLessonDateDisplay && (
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {latestLessonDateDisplay}
                </span>
              )}
            </div>

            {latestLessonTopic || latestTeacherNote ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                    {latestLessonTopic || 'Son Ders Kaydı'}
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-bold ${attendanceBadge.pill}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${attendanceBadge.dot}`} />
                      Katılım: {attendanceBadge.label}
                    </span>
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-bold ${understandingBadge.pill}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${understandingBadge.dot}`} />
                      Anlama: {understandingBadge.label}
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {latestTeacherNote || 'Bu ders için ek öğretmen yorumu henüz girilmedi.'}
                </p>

                {eveningQuestion && (
                  <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <HelpCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        Bu akşam sorabilirsiniz:{' '}
                      </span>
                      <span>“{eveningQuestion}”</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                İlk ders tamamlandığında işlenen konu ve öğretmen değerlendirmesi burada görünecektir.
              </p>
            )}
          </section>

          {/* KART 3: ÖDEV DURUMU (Sayaçlar + En yakın teslim tarihli ödev) */}
          <button
            type="button"
            onClick={() => onChangeTab('homeworks')}
            className="w-full text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 p-4 sm:p-5 shadow-sm space-y-3 transition"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                <ClipboardCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Ödev Durumu</span>
              </div>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-0.5">
                Tüm Ödevler <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                <div className="text-base font-black text-slate-900 dark:text-white">{hwBuckets.active.length}</div>
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Aktif</div>
              </div>
              <div className="py-1.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30">
                <div className="text-base font-black text-amber-700 dark:text-amber-300">{hwBuckets.pending.length}</div>
                <div className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">Kontrol</div>
              </div>
              <div className="py-1.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30">
                <div className="text-base font-black text-emerald-700 dark:text-emerald-300">{hwBuckets.completed.length}</div>
                <div className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">Tamam</div>
              </div>
              <div className="py-1.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30">
                <div className="text-base font-black text-rose-700 dark:text-rose-300">{hwBuckets.missing.length}</div>
                <div className="text-[10px] font-semibold text-rose-700 dark:text-rose-300">Eksik</div>
              </div>
            </div>

            {nearestDueHomework ? (
              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <span className="text-slate-500 dark:text-slate-400">Yaklaşan ödev: </span>
                  <span className="font-bold text-slate-900 dark:text-white truncate">
                    {nearestDueHomework.title}
                  </span>
                </div>
                {nearestDueHomework.due && (
                  <span className="shrink-0 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                    {nearestDueHomework.due}
                  </span>
                )}
              </div>
            ) : (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                Bekleyen aktif ödev bulunmuyor.
              </div>
            )}
          </button>

          {/* KART 4: AYLIK GELİŞİM RAPORU */}
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Aylık Gelişim Raporu</span>
              </div>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {latestApprovedReport
                  ? new Date(latestApprovedReport.approvedAt).toLocaleDateString('tr-TR')
                  : currentMonthLabel}
              </span>
            </div>

            {latestApprovedReport ? (
              <>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 line-clamp-3 leading-relaxed">
                  {latestApprovedReport.summary}
                </p>
                <div className="pt-1 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    Öğretmen onaylı rapor
                  </span>
                  <button
                    type="button"
                    onClick={() => setReportModalOpen(true)}
                    className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Tam Görünüm →
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                <span>
                  Bu ay <strong>{monthlyLogsCount} ders</strong> tamamlandı • Ödev oranı{' '}
                  <strong>%{hwRate}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setReportModalOpen(true)}
                  className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                >
                  Aylık Özeti Aç →
                </button>
              </div>
            )}
          </section>
        </div>
      )}

      {/* =====================================================================
          SEKME 2: DERSLER (Yaklaşan + Yeni/Telafi/Erteleme Talepleri + Geçmiş)
      ===================================================================== */}
      {currentTab === 'lessons' && (
        <div className="space-y-4">
          {/* 1. Yaklaşan Onaylı Dersler & Talep Aksiyonları */}
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Yaklaşan Dersler</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Planlı dersleriniz ve yeni/telafi talepleriniz tek yerden yönetilir.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => openRequestDrawer('new')}
                  className="min-h-[40px] px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Yeni Ders Talebi</span>
                </button>
                <button
                  type="button"
                  onClick={() => openRequestDrawer('reschedule', upcomingLessons[0])}
                  className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-amber-400 text-slate-800 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 transition"
                >
                  <CalendarClock className="w-3.5 h-3.5 text-amber-600" />
                  <span>Telafi / Ertele</span>
                </button>
              </div>
            </div>

            {upcomingLessons.length === 0 ? (
              <div className="py-4 text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800">
                Henüz onaylı yaklaşan ders bulunmuyor. Yukarıdan yeni ders talebi oluşturabilirsiniz.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800">
                {upcomingLessons.map((ls) => (
                  <div key={ls.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {ls.date} • {ls.time}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {ls.title || 'Birebir Matematik Dersi'}
                        {ls.lessonType ? ` • ${ls.lessonType}` : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="rounded-full border bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300 px-2.5 py-0.5 text-[10.5px] font-bold">
                        Onaylı
                      </span>
                      <button
                        type="button"
                        onClick={() => openRequestDrawer('reschedule', ls)}
                        className="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 px-2 py-1"
                      >
                        Ertele
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 24 Saat Kuralı Bilgi Satırı */}
            <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>24 Saat Kuralı:</strong> Planlı ders saatinden en az 24 saat önce bildirilen erteleme veya telafi talepleri takvim uygunluğuna göre yeniden planlanır.
              </span>
            </div>
          </section>

          {/* 2. Talep Oluşturma Çekmecesi (Açıldığında) */}
          {reqDrawerOpen && (
            <form
              onSubmit={handleRequestSubmit}
              className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-indigo-200 dark:border-indigo-800 p-4 sm:p-5 shadow-sm space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {getRequestTypeLabel(reqType)} Oluştur
                </h4>
                <button
                  type="button"
                  onClick={() => setReqDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Kapat"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'new', label: 'Yeni Ders' },
                  { id: 'makeup', label: 'Telafi Dersi' },
                  { id: 'reschedule', label: 'Erteleme' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setReqType(t.id)}
                    className={`min-h-[40px] rounded-xl border text-xs font-bold transition ${
                      reqType === t.id
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {reqType === 'reschedule' && upcomingLessons.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Ertelenecek Mevcut Ders
                  </label>
                  <select
                    value={reqTargetLessonId}
                    onChange={(e) => setReqTargetLessonId(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-slate-900 dark:text-white"
                  >
                    {upcomingLessons.map((ls) => (
                      <option key={ls.id} value={ls.id}>
                        {ls.date} • {ls.time} ({ls.title})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Talep Edilen Gün
                  </label>
                  <select
                    value={reqDay}
                    onChange={(e) => {
                      const nextDay = e.target.value;
                      setReqDay(nextDay);
                      const firstForDay = availableScheduleSlots.find((s) => s.day === nextDay);
                      if (firstForDay) setReqTimeSlot(firstForDay.time);
                    }}
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-slate-900 dark:text-white"
                  >
                    {['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'].map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Saat Aralığı
                  </label>
                  <input
                    value={reqTimeSlot}
                    onChange={(e) => setReqTimeSlot(e.target.value)}
                    list="parent-available-slots"
                    placeholder="Örn: 17:30 – 19:30"
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-slate-900 dark:text-white"
                  />
                  <datalist id="parent-available-slots">
                    {availableScheduleSlots
                      .filter((s) => !reqDay || s.day === reqDay)
                      .map((s, idx) => (
                        <option key={`${s.day}-${s.time}-${idx}`} value={s.time} />
                      ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Ders Şekli
                  </label>
                  <select
                    value={reqLessonType}
                    onChange={(e) => setReqLessonType(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="Online">Online</option>
                    <option value="Yüz Yüze">Yüz Yüze</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Kısa Not / Konu (İsteğe bağlı)
                </label>
                <input
                  value={reqNote}
                  onChange={(e) => setReqNote(e.target.value)}
                  placeholder="Örn: Yazılı öncesi tekrar veya alternatif saat tercihi..."
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setReqDrawerOpen(false)}
                  className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={reqBusy}
                  className="min-h-[42px] px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                >
                  {reqBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>Talebi Gönder</span>
                </button>
              </div>
            </form>
          )}

          {/* 3. Gönderilen Taleplerin Durumu */}
          {myRequests.length > 0 && (
            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-2.5">
              <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                Ders &amp; Telafi Talepleriniz ({myRequests.length})
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {myRequests.map((rq) => {
                  const st = getRequestStatusMeta(rq.status);
                  return (
                    <div key={rq.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="min-w-0 space-y-0.5">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {getRequestTypeLabel(rq.requestType)} — {rq.day} • {rq.timeSlot}
                        </div>
                        {rq.teacherNote && (
                          <div className="text-[11px] text-indigo-700 dark:text-indigo-300 font-semibold">
                            Öğretmen notu: {rq.teacherNote}
                          </div>
                        )}
                      </div>
                      <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${st.pill}`}>
                        {st.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 4. Kronolojik Geçmiş Dersler & Ders Detayları */}
          <LessonPackageTracker
            mode="portal"
            student={activeStudent}
            availableStudents={students.filter((s) =>
              parentKnownCodes.includes(String(s.code || '').toUpperCase())
            )}
          />
        </div>
      )}

      {/* =====================================================================
          SEKME 3: ÖDEVLER — YENİ DEDİKE VELİ SEKMESİ
      ===================================================================== */}
      {currentTab === 'homeworks' && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Ödev Takibi
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Öğrencinizin tüm ödevleri, teslim durumları ve öğretmen geri bildirimleri.
                </p>
              </div>
              {allHomeworks.length > 0 && (
                <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 px-3 py-1 text-xs font-extrabold">
                  %{hwRate}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'active', label: `Aktif (${hwBuckets.active.length})` },
                { id: 'pending', label: `Kontrol Bekliyor (${hwBuckets.pending.length})` },
                { id: 'completed', label: `Tamamlandı (${hwBuckets.completed.length})` },
                { id: 'missing', label: `Eksik (${hwBuckets.missing.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHwFilter(tab.id)}
                  className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                    hwFilter === tab.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredHomeworks.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                Bu kategoride ödev kaydı bulunmuyor.
              </div>
            ) : (
              filteredHomeworks.map((h) => {
                const st = getHomeworkDisplayStatus(h);
                return (
                  <div key={h.id} className="p-4 sm:px-5 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1">
                        <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {h.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          {h.topicSummary && <span>Konu: {h.topicSummary}</span>}
                          {h.due && (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Son tarih: {h.due}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${st.pill}`}>
                        {st.label}
                      </span>
                    </div>

                    {h.studentSubmitted && h.status !== 'Tamamlandı' && (
                      <div className="text-xs text-amber-800 dark:text-amber-300 font-medium">
                        Öğrenci “Tamamladım” olarak işaretledi — öğretmen onayı bekleniyor.
                      </div>
                    )}
                    {h.studentNote && (
                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        Öğrenci notu: “{h.studentNote}”
                      </div>
                    )}
                    {h.teacherFeedback && (
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-700 dark:text-slate-200">
                        <strong className="text-slate-900 dark:text-white">Öğretmen Geri Bildirimi: </strong>
                        {h.teacherFeedback}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      {/* =====================================================================
          SEKME 4: GELİŞİM (Grafik + Konular + Müfredat + Altta Kompakt Seviye)
      ===================================================================== */}
      {currentTab === 'progress' && (() => {
        const parentProfile = activeStudent ? analyzeStudent(activeStudent) : null;
        return (
          <div className="space-y-4">
            {/* 1. Net / Puan Gelişim Grafiği */}
            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                  <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Net / Puan Gelişim Grafiği</span>
                </div>
                <span className="rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-0.5 text-[11px] font-bold">
                  {activeStudent.scoreUnit || 'Puan'} (Maks. {activeStudent.maxScore || 100})
                </span>
              </div>

              {allScores.length > 0 && (
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5">
                    <div className="text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">Son Sonuç</div>
                    <div className="text-base font-black text-indigo-600 dark:text-indigo-400 mt-0.5">{latestScore?.value}</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5">
                    <div className="text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">En Yüksek</div>
                    <div className="text-base font-black text-emerald-600 dark:text-emerald-400 mt-0.5">{bestScoreVal}</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5">
                    <div className="text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">Toplam Artış</div>
                    <div
                      className={`text-base font-black mt-0.5 ${
                        scoreDiffTotal === null
                          ? 'text-slate-400'
                          : scoreDiffTotal >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {scoreDiffTotal === null ? '—' : scoreDiffTotal > 0 ? `+${scoreDiffTotal}` : scoreDiffTotal}
                    </div>
                  </div>
                </div>
              )}

              <ScoreChart
                scores={activeStudent.scores}
                maxScore={activeStudent.maxScore}
                unit={activeStudent.scoreUnit}
              />
            </section>

            {/* 2. Güçlü & Geliştirilecek Konular */}
            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm grid sm:grid-cols-2 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-800">
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Güçlü Konular</span>
                </div>
                {(parentProfile?.strongTopics?.length || completedTopics.length) === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tamamlanan konu kayıtları oluştukça burada listelenecek.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {(parentProfile?.strongTopics?.length > 0
                      ? parentProfile.strongTopics.slice(0, 6).map((t) => t.topic)
                      : completedTopics.slice(0, 6).map((t) => t.title)
                    ).map((title) => (
                      <span
                        key={title}
                        className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 text-[11px] font-bold text-emerald-800 dark:text-emerald-300"
                      >
                        {title}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 sm:pt-0 sm:pl-4 space-y-2">
                <div className="text-xs font-extrabold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Desteklenecek Konular</span>
                </div>
                {(parentProfile?.weakTopics?.length || weakTopics.length) === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Şu an öncelikli destek gerektiren konu tespit edilmedi.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {(parentProfile?.weakTopics?.length > 0
                      ? parentProfile.weakTopics.slice(0, 6).map((t) => t.topic)
                      : weakTopics
                    ).map((title) => (
                      <span
                        key={title}
                        className="rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-2.5 py-1 text-[11px] font-bold text-amber-800 dark:text-amber-300"
                      >
                        {title}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* 3. MEB / TYMM Müfredat İlerleme Haritası */}
            <CurriculumProgressMap mode="portal" student={activeStudent} />

            {/* 4. En Altta Ufak, Göz Yormayan Seviye & Rozet Satırı */}
            {portalSession?.token && activeStudent && (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                <button
                  type="button"
                  onClick={() => setShowLevelInfo((v) => !v)}
                  className="w-full min-h-[46px] px-4 flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
                >
                  <span>Öğrenci Motivasyon Seviyesi &amp; Rozet Özeti</span>
                  {showLevelInfo ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showLevelInfo && (
                  <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800">
                    <LevelProgressCard
                      token={portalSession.token}
                      studentName={activeStudent.name}
                      variant="parent"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })()}

      {/* =====================================================================
          SEKME 5: İLETİŞİM (Sadeleştirilmiş: WhatsApp + Bildirimler + Kardeş Değiştir)
      ===================================================================== */}
      {currentTab === 'profile' && (
        <div className="space-y-4">
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-sm font-black text-indigo-700 dark:text-indigo-300 shrink-0">
                  {studentInitials}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                    {activeStudent.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {activeStudent.grade} • Kod: {activeStudent.code}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPortalCodeSwitcher((v) => !v)}
                className="min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-indigo-400 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 transition shrink-0"
              >
                {showPortalCodeSwitcher ? 'Kapat' : 'Kardeş Değiştir'}
              </button>
            </div>

            {showPortalCodeSwitcher && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setShowPortalCodeSwitcher(false);
                  onSwitchStudentCode();
                }}
                className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="text"
                  value={studentCodeInput}
                  onChange={(e) => setStudentCodeInput(e.target.value)}
                  placeholder="Öğrenci kodu (Örn: AD-8A)"
                  className="flex-1 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 text-xs font-bold uppercase placeholder:normal-case text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="min-h-[42px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-4 text-xs"
                >
                  Geçiş Yap
                </button>
              </form>
            )}

            <div className="pt-1">
              <a
                href={portalTeacherWaUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-2.5 px-4 text-xs sm:text-sm shadow-sm transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{displayTeacherName} Hocaya WhatsApp&apos;tan Yaz</span>
              </a>
            </div>
          </section>

          <NotificationSettingsAndInbox
            portalSession={portalSession}
            onOpenInstallGuide={onOpenInstallModal}
            onNavigateActionUrl={onNavigateActionUrl}
            refreshSignal={pushRefreshTick}
            onUnreadCountChange={onUnreadCountChange}
          />
        </div>
      )}

      {/* AYLIK GELİŞİM RAPORU TAM GÖRÜNÜM MODALI */}
      {reportModalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setReportModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[88dvh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                  Aylık Gelişim Raporu
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {activeStudent.name} • {currentMonthLabel}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Kapat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-2.5">
                  <div className="text-[10px] font-bold text-slate-500">Bu Ay Ders</div>
                  <div className="text-base font-black text-slate-900 dark:text-white">{monthlyLogsCount}</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-2.5">
                  <div className="text-[10px] font-bold text-slate-500">Ödev Oranı</div>
                  <div className="text-base font-black text-emerald-600">%{hwRate}</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-2.5">
                  <div className="text-[10px] font-bold text-slate-500">Anlama</div>
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white mt-1">{understandingBadge.label}</div>
                </div>
              </div>

              {latestApprovedReport ? (
                <div className="space-y-2">
                  <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                    Öğretmen Değerlendirmesi ({new Date(latestApprovedReport.approvedAt).toLocaleDateString('tr-TR')})
                  </div>
                  <p className="text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                    {latestApprovedReport.summary}
                  </p>
                </div>
              ) : (
                <div className="space-y-2 text-slate-700 dark:text-slate-200">
                  <div>
                    <strong>Son İşlenen Konu: </strong>
                    {latestLessonTopic || 'Henüz kayıt yok'}
                  </div>
                  <div>
                    <strong>Öğretmen Notu: </strong>
                    {latestTeacherNote || 'Düzenli ders ve ödev takibi devam ediyor.'}
                  </div>
                </div>
              )}
            </div>
            <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                Yazdır / PDF
              </button>
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="min-h-[40px] px-4 rounded-xl bg-indigo-600 text-white text-xs font-bold"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

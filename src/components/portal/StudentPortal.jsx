import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Plus,
  RotateCcw,
  Sparkles,
  Timer,
  Trash2,
} from 'lucide-react';
import ExamCountdownCard from './ExamCountdownCard';
import AskQuestionSection from './AskQuestionSection';
import StudentGames, { GRADE_THEMES, getGradeTier } from './StudentGames';
import LevelProgressCard from '../gamification/LevelProgressCard';
import NotificationSettingsAndInbox from '../pwa/NotificationSettingsAndInbox';
import MistakeNotebook from './MistakeNotebook';
import DiagnosticTestModal from './DiagnosticTestModal';
import { syncStudentPortalProgressApi } from '../../lib/portalProgressApi';
import { getUpcomingLessonsForStudent } from '../../lib/calendarSync';

const DAY_MS = 24 * 60 * 60 * 1000;

function readReviewItems(studentCode) {
  try {
    const raw = localStorage.getItem(`hh_spaced_review_v1:${String(studentCode || '').toUpperCase()}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeReviewItems(studentCode, list) {
  try {
    localStorage.setItem(
      `hh_spaced_review_v1:${String(studentCode || '').toUpperCase()}`,
      JSON.stringify(list)
    );
  } catch {
    // ignore storage errors
  }
}

function computeNextReviewLabel(item) {
  const stageDays = item.stage === 0 ? 1 : item.stage === 1 ? 3 : 7;
  const elapsedDays = Math.floor((Date.now() - Number(item.lastReviewedAt || item.createdAt)) / DAY_MS);
  const due = elapsedDays >= stageDays;
  return { stageDays, due, remainingDays: Math.max(0, stageDays - elapsedDays) };
}

export default function StudentPortal({
  activeStudent,
  students,
  setStudents,
  portalSession,
  portalNavTab,
  onChangeTab,
  portalUnreadCount,
  onUnreadCountChange,
  pushRefreshTick,
  portalHomeworkFilter,
  setPortalHomeworkFilter,
  submittingHwId,
  setSubmittingHwId,
  studentHwNoteDraft,
  setStudentHwNoteDraft,
  hwSubmitBusy,
  handleStudentSubmitHomework,
  onOpenPomodoro,
  onOpenFormulaSheet,
  onOpenInstallModal,
  onNavigateActionUrl,
  notify,
}) {
  const tier = useMemo(() => getGradeTier(activeStudent?.grade), [activeStudent?.grade]);
  const gradeTheme = GRADE_THEMES[tier];

  const [reviewItems, setReviewItems] = useState(() =>
    Array.isArray(activeStudent?.spacedReviews) && activeStudent.spacedReviews.length > 0
      ? activeStudent.spacedReviews
      : readReviewItems(activeStudent?.code)
  );
  const [newReviewText, setNewReviewText] = useState('');
  const [diagnosticOpen, setDiagnosticOpen] = useState(false);

  const lessonLogs = useMemo(() => {
    const raw = Array.isArray(activeStudent?.lessonLogs) ? activeStudent.lessonLogs : [];
    return [...raw].sort((a, b) => {
      const da = new Date(a?.isoDate || a?.date || a?.createdAt || 0).getTime() || 0;
      const db = new Date(b?.isoDate || b?.date || b?.createdAt || 0).getTime() || 0;
      return db - da;
    });
  }, [activeStudent?.lessonLogs]);

  const latestLesson = useMemo(() => {
    const log = lessonLogs[0] || null;
    const summary = activeStudent?.lastLessonSummary || null;
    if (log && (log.topicSummary || log.homework || log.homeworkGiven)) {
      return {
        date: log.date || log.isoDate || summary?.date || '',
        topic: log.topicSummary || summary?.topic || '',
        subTopic: log.subTopic || summary?.subTopic || '',
        homework: log.homework || log.homeworkGiven || summary?.homework || '',
        homeworkDueDate: log.homeworkDueDate || summary?.homeworkDueDate || '',
        teacherNote: log.teacherNote || log.note || summary?.teacherNote || '',
      };
    }
    if (summary && (summary.topic || summary.homework)) {
      return {
        date: summary.date || '',
        topic: summary.topic || '',
        subTopic: summary.subTopic || '',
        homework: summary.homework || '',
        homeworkDueDate: summary.homeworkDueDate || '',
        teacherNote: summary.teacherNote || '',
      };
    }
    return null;
  }, [lessonLogs, activeStudent?.lastLessonSummary]);

  const recentTopics = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const log of lessonLogs) {
      const title = String(log?.topicSummary || '').trim();
      if (title && !seen.has(title.toLowerCase())) {
        seen.add(title.toLowerCase());
        list.push({ title, date: log.date || log.isoDate || '' });
      }
    }
    for (const t of Array.isArray(activeStudent?.topics) ? activeStudent.topics : []) {
      const title = String(t?.title || '').trim();
      if (title && !seen.has(title.toLowerCase())) {
        seen.add(title.toLowerCase());
        list.push({ title, date: t.date || '' });
      }
    }
    return list.slice(0, 5);
  }, [lessonLogs, activeStudent?.topics]);

  // Mevcut homeworks + daha önce yalnızca lessonLogs içine yazılmış ödevleri (geriye dönük) birleştir
  const allHomeworks = useMemo(() => {
    const direct = Array.isArray(activeStudent?.homeworks) ? activeStudent.homeworks : [];
    const existingLogIds = new Set(
      direct.map((h) => h?.sourceLogId).filter(Boolean)
    );
    const existingTitles = new Set(
      direct.map((h) => String(h?.title || '').trim().toLowerCase()).filter(Boolean)
    );
    const fromLogs = [];
    for (const log of lessonLogs) {
      const hwText = String(log?.homework || log?.homeworkGiven || '').trim();
      if (!hwText) continue;
      if (existingLogIds.has(log.id) || existingTitles.has(hwText.toLowerCase())) continue;
      existingTitles.add(hwText.toLowerCase());
      fromLogs.push({
        id: `loghw-${log.id}`,
        sourceLogId: log.id,
        title: hwText,
        due: String(log.homeworkDueDate || '').trim() || 'Sonraki ders',
        topicSummary: String(log.topicSummary || '').trim(),
        lessonDate: log.date || log.isoDate || '',
        status: 'Bekliyor',
        fromLessonLog: true,
      });
    }
    return [...direct, ...fromLogs];
  }, [activeStudent?.homeworks, lessonLogs]);

  const activeHomeworks = allHomeworks
    .filter((h) => h.status !== 'Tamamlandı')
    .sort((a, b) => (a.status === 'Eksik' ? -1 : b.status === 'Eksik' ? 1 : 0));
  const completedHomeworks = allHomeworks.filter((h) => h.status === 'Tamamlandı');
  const missingHomeworks = allHomeworks.filter((h) => h.status === 'Eksik');

  const filteredHomeworks =
    portalHomeworkFilter === 'completed'
      ? completedHomeworks
      : portalHomeworkFilter === 'missing'
        ? missingHomeworks
        : portalHomeworkFilter === 'all'
          ? allHomeworks
          : activeHomeworks;

  const computedHomeworkRate =
    allHomeworks.length > 0
      ? Math.round((completedHomeworks.length / allHomeworks.length) * 100)
      : Number(activeStudent?.homeworkRate ?? 0);

  const upcomingLessons = useMemo(
    () => getUpcomingLessonsForStudent(activeStudent),
    [activeStudent]
  );
  const nextPlannedLesson = upcomingLessons[0] || null;
  const dailyTasks = Array.isArray(activeStudent?.dailyTasks) && activeStudent.dailyTasks.length > 0
    ? activeStudent.dailyTasks.filter(Boolean).slice(0, 3)
    : activeHomeworks.slice(0, 3).map((h) => h.title);

  const currentTab = ['summary', 'assignments', 'questions', 'games', 'profile'].includes(portalNavTab)
    ? portalNavTab
    : 'summary';

  const persistReviews = (next) => {
    setReviewItems(next);
    writeReviewItems(activeStudent?.code, next);
    if (portalSession?.token) {
      syncStudentPortalProgressApi(portalSession.token, { spacedReviews: next }).then((res) => {
        if (res?.ok && Array.isArray(res.students)) {
          setStudents?.(res.students);
        }
      });
    }
  };

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!newReviewText.trim()) return;
    const next = [
      {
        id: `rev-${Date.now()}`,
        title: newReviewText.trim(),
        stage: 0, // 0 -> 1 gün, 1 -> 3 gün, 2 -> 7 gün
        createdAt: Date.now(),
        lastReviewedAt: Date.now(),
      },
      ...reviewItems,
    ];
    persistReviews(next);
    setNewReviewText('');
    notify?.('Tekrar listene eklendi (1, 3 ve 7. gün hatırlatmalı).');
  };

  const handleMarkReviewed = (id) => {
    const next = reviewItems.map((it) =>
      it.id === id
        ? { ...it, stage: Math.min(2, Number(it.stage || 0) + 1), lastReviewedAt: Date.now() }
        : it
    );
    persistReviews(next);
    notify?.('Harika! Bir sonraki tekrar günü güncellendi.');
  };

  const handleDeleteReview = (id) => {
    const next = reviewItems.filter((it) => it.id !== id);
    persistReviews(next);
  };

  const handleDiagnosticComplete = (result) => {
    if (!portalSession?.token || !result) return;
    syncStudentPortalProgressApi(portalSession.token, { diagnosticResult: result }).then((res) => {
      if (res?.ok && Array.isArray(res.students)) {
        setStudents?.(res.students);
        notify?.(`Tanı testi tamamlandı: ${result.level} seviye kişisel rotan kaydedildi!`);
      }
    });
  };

  return (
    <div className="space-y-4">
      {/* SEKME 1: BUGÜN (Sınıf temalı karşılama + Hocandan Sana + 3 Görev + Sıradaki Ders) */}
      {currentTab === 'summary' && (
        <div className="space-y-4">
          <div className={`rounded-3xl bg-gradient-to-br ${gradeTheme.gradient} text-white p-5 shadow-xl flex items-center justify-between gap-3`}>
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-white/85">
                {gradeTheme.badge} • {gradeTheme.title}
              </div>
              <div className="text-xl font-black mt-1 truncate">
                Merhaba, {activeStudent.name?.split(' ')[0]} 👋
              </div>
              {(tier === '8' || tier === '11-12') && activeStudent.target && (
                <div className="text-xs font-bold text-amber-200 mt-1">
                  🎯 {tier === '8' ? 'Hedef Lise' : 'Hedef Bölüm'}: {activeStudent.target}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => onChangeTab('profile')}
              className="shrink-0 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 px-3 py-2 text-center transition"
            >
              <div className="text-lg font-black text-amber-200 leading-none">
                {portalUnreadCount}
              </div>
              <div className="text-[10px] font-bold text-white/90 mt-1">Bildirim</div>
            </button>
          </div>

          {/* Tek Büyük Ana Düğme: Çalışmaya Başla */}
          <button
            type="button"
            onClick={() => {
              if (activeHomeworks.length > 0) {
                onChangeTab('assignments');
              } else if (!activeStudent?.diagnosticResult) {
                setDiagnosticOpen(true);
              } else {
                onChangeTab('games');
              }
            }}
            className="w-full min-h-[54px] rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-base shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 active:scale-[0.98] transition"
          >
            <span>🚀 Çalışmaya Başla</span>
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Tanı Testi / Kişisel Rota Kartı */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-black text-slate-900 dark:text-white">
                {activeStudent?.diagnosticResult
                  ? `🧭 Kişisel Rotan (${activeStudent.diagnosticResult.level} Seviye)`
                  : '🧭 Tanı Testi → Kişisel Rota'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {activeStudent?.diagnosticResult?.route?.[0] ||
                  '5 soruda seviyeni ölç, sana özel çalışma planını gör.'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDiagnosticOpen(true)}
              className="shrink-0 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 px-3 py-2 text-xs font-extrabold"
            >
              {activeStudent?.diagnosticResult ? 'Tekrar Çöz' : 'Testi Aç'}
            </button>
          </div>

          {/* Formül Atölyesi Hızlı Giriş Kartı */}
          <div className="rounded-2xl bg-gradient-to-r from-[#0b1230] via-indigo-950 to-slate-900 text-white p-3.5 flex items-center justify-between gap-3 shadow-sm">
            <div className="min-w-0">
              <div className="text-xs font-black">📐 Formül Atölyesi</div>
              <div className="text-[11px] text-sky-200 truncate mt-0.5">
                Ezberleme, mantığını öğren! Görsel & flaş kartlar
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenFormulaSheet}
              className="shrink-0 min-h-[40px] rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 px-3 py-2 text-xs font-black"
            >
              Atölyeyi Aç
            </button>
          </div>

          {/* Son Dersimiz & İşlenen Konu Kartı */}
          {latestLesson && (
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800/70 p-4 sm:p-5 shadow-sm space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-black text-indigo-700 dark:text-indigo-300">
                  <BookOpen className="w-4 h-4" />
                  <span>📚 Son Dersimiz & İşlenen Konu</span>
                </div>
                {latestLesson.date && (
                  <span className="rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-2.5 py-0.5 text-[10px] font-extrabold">
                    {latestLesson.date}
                  </span>
                )}
              </div>
              {latestLesson.topic && (
                <div className="text-sm font-black text-slate-900 dark:text-white">
                  {latestLesson.topic}
                  {latestLesson.subTopic ? (
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {' '}• {latestLesson.subTopic}
                    </span>
                  ) : null}
                </div>
              )}
              {latestLesson.homework && (
                <button
                  type="button"
                  onClick={() => onChangeTab('assignments')}
                  className="w-full text-left rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-2 flex items-center justify-between gap-2 transition hover:bg-amber-100/70"
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-extrabold text-amber-800 dark:text-amber-300">
                      📝 Bu Dersten Verilen Ödev
                      {latestLesson.homeworkDueDate ? ` · Teslim: ${latestLesson.homeworkDueDate}` : ''}
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {latestLesson.homework}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-amber-600 shrink-0" />
                </button>
              )}
              {latestLesson.teacherNote && (
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  💬 {latestLesson.teacherNote}
                </p>
              )}
              {recentTopics.length > 1 && (
                <div className="pt-1 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5">
                  {recentTopics.map((t, i) => (
                    <span
                      key={`${t.title}-${i}`}
                      className="rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-2.5 py-0.5 text-[10px] font-bold"
                    >
                      ✓ {t.title}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Hocandan Sana Mesajı */}
          <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200 p-4 space-y-1.5">
            <div className="text-xs font-black text-indigo-800 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>Hocandan Sana</span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
              {activeStudent.studentMessage ||
                activeStudent.weeklyNote ||
                'Öğretmeninden henüz yeni bir mesaj yok. Bugünkü görevlerine odaklanabilirsin!'}
            </p>
          </div>

          {/* Günün 3 Görevi */}
          <div className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900">🎯 Günün 3 Görevi</h3>
              <button
                type="button"
                onClick={() => onChangeTab('assignments')}
                className="text-xs font-extrabold text-indigo-600 hover:underline"
              >
                Görevler →
              </button>
            </div>
            {dailyTasks.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">
                Şu an tanımlı görev bulunmuyor. Sorumu Sor veya Oyun sekmesine göz atabilirsin!
              </p>
            ) : (
              <div className="space-y-2">
                {dailyTasks.map((task, idx) => (
                  <button
                    key={`${task}-${idx}`}
                    type="button"
                    onClick={() => onChangeTab('assignments')}
                    className={`w-full text-left rounded-2xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 px-3.5 ${
                      tier === '3-4' ? 'py-3.5 text-sm' : 'py-2.5 text-xs'
                    } flex items-center justify-between gap-2 font-bold text-slate-800 transition`}
                  >
                    <span className="truncate">
                      {idx + 1}. {task}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sıradaki Ders + Sınav Sayacı */}
          {nextPlannedLesson && (
            <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-3 shadow-sm">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-blue-700">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Sıradaki Dersin</span>
                </div>
                <div className="text-sm font-black text-slate-900 mt-1 truncate">
                  {nextPlannedLesson.title}
                </div>
                <div className="text-xs text-slate-500 font-semibold">
                  {nextPlannedLesson.date} • {nextPlannedLesson.time}
                </div>
              </div>
            </div>
          )}

          <ExamCountdownCard grade={activeStudent.grade} />
        </div>
      )}

      {/* SEKME 2: GÖREVLER (Aktif Ödevler + Tamamladım + 1-3-7 Gün Tekrar Kutusu) */}
      {currentTab === 'assignments' && (
        <div className="space-y-4">
          <section id="portal-odevler" className="rounded-3xl bg-white border border-slate-200/90 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">📝 Aktif Ödevler</h2>
                  <p className="text-xs text-slate-500">
                    Bitirdiğin ödevde “Tamamladım” butonuna basarak hocana bildir.
                  </p>
                </div>
                {allHomeworks.length > 0 && (
                  <div className="text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5">
                    %{computedHomeworkRate}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'active', label: `Aktif (${activeHomeworks.length})` },
                  { id: 'completed', label: `Tamamlanan (${completedHomeworks.length})` },
                  ...(missingHomeworks.length > 0
                    ? [{ id: 'missing', label: `Eksik (${missingHomeworks.length})` }]
                    : []),
                  { id: 'all', label: `Tümü (${allHomeworks.length})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setPortalHomeworkFilter(f.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border transition ${
                      portalHomeworkFilter === f.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 sm:p-5">
              {filteredHomeworks.length === 0 ? (
                <div className="rounded-2xl bg-slate-50 border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                  Bu listede gösterilecek ödev bulunmuyor.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredHomeworks.map((h) => {
                    const isDone = h.status === 'Tamamlandı';
                    const isMissing = h.status === 'Eksik';
                    const isPendingApproval = !isDone && Boolean(h.studentSubmitted);
                    const isDrawerOpen = submittingHwId === h.id;

                    return (
                      <div
                        key={h.id}
                        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <div className="mt-0.5 shrink-0">
                              {isDone ? (
                                <Check className="w-4 h-4 text-emerald-600" />
                              ) : isPendingApproval ? (
                                <Clock className="w-4 h-4 text-indigo-600" />
                              ) : isMissing ? (
                                <AlertTriangle className="w-4 h-4 text-rose-600" />
                              ) : (
                                <BookOpen className="w-4 h-4 text-amber-600" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div
                                className={`text-sm font-extrabold ${
                                  isDone ? 'text-slate-500 line-through' : 'text-slate-900'
                                }`}
                              >
                                {h.title}
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                {h.due && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                    ⏰ Teslim: {h.due}
                                  </span>
                                )}
                                {h.topicSummary && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                                    📚 {h.topicSummary}
                                  </span>
                                )}
                                {h.status === 'Tekrar Gözden Geçir' && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                    🔁 Tekrar Gözden Geçir
                                  </span>
                                )}
                                {isPendingApproval && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-200 px-2 py-0.5 text-[10px] font-bold text-sky-700">
                                    ⏳ Öğretmen onayı bekleniyor
                                  </span>
                                )}
                              </div>
                              {h.teacherFeedback && (
                                <div className="mt-1.5 rounded-xl bg-amber-50/80 border border-amber-200 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900">
                                  👨‍🏫 Öğretmen notu: {h.teacherFeedback}
                                </div>
                              )}
                              {h.studentNote && (
                                <div className="text-[11px] text-slate-600 mt-1">
                                  💬 “{h.studentNote}”
                                </div>
                              )}
                            </div>
                          </div>

                          {!isDone && !isDrawerOpen && (
                            <button
                              type="button"
                              onClick={() => {
                                setSubmittingHwId(h.id);
                                setStudentHwNoteDraft(h.studentNote || '');
                              }}
                              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 text-xs font-extrabold shadow-sm"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{isPendingApproval ? 'Notu Güncelle' : 'Tamamladım'}</span>
                            </button>
                          )}
                        </div>

                        {!isDone && isDrawerOpen && (
                          <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              maxLength={240}
                              value={studentHwNoteDraft}
                              onChange={(e) => setStudentHwNoteDraft(e.target.value)}
                              placeholder="Hocana kısa not (isteğe bağlı)..."
                              className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={hwSubmitBusy}
                                onClick={() => handleStudentSubmitHomework(h)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-3.5 py-2 text-xs font-extrabold"
                              >
                                <Bell className="w-3.5 h-3.5" />
                                <span>{hwSubmitBusy ? 'Gönderiliyor...' : 'Gönder'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSubmittingHwId(null);
                                  setStudentHwNoteDraft('');
                                }}
                                className="rounded-xl bg-slate-200 text-slate-700 px-3 py-2 text-xs font-bold"
                              >
                                İptal
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* 1, 3, 7 Gün Sonra Tekrar Kutusu */}
          <div className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                <RotateCcw className="w-4 h-4 text-indigo-600" />
                <span>Tekrar Defteri (1 · 3 · 7 Gün)</span>
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Zorlandığın konuyu veya soruyu ekle; 1, 3 ve 7. günlerde tekrar et.
              </p>
            </div>

            <form onSubmit={handleAddReview} className="flex gap-2">
              <input
                type="text"
                value={newReviewText}
                onChange={(e) => setNewReviewText(e.target.value)}
                placeholder="Örn: Üslü sayılar sayfa 42 soru 6..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-2 text-xs font-extrabold shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ekle</span>
              </button>
            </form>

            {reviewItems.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-2">
                Henüz tekrar listene eklenmiş bir konu yok.
              </p>
            ) : (
              <div className="space-y-2">
                {reviewItems.map((it) => {
                  const info = computeNextReviewLabel(it);
                  return (
                    <div
                      key={it.id}
                      className={`rounded-2xl border p-3 flex items-center justify-between gap-2 text-xs ${
                        info.due
                          ? 'bg-amber-50 border-amber-300'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">{it.title}</div>
                        <div className="text-[10.5px] font-semibold text-slate-500">
                          {info.due
                            ? `🔔 ${info.stageDays}. gün tekrarı geldi!`
                            : `${info.stageDays}. gün tekrarına ${info.remainingDays} gün kaldı`}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMarkReviewed(it.id)}
                          className="rounded-lg bg-emerald-500 text-slate-950 px-2.5 py-1 text-[11px] font-extrabold"
                        >
                          Tekrar Ettim
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(it.id)}
                          aria-label="Sil"
                          className="p-1 text-slate-400 hover:text-rose-600"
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
          {/* Hata Defterim (Sunucu Senkronlu) */}
          <MistakeNotebook
            studentCode={activeStudent.code}
            student={activeStudent}
            portalSession={portalSession}
            onStudentsUpdated={(nextStudents) => setStudents?.(nextStudents)}
            onNotify={notify}
          />
        </div>
      )}

      {/* SEKME 3: SORUMU SOR */}
      {currentTab === 'questions' && (
        <AskQuestionSection
          student={activeStudent}
          students={students}
          portalSession={portalSession}
          onStudentsUpdated={(nextStudents) => setStudents(nextStudents)}
          onNotify={notify}
        />
      )}

      {/* SEKME 4: OYUN */}
      {currentTab === 'games' && (
        <StudentGames
          student={activeStudent}
          portalSession={portalSession}
          onStudentsUpdated={(nextStudents) => setStudents?.(nextStudents)}
        />
      )}

      {/* SEKME 5: BEN */}
      {currentTab === 'profile' && (
        <div className="space-y-4">
          {portalSession?.token && activeStudent && (
            <LevelProgressCard
              token={portalSession.token}
              studentName={activeStudent.name}
              variant="student"
            />
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenPomodoro}
              className="rounded-2xl bg-gradient-to-r from-[#0b1230] to-indigo-700 text-white p-3.5 text-left shadow-md active:scale-[0.98] transition flex items-center justify-between gap-2"
            >
              <div>
                <div className="text-xs sm:text-sm font-black">🍅 Odak Modu</div>
                <div className="text-[10.5px] text-sky-200 font-semibold mt-0.5">
                  25/5 dk Pomodoro
                </div>
              </div>
              <Timer className="w-5 h-5 text-sky-300 shrink-0" />
            </button>

            <button
              type="button"
              onClick={onOpenFormulaSheet}
              className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-3.5 text-left shadow-md active:scale-[0.98] transition flex items-center justify-between gap-2"
            >
              <div>
                <div className="text-xs sm:text-sm font-black">📐 Formül Atölyesi</div>
                <div className="text-[10.5px] text-emerald-100 font-semibold mt-0.5">
                  Görsel &amp; Flaş Kartlar
                </div>
              </div>
              <BookOpen className="w-5 h-5 text-emerald-100 shrink-0" />
            </button>
          </div>

          <NotificationSettingsAndInbox
            portalSession={portalSession}
            onOpenInstallGuide={onOpenInstallModal}
            onNavigateActionUrl={onNavigateActionUrl}
            refreshSignal={pushRefreshTick}
            onUnreadCountChange={onUnreadCountChange}
          />
        </div>
      )}

      <DiagnosticTestModal
        open={diagnosticOpen}
        onClose={() => setDiagnosticOpen(false)}
        defaultGrade={activeStudent?.grade || '8. Sınıf (LGS)'}
        onComplete={handleDiagnosticComplete}
      />
    </div>
  );
}

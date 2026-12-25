import React from 'react';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Gamepad2,
  Sparkles,
  Timer,
} from 'lucide-react';
import ExamCountdownCard from './ExamCountdownCard';
import AskQuestionSection from './AskQuestionSection';
import LevelProgressCard from '../gamification/LevelProgressCard';
import NotificationSettingsAndInbox from '../pwa/NotificationSettingsAndInbox';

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
  const allHomeworks = Array.isArray(activeStudent?.homeworks) ? activeStudent.homeworks : [];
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

  const plannedLessons = Array.isArray(activeStudent?.plannedLessons)
    ? activeStudent.plannedLessons
    : [];
  const nextPlannedLesson = plannedLessons[0] || null;
  const dailyTasks = Array.isArray(activeStudent?.dailyTasks) && activeStudent.dailyTasks.length > 0
    ? activeStudent.dailyTasks.slice(0, 3)
    : activeHomeworks.slice(0, 3).map((h) => h.title);

  const currentTab = ['summary', 'assignments', 'questions', 'games', 'profile'].includes(portalNavTab)
    ? portalNavTab
    : 'summary';

  return (
    <div className="space-y-4">
      {/* SEKME 1: BUGÜN */}
      {currentTab === 'summary' && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-gradient-to-br from-[#0b1230] via-indigo-950 to-violet-900 text-white p-5 shadow-xl flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-bold text-sky-300">🎓 Öğrenci Paneli</div>
              <div className="text-xl font-black mt-1 truncate">
                Merhaba, {activeStudent.name?.split(' ')[0]} 👋
              </div>
              <div className="text-xs text-slate-300 mt-1">
                {activeStudent.grade}
                {activeStudent.target ? ` • Hedef: ${activeStudent.target}` : ''}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onChangeTab('profile')}
              className="shrink-0 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-2 text-center transition"
            >
              <div className="text-lg font-black text-amber-300 leading-none">
                {portalUnreadCount}
              </div>
              <div className="text-[10px] font-bold text-slate-200 mt-1">Bildirim</div>
            </button>
          </div>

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
              <h3 className="text-sm font-black text-slate-900">🎯 Günün Görevleri</h3>
              <button
                type="button"
                onClick={() => onChangeTab('assignments')}
                className="text-xs font-extrabold text-indigo-600 hover:underline"
              >
                Tüm Görevler →
              </button>
            </div>
            {dailyTasks.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">
                Şu an aktif görev bulunmuyor. Sorumu Sor veya Oyun sekmesine göz atabilirsin!
              </p>
            ) : (
              <div className="space-y-2">
                {dailyTasks.map((task, idx) => (
                  <button
                    key={`${task}-${idx}`}
                    type="button"
                    onClick={() => onChangeTab('assignments')}
                    className="w-full text-left rounded-2xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-bold text-slate-800 transition"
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

          {/* Sıradaki Ders & Sınav Sayacı */}
          <ExamCountdownCard grade={activeStudent.grade} />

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
        </div>
      )}

      {/* SEKME 2: GÖREVLER (Aktif Ödevler + Tamamladım) */}
      {currentTab === 'assignments' && (
        <section id="portal-odevler" className="rounded-3xl bg-white border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">📝 Ödev & Görevlerin</h2>
                <p className="text-xs text-slate-500">
                  Bitirdiğin ödevde “Ödevi Bitirdim, Hocama Bildir” butonuna bas.
                </p>
              </div>
              {allHomeworks.length > 0 && (
                <div className="text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5">
                  %{computedHomeworkRate} Tamamlandı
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
              <div className="rounded-2xl bg-slate-50 border border-dashed border-slate-200 p-7 text-center text-xs text-slate-500">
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
                            <span>
                              {isPendingApproval ? 'Notu Güncelle' : 'Ödevi Bitirdim, Hocama Bildir'}
                            </span>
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
                              <span>{hwSubmitBusy ? 'Gönderiliyor...' : 'Tamamladım'}</span>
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

      {/* SEKME 4: OYUN (4. Aşamada sınıfına göre 2 oyun eklenecek) */}
      {currentTab === 'games' && (
        <div className="rounded-3xl bg-white border border-slate-200 p-6 text-center shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 mx-auto flex items-center justify-center">
            <Gamepad2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-black text-slate-900">
            {activeStudent.grade || 'Matematik'} Oyun Alanı
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            Sınıf seviyene uygun 2 kısa matematik oyunu bir sonraki aşamada burada aktif edilecek.
          </p>
        </div>
      )}

      {/* SEKME 5: BEN (Seviye, XP, Rozet, Pomodoro, Formül Kutusu, Bildirimler) */}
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
                <div className="text-xs sm:text-sm font-black">📐 Formül Kutusu</div>
                <div className="text-[10.5px] text-emerald-100 font-semibold mt-0.5">
                  LGS & TYT-AYT özeti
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
    </div>
  );
}

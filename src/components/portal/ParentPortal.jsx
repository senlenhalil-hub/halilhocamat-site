import React from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  GraduationCap,
  MessageCircle,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import LessonPackageTracker, { parseLessonDateObj } from '../LessonPackageTracker';
import CurriculumProgressMap from '../CurriculumProgressMap';
import LevelProgressCard from '../gamification/LevelProgressCard';
import NotificationSettingsAndInbox from '../pwa/NotificationSettingsAndInbox';

export default function ParentPortal({
  activeStudent,
  students,
  parentKnownCodes,
  portalSession,
  portalNavTab,
  onChangeTab,
  portalUnreadCount,
  onUnreadCountChange,
  pushRefreshTick,
  requests,
  mySubmittedRequestIds,
  hasScheduleSnapshot,
  availableSlotCount,
  onOpenCalendar,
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
  portalTopicFilter,
  setPortalTopicFilter,
}) {
  const allHomeworks = Array.isArray(activeStudent?.homeworks) ? activeStudent.homeworks : [];
  const activeHomeworks = allHomeworks.filter((h) => h.status !== 'Tamamlandı');
  const completedHomeworks = allHomeworks.filter((h) => h.status === 'Tamamlandı');

  const allTopics = Array.isArray(activeStudent?.topics) ? activeStudent.topics : [];
  const completedTopics = allTopics.filter((t) => t.status === 'Tamamlandı');
  const plannedTopics = allTopics.filter((t) => t.status !== 'Tamamlandı');
  const filteredTopics =
    portalTopicFilter === 'completed'
      ? completedTopics
      : portalTopicFilter === 'planned'
        ? plannedTopics
        : allTopics;

  const allScores = Array.isArray(activeStudent?.scores) ? activeStudent.scores : [];
  const latestScore = allScores.length > 0 ? allScores[allScores.length - 1] : null;
  const firstScore = allScores.length > 0 ? allScores[0] : null;
  const bestScoreVal =
    allScores.length > 0 ? Math.max(...allScores.map((s) => Number(s.value) || 0)) : null;
  const scoreDiffTotal =
    latestScore && firstScore && allScores.length > 1
      ? Number((Number(latestScore.value) - Number(firstScore.value)).toFixed(1))
      : null;

  const plannedLessons = Array.isArray(activeStudent?.plannedLessons)
    ? activeStudent.plannedLessons
    : [];
  const studentLogs = Array.isArray(activeStudent?.lessonLogs) ? activeStudent.lessonLogs : [];
  const nowDate = new Date();
  const monthlyLogs = studentLogs.filter((lg) => {
    const dt = parseLessonDateObj(lg);
    return dt && dt.getMonth() === nowDate.getMonth() && dt.getFullYear() === nowDate.getFullYear();
  });
  const nextPlannedLesson = plannedLessons[0] || null;
  const latestTeacherEval =
    studentLogs.find((lg) => (lg.teacherNote || lg.note)?.trim())?.teacherNote ||
    studentLogs.find((lg) => (lg.teacherNote || lg.note)?.trim())?.note ||
    '';
  const myRequests = requests.filter((req) => mySubmittedRequestIds.includes(req.id));

  const studentInitials = activeStudent?.name
    ? activeStudent.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toLocaleUpperCase('tr-TR') || '')
        .join('')
    : 'VL';

  const currentTab = ['summary', 'lessons', 'progress', 'profile'].includes(portalNavTab)
    ? portalNavTab
    : 'summary';

  return (
    <div className="space-y-4">
      {/* SEKME 1: ÖZET */}
      {currentTab === 'summary' && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-gradient-to-br from-[#0b1230] via-slate-900 to-indigo-950 text-white p-5 shadow-xl flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-bold text-sky-300">👨‍👩‍👧 Veli Rapor Paneli</div>
              <div className="text-xl font-black mt-1 truncate">
                {activeStudent.name}
              </div>
              <div className="text-xs text-slate-300 mt-0.5">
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

          {/* 3 Temel Özet Kartı */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-white border border-slate-200 p-3 text-center shadow-sm">
              <div className="text-2xl font-black text-indigo-700">{activeHomeworks.length}</div>
              <div className="text-[11px] font-bold text-slate-500">Aktif Ödev</div>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-3 text-center shadow-sm">
              <div className="text-2xl font-black text-emerald-600">{monthlyLogs.length}</div>
              <div className="text-[11px] font-bold text-slate-500">Bu Ayki Ders</div>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-3 text-center shadow-sm">
              <div className="text-2xl font-black text-sky-600">
                {latestScore ? latestScore.value : '—'}
              </div>
              <div className="text-[11px] font-bold text-slate-500">Son Deneme</div>
            </div>
          </div>

          {/* Sıradaki Ders */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-extrabold text-blue-700 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>Sıradaki Ders</span>
              </div>
              {nextPlannedLesson ? (
                <>
                  <div className="text-sm font-black text-slate-900 mt-1 truncate">
                    {nextPlannedLesson.title}
                  </div>
                  <div className="text-xs text-slate-500 font-semibold">
                    {nextPlannedLesson.date} • {nextPlannedLesson.time}
                  </div>
                </>
              ) : (
                <p className="text-xs text-slate-500 mt-1">
                  Henüz planlanmış sıradaki ders bulunmuyor.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onChangeTab('lessons')}
              className="shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-2 text-xs font-extrabold"
            >
              Dersler →
            </button>
          </div>

          {/* Son Ders Özeti & Öğretmen Değerlendirmesi */}
          {studentLogs[0] ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 shadow-sm space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-700">
                  <Sparkles className="w-4 h-4" />
                  <span>Son Ders Özeti</span>
                </div>
                <span className="text-[11px] font-bold text-slate-500">
                  {studentLogs[0].date}
                  {studentLogs[0].time ? ` • ${studentLogs[0].time}` : ''}
                </span>
              </div>
              <div className="text-sm font-black text-slate-900">
                {studentLogs[0].topicSummary || 'Ders Özeti'}
              </div>
              {(activeStudent.weeklyNote || latestTeacherEval) && (
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3 border border-slate-200/80">
                  {activeStudent.weeklyNote || latestTeacherEval}
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-dashed border-slate-200 p-5 text-center text-xs text-slate-500">
              Henüz ders kaydı girilmemiş. Öğretmeniniz ders özeti eklediğinde burada görünecektir.
            </div>
          )}
        </div>
      )}

      {/* SEKME 2: DERSLER (Sadece görüntüleme — ödev + konu + ders geçmişi) */}
      {currentTab === 'lessons' && (
        <div className="space-y-4">
          <LessonPackageTracker
            mode="portal"
            student={activeStudent}
            availableStudents={students.filter((s) =>
              parentKnownCodes.includes(String(s.code || '').toUpperCase())
            )}
          />

          {/* Ödev Durumu (Sadece Görüntüleme) */}
          <div className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Ödev Durumu (Görüntüleme)</span>
              </h3>
              <span className="text-xs font-extrabold text-slate-500">
                {completedHomeworks.length}/{allHomeworks.length} tamamlandı
              </span>
            </div>

            {allHomeworks.length === 0 ? (
              <p className="text-xs text-slate-500 py-3 text-center">
                Henüz tanımlanmış ödev bulunmuyor.
              </p>
            ) : (
              <div className="space-y-2">
                {allHomeworks.slice(0, 10).map((h) => (
                  <div
                    key={h.id}
                    className="rounded-2xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-bold text-slate-800 truncate">{h.title}</span>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ${
                        h.status === 'Tamamlandı'
                          ? 'bg-emerald-100 text-emerald-800'
                          : h.status === 'Eksik'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {h.status || 'Devam Ediyor'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <CurriculumProgressMap mode="portal" student={activeStudent} />
        </div>
      )}

      {/* SEKME 3: GELİŞİM */}
      {currentTab === 'progress' && (
        <div className="space-y-4">
          {portalSession?.token && activeStudent && (
            <LevelProgressCard
              token={portalSession.token}
              studentName={activeStudent.name}
              variant="parent"
            />
          )}

          <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-extrabold text-base text-slate-900">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                <span>Sınav & Deneme Gelişim Grafiği</span>
              </div>
              <span className="rounded-full bg-slate-100 text-slate-600 px-2.5 py-1 text-[11px] font-bold">
                {activeStudent.scoreUnit || 'Puan'} (Maks. {activeStudent.maxScore})
              </span>
            </div>

            {allScores.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-2.5 text-center">
                  <div className="text-[10px] font-bold text-slate-500">Son Sonuç</div>
                  <div className="text-base font-black text-blue-600 mt-0.5">
                    {latestScore?.value}
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-2.5 text-center">
                  <div className="text-[10px] font-bold text-slate-500">En Yüksek</div>
                  <div className="text-base font-black text-emerald-600 mt-0.5">
                    {bestScoreVal}
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-2.5 text-center">
                  <div className="text-[10px] font-bold text-slate-500">Toplam Gelişim</div>
                  <div
                    className={`text-base font-black mt-0.5 ${
                      scoreDiffTotal === null
                        ? 'text-slate-400'
                        : scoreDiffTotal >= 0
                          ? 'text-emerald-600'
                          : 'text-rose-600'
                    }`}
                  >
                    {scoreDiffTotal === null
                      ? '—'
                      : scoreDiffTotal > 0
                        ? `+${scoreDiffTotal}`
                        : scoreDiffTotal}
                  </div>
                </div>
              </div>
            )}

            <ScoreChart
              scores={activeStudent.scores}
              maxScore={activeStudent.maxScore}
              unit={activeStudent.scoreUnit}
            />
          </div>

          <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-600" />
                <span>Konu İlerlemesi</span>
              </h3>
              <span className="text-xs font-extrabold text-indigo-600">
                {completedTopics.length}/{allTopics.length}
              </span>
            </div>

            <div className="inline-flex rounded-xl bg-slate-100 p-1 gap-1 w-full">
              {[
                { id: 'all', label: `Tümü (${allTopics.length})` },
                { id: 'planned', label: `Sıradaki (${plannedTopics.length})` },
                { id: 'completed', label: `Biten (${completedTopics.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPortalTopicFilter(tab.id)}
                  className={`flex-1 rounded-lg py-1.5 px-2 text-[11px] font-extrabold transition ${
                    portalTopicFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {filteredTopics.length === 0 ? (
              <p className="text-xs text-slate-400 py-5 text-center">
                Bu filtrede konu kaydı bulunmuyor.
              </p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {filteredTopics.map((t) => {
                  const done = t.status === 'Tamamlandı';
                  return (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/80"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-slate-400">{t.date}</div>
                        <div className="text-xs font-extrabold text-slate-800 truncate">{t.title}</div>
                      </div>
                      <span
                        className={`shrink-0 text-[10.5px] font-extrabold px-2.5 py-1 rounded-full ${
                          done ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SEKME 4: İLETİŞİM */}
      {currentTab === 'profile' && (
        <div className="space-y-4">
          {/* Öğrenci Değiştir (Kardeş) + WhatsApp */}
          <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-500 to-emerald-400 p-0.5 shrink-0">
                  <div className="w-full h-full rounded-[14px] bg-slate-900 flex items-center justify-center text-base font-black text-white">
                    {studentInitials}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold truncate">{activeStudent.name}</div>
                  <div className="text-[11px] text-blue-200">Kod: {activeStudent.code}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPortalCodeSwitcher((v) => !v)}
                className="rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-3 py-1.5 text-[11px] font-bold text-slate-200 transition shrink-0"
              >
                {showPortalCodeSwitcher ? 'Kapat' : 'Kardeş / Kod Değiştir'}
              </button>
            </div>

            {showPortalCodeSwitcher && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setShowPortalCodeSwitcher(false);
                  onSwitchStudentCode();
                }}
                className="pt-3 border-t border-white/10 flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="text"
                  value={studentCodeInput}
                  onChange={(e) => setStudentCodeInput(e.target.value)}
                  placeholder="Öğrenci kodu (Örn: AD-8A)"
                  className="flex-1 rounded-xl bg-white/10 border border-white/20 px-3.5 py-2 text-xs font-bold uppercase placeholder:normal-case text-white placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2 text-xs"
                >
                  Geçiş Yap
                </button>
              </form>
            )}

            <div className="grid sm:grid-cols-2 gap-2.5">
              <a
                href={portalTeacherWaUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3 px-4 text-xs shadow transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{displayTeacherName} Hocaya WhatsApp’tan Yaz</span>
              </a>
              <button
                type="button"
                onClick={onOpenCalendar}
                className="inline-flex items-center justify-between rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 px-4 py-3 text-xs font-extrabold text-white transition"
              >
                <span>
                  {hasScheduleSnapshot
                    ? `Ders Talebi (${availableSlotCount} Müsait)`
                    : 'Özel Ders Talebi Oluştur'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {myRequests.length > 0 && (
            <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-2">
              <div className="text-xs font-extrabold text-slate-800">
                Gönderdiğiniz Ders Talepleri
              </div>
              {myRequests.map((rq) => (
                <div
                  key={rq.id}
                  className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-bold text-slate-900">
                    {rq.day} • {rq.timeSlot}
                  </span>
                  <span className="rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[10.5px] font-extrabold">
                    {rq.status || 'Bekliyor'}
                  </span>
                </div>
              ))}
            </div>
          )}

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

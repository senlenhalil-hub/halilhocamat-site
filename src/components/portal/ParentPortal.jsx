import React from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  MessageCircle,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import LessonPackageTracker, { parseLessonDateObj } from '../LessonPackageTracker';
import CurriculumProgressMap from '../CurriculumProgressMap';
import LevelProgressCard from '../gamification/LevelProgressCard';
import NotificationSettingsAndInbox from '../pwa/NotificationSettingsAndInbox';

function statusBadge(level) {
  const val = String(level || '').trim();
  if (val === 'İyi' || val === 'Çok İyi' || val === 'Tam') {
    return { dot: 'bg-emerald-500', pill: 'bg-emerald-50 border-emerald-200 text-emerald-800', label: val || 'İyi' };
  }
  if (val === 'Geliştirilmeli' || val === 'Eksik' || val === 'Düşük') {
    return { dot: 'bg-rose-500', pill: 'bg-rose-50 border-rose-200 text-rose-800', label: val };
  }
  return { dot: 'bg-amber-500', pill: 'bg-amber-50 border-amber-200 text-amber-800', label: val || 'Orta' };
}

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
  const completedHomeworks = allHomeworks.filter((h) => h.status === 'Tamamlandı');
  const hwRate =
    allHomeworks.length > 0
      ? Math.round((completedHomeworks.length / allHomeworks.length) * 100)
      : Number(activeStudent?.homeworkRate ?? 0);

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
  const nextPlannedLesson = plannedLessons[0] || null;
  const latestLog = studentLogs[0] || null;
  const latestTopicItem = allTopics[0] || null;
  const latestLessonDateRaw =
    latestLog?.date || activeStudent?.lastLessonSummary?.date || latestTopicItem?.date || '';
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
    latestTopicItem?.title ||
    '';
  const latestLessonHomework =
    latestLog?.homework ||
    latestLog?.homeworkGiven ||
    activeStudent?.lastLessonSummary?.homework ||
    allHomeworks[0]?.title ||
    '';
  const latestLessonHomeworkDue =
    latestLog?.homeworkDueDate ||
    latestLog?.homeworkDue ||
    (latestLessonHomework
      ? allHomeworks.find((h) => h.title === latestLessonHomework)?.due || ''
      : '');

  const attendanceBadge = statusBadge(activeStudent?.attendanceStatus || 'İyi');
  const homeworkBadge = statusBadge(hwRate >= 75 ? 'İyi' : hwRate >= 45 ? 'Orta' : 'Geliştirilmeli');
  const understandingBadge = statusBadge(
    latestLog?.understanding || latestLog?.understandingLevel || 'İyi'
  );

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

  const rescheduleWaUrl = `https://wa.me/${String(portalTeacherWaUrl || '').match(/wa\.me\/(\d+)/)?.[1] || ''}?text=${encodeURIComponent(
    `Merhaba ${displayTeacherName} Hocam, ${activeStudent?.name} (${activeStudent?.code}) için telafi / erteleme talebinde bulunmak istiyorum. (24 saat kuralı kapsamında bilgilendirme)`
  )}`;

  return (
    <div className="space-y-4">
      {/* SEKME 1: ÖZET (En fazla 4 net kart) */}
      {currentTab === 'summary' && (
        <div className="space-y-4">
          {/* 1. Haftalık Karne + Öğretmenin Tek Cümlelik Yorumu */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">
                  Haftalık Karne
                </div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white truncate">{activeStudent.name}</h2>
              </div>
              <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                {activeStudent.grade}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { title: 'Derse Katılım', badge: attendanceBadge },
                { title: 'Ödev Durumu', badge: homeworkBadge },
                { title: 'Anlama Düzeyi', badge: understandingBadge },
              ].map((item) => (
                <div
                  key={item.title}
                  className={`rounded-2xl border p-2.5 text-center space-y-1 ${item.badge.pill}`}
                >
                  <div className="text-[10px] font-bold opacity-80">{item.title}</div>
                  <div className="inline-flex items-center justify-center gap-1.5 text-xs font-black">
                    <span className={`w-2 h-2 rounded-full ${item.badge.dot}`} />
                    <span>{item.badge.label}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              <strong className="text-slate-900 dark:text-white">Öğretmen Yorumu: </strong>
              {activeStudent.weeklyNote ||
                latestLog?.teacherNote ||
                'Bu hafta için henüz öğretmen yorumu girilmedi.'}
            </div>
          </div>

          {/* 2. Son Derste İşlenen Konu ve Verilen Ödev */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Son Ders Özeti</span>
              </div>
              {latestLessonDateDisplay && (
                <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
                  {latestLessonDateDisplay}
                </span>
              )}
            </div>

            <div className="space-y-2 text-xs">
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 px-3.5 py-2.5">
                <div className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400">
                  İşlenen Konu
                </div>
                <div className="font-extrabold text-slate-900 dark:text-white mt-0.5 leading-snug">
                  {latestLessonTopic || 'Henüz işlenen konu kaydı bulunmuyor.'}
                </div>
              </div>

              <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 px-3.5 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-bold text-emerald-800 dark:text-emerald-300">
                    Verilen Ödev
                  </span>
                  {latestLessonHomework && latestLessonHomeworkDue && (
                    <span className="text-[10px] font-extrabold text-amber-700 dark:text-amber-300">
                      Teslim: {latestLessonHomeworkDue}
                    </span>
                  )}
                </div>
                <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5 leading-snug">
                  {latestLessonHomework || 'Bu derste ayrıca ödev belirtilmedi.'}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Sıradaki Ders */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex items-center justify-between gap-3">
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

          {/* 3. "Bu Akşam Sorabilirsiniz" */}
          <div className="rounded-3xl bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 p-4 shadow-sm space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-black text-indigo-800 dark:text-indigo-200">
              <HelpCircle className="w-4 h-4" />
              <span>Bu Akşam Sorabilirsiniz</span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
              {activeStudent.eveningQuestion
                ? `“${activeStudent.eveningQuestion}”`
                : latestLog?.topicSummary
                  ? `Bugünkü “${latestLog.topicSummary}” dersinde en kolay ve en zor bulduğun soru hangisiydi?`
                  : 'Öğretmeniniz son dersle ilgili akşam sohbet sorusu eklediğinde burada görünecek.'}
            </p>
          </div>
        </div>
      )}

      {/* SEKME 2: DERSLER (Konular + Salt Okunur Ödevler + Telafi/24 Saat Kuralı) */}
      {currentTab === 'lessons' && (
        <div className="space-y-4">
          <LessonPackageTracker
            mode="portal"
            student={activeStudent}
            availableStudents={students.filter((s) =>
              parentKnownCodes.includes(String(s.code || '').toUpperCase())
            )}
          />

          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Ödev Durumu (Sadece Görüntüleme)</span>
              </h3>
              <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                {completedHomeworks.length}/{allHomeworks.length}
              </span>
            </div>

            {allHomeworks.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center">
                Henüz tanımlanmış ödev kaydı bulunmuyor.
              </p>
            ) : (
              <div className="space-y-2">
                {allHomeworks.slice(0, 10).map((h) => (
                  <div
                    key={h.id}
                    className="rounded-2xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-bold text-slate-800 dark:text-slate-100 truncate">{h.title}</span>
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

          {/* Telafi / Erteleme & 24 Saat Kuralı */}
          <div className="rounded-3xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 p-4 shadow-sm space-y-2.5">
            <div className="text-xs font-black text-amber-900 dark:text-amber-200">
              Telafi / Erteleme Talebi & 24 Saat Kuralı
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              Planlı ders saatinden en az <strong>24 saat önce</strong> haber verildiğinde ders ertelenebilir veya telafi saati planlanır.
            </p>
            <a
              href={rescheduleWaUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold px-3.5 py-2 text-xs shadow-sm transition"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Telafi / Erteleme Talebi İlet</span>
            </a>
          </div>
        </div>
      )}

      {/* SEKME 3: GELİŞİM (Tek Grafik + Güçlü/Geliştirilecek Konular + Seviye Özeti) */}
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
                <span>Net / Puan Gelişim Grafiği</span>
              </div>
              <span className="rounded-full bg-slate-100 text-slate-600 px-2.5 py-1 text-[11px] font-bold">
                {activeStudent.scoreUnit || 'Puan'} (Maks. {activeStudent.maxScore})
              </span>
            </div>

            {allScores.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-2.5 text-center">
                  <div className="text-[10px] font-bold text-slate-500">Son Sonuç</div>
                  <div className="text-base font-black text-blue-600 mt-0.5">{latestScore?.value}</div>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-2.5 text-center">
                  <div className="text-[10px] font-bold text-slate-500">En Yüksek</div>
                  <div className="text-base font-black text-emerald-600 mt-0.5">{bestScoreVal}</div>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-2.5 text-center">
                  <div className="text-[10px] font-bold text-slate-500">Toplam Artış</div>
                  <div
                    className={`text-base font-black mt-0.5 ${
                      scoreDiffTotal === null
                        ? 'text-slate-400'
                        : scoreDiffTotal >= 0
                          ? 'text-emerald-600'
                          : 'text-rose-600'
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
          </div>

          {/* Güçlü & Geliştirilecek Konular */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-2">
              <div className="text-xs font-black text-emerald-700">✅ Güçlü Konular</div>
              {completedTopics.length === 0 ? (
                <p className="text-xs text-slate-500">Tamamlanan konu kaydı henüz yok.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {completedTopics.slice(0, 6).map((t) => (
                    <span
                      key={t.id}
                      className="rounded-xl bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-800"
                    >
                      {t.title}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-2">
              <div className="text-xs font-black text-amber-700">🎯 Geliştirilecek Konular</div>
              {plannedTopics.length === 0 ? (
                <p className="text-xs text-slate-500">Öncelikli tekrar bekleyen konu bulunmuyor.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {plannedTopics.slice(0, 6).map((t) => (
                    <span
                      key={t.id}
                      className="rounded-xl bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-bold text-amber-800"
                    >
                      {t.title}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <CurriculumProgressMap mode="portal" student={activeStudent} />
        </div>
      )}

      {/* SEKME 4: İLETİŞİM */}
      {currentTab === 'profile' && (
        <div className="space-y-4">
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
                <span>{displayTeacherName} Hocaya Mesaj Yaz</span>
              </a>
              <button
                type="button"
                onClick={onOpenCalendar}
                className="inline-flex items-center justify-between rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 px-4 py-3 text-xs font-extrabold text-white transition"
              >
                <span>
                  {hasScheduleSnapshot
                    ? `Ders Talebi (${availableSlotCount} Müsait)`
                    : 'Özel Ders Talebi'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {myRequests.length > 0 && (
            <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-2">
              <div className="text-xs font-extrabold text-slate-800">Ders Talepleriniz</div>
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

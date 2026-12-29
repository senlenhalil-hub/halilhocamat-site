import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import {
  computeTrackProgress,
  loadMebCurriculum,
  resolveStudentCurriculumTrack,
} from '../lib/curriculum';

/**
 * MEB 2026-2027 Görsel Müfredat İlerleme Haritası
 * - mode="admin"  : Öğretmen panelinde tek tıkla Tema/Ünite durumu (Başlanmadı / İşleniyor / Tamamlandı),
 *                   alt kazanım işaretleme, müfredat programı seçimi (Örn: 8. Sınıf LGS 2018 vs TYMM)
 *                   ve Veliye Müfredat İlerleme Bildirimi gönderme.
 * - mode="portal" : Öğrenci & Veli panelinde görsel müfredat tamamlanma yüzdesi, aktif/biten üniteler
 *                   ve resmi MEB kazanım haritası.
 */
export default function CurriculumProgressMap({
  mode = 'portal',
  student,
  onUpdateStudentCurriculum,
  onNotifyParentCurriculum,
}) {
  const isAdmin = mode === 'admin';
  const [curriculumData, setCurriculumData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'active' | 'completed'
  const [expandedThemes, setExpandedThemes] = useState({});
  const [expandedSubOutcomes, setExpandedSubOutcomes] = useState({});

  useEffect(() => {
    let mounted = true;
    loadMebCurriculum()
      .then((data) => {
        if (mounted) {
          setCurriculumData(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const tracks = curriculumData?.tracks || [];
  const activeTrack = useMemo(
    () => resolveStudentCurriculumTrack(student, tracks),
    [student, tracks]
  );

  const stats = useMemo(
    () => computeTrackProgress(activeTrack, student?.curriculumProgress),
    [activeTrack, student?.curriculumProgress]
  );

  const visibleThemes = useMemo(() => {
    if (filterTab === 'completed') {
      return stats.themeItems.filter((t) => t.effectiveStatus === 'completed');
    }
    if (filterTab === 'active') {
      return stats.themeItems.filter((t) => t.effectiveStatus !== 'completed');
    }
    return stats.themeItems;
  }, [stats.themeItems, filterTab]);

  if (loading) {
    return (
      <div className="rounded-3xl bg-white border border-slate-200 p-5 text-xs text-slate-500">
        MEB 2026-2027 Matematik Müfredat Haritası yükleniyor...
      </div>
    );
  }

  if (!activeTrack) {
    if (!isAdmin) return null;
    return (
      <div className="rounded-2xl bg-indigo-50/60 border border-indigo-200 p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-indigo-600" />
            <span>MEB 2026-2027 Müfredat İlerleme Haritası (5–12. Sınıflar)</span>
          </div>
        </div>
        <p className="text-xs text-slate-600">
          Öğrencinin sınıf düzeyi ({student?.grade || 'Belirtilmedi'}) için takip edilecek MEB matematik programını seçin:
        </p>
        <select
          value={student?.curriculumTrack || ''}
          onChange={(e) => {
            if (!e.target.value) return;
            onUpdateStudentCurriculum?.({
              curriculumTrack: e.target.value,
              curriculumProgress: student?.curriculumProgress || { themes: {}, outcomes: {} },
            });
          }}
          className="w-full sm:w-auto rounded-xl border border-indigo-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
        >
          <option value="">Müfredat Programı Seçin...</option>
          {tracks.map((tr) => (
            <option key={tr.trackKey} value={tr.trackKey}>
              {tr.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  const handleSetThemeStatus = (theme, nextStatus) => {
    if (!isAdmin || !onUpdateStudentCurriculum) return;
    const prev = student?.curriculumProgress || { themes: {}, outcomes: {} };
    const nextThemes = { ...(prev.themes || {}), [theme.themeKey]: nextStatus };
    const nextOutcomes = { ...(prev.outcomes || {}) };

    // Tema "Tamamlandı" veya "Başlanmadı" yapıldığında alt kazanımları da senkronla
    if (nextStatus === 'completed') {
      for (const oc of theme.outcomes) {
        nextOutcomes[oc.outcomeKey] = true;
      }
    } else if (nextStatus === 'not_started') {
      for (const oc of theme.outcomes) {
        delete nextOutcomes[oc.outcomeKey];
      }
    }

    onUpdateStudentCurriculum({
      curriculumTrack: activeTrack.trackKey,
      curriculumProgress: {
        themes: nextThemes,
        outcomes: nextOutcomes,
      },
    });
  };

  const handleToggleOutcome = (theme, outcome) => {
    if (!isAdmin || !onUpdateStudentCurriculum) return;
    const prev = student?.curriculumProgress || { themes: {}, outcomes: {} };
    const nextOutcomes = { ...(prev.outcomes || {}) };
    const nextThemes = { ...(prev.themes || {}) };

    // Eğer tema önceden tek tıkla "completed" yapılmışsa önce tüm kazanımları true olarak aç, sonra tıklananı kaldır
    if (prev.themes?.[theme.themeKey] === 'completed') {
      for (const oc of theme.outcomes) {
        nextOutcomes[oc.outcomeKey] = true;
      }
    }

    if (nextOutcomes[outcome.outcomeKey]) {
      delete nextOutcomes[outcome.outcomeKey];
    } else {
      nextOutcomes[outcome.outcomeKey] = true;
    }

    const checkedNow = theme.outcomes.filter((o) => Boolean(nextOutcomes[o.outcomeKey])).length;
    if (theme.outcomes.length > 0 && checkedNow === theme.outcomes.length) {
      nextThemes[theme.themeKey] = 'completed';
    } else if (checkedNow > 0) {
      nextThemes[theme.themeKey] = 'in_progress';
    } else {
      nextThemes[theme.themeKey] = 'not_started';
    }

    onUpdateStudentCurriculum({
      curriculumTrack: activeTrack.trackKey,
      curriculumProgress: {
        themes: nextThemes,
        outcomes: nextOutcomes,
      },
    });
  };

  return (
    <section
      className={
        isAdmin
          ? 'rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-white to-slate-50 p-4 sm:p-5 space-y-4'
          : 'rounded-3xl bg-white border border-slate-200/90 shadow-sm overflow-hidden'
      }
    >
      {/* ÜST ÖZET & GENEL MÜFREDAT İLERLEME ÇUBUĞU */}
      <div className={isAdmin ? 'space-y-3.5' : 'p-5 sm:p-6 border-b border-slate-100 space-y-4'}>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-indigo-100 text-indigo-800 px-2.5 py-0.5 text-[10.5px] font-extrabold">
                  MEB 2026-2027 Resmi Müfredat Haritası
                </span>
                <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10.5px] font-extrabold">
                  {activeTrack.shortBadge}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-1">
                {activeTrack.grade}. Sınıf Matematik Müfredat İlerlemesi
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {stats.nextUpTheme
                  ? stats.nextUpTheme.effectiveStatus === 'in_progress'
                    ? `Şu an işlenen ünite: ${stats.nextUpTheme.name}`
                    : `Sıradaki hedef ünite: ${stats.nextUpTheme.name}`
                  : 'Tüm sınıf müfredatı başarıyla tamamlandı!'}
              </p>
            </div>
          </div>

          {/* Öğretmen İçin Müfredat Programı Seçici (Örn: 8. Sınıf LGS 2018 vs TYMM veya Üst Sınıf Takibi) */}
          {isAdmin && (
            <div className="flex flex-col items-start sm:items-end gap-1 shrink-0">
              <label className="text-[10.5px] font-extrabold text-slate-500">
                Takip Edilen MEB Programı
              </label>
              <select
                value={activeTrack.trackKey}
                onChange={(e) =>
                  onUpdateStudentCurriculum?.({
                    curriculumTrack: e.target.value,
                    curriculumProgress: student?.curriculumProgress || {
                      themes: {},
                      outcomes: {},
                    },
                  })
                }
                className="rounded-xl border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 max-w-[270px]"
              >
                {tracks.map((tr) => (
                  <option key={tr.trackKey} value={tr.trackKey}>
                    {tr.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Büyük Görsel İlerleme Kartı */}
        {!isAdmin && stats.completedThemesCount === 0 && stats.completedOutcomesCount === 0 ? (
          <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white p-4 sm:p-5 space-y-2">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>MEB 2026–2027 Kazanım Haritası Hazır</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              İlk kazanım taraması ve ders ilerlemesi bu hafta işlendikçe burada otomatik olarak
              renklenecektir.
            </p>
          </div>
        ) : (
        <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-200">
                Genel Müfredat Tamamlanma Oranı
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-3xl sm:text-4xl font-black text-emerald-400">
                  %{stats.overallPercent}
                </span>
                <span className="text-xs font-semibold text-slate-300">
                  ({stats.completedThemesCount}/{stats.totalThemesCount} Tema Bitti
                  {stats.inProgressThemesCount > 0
                    ? ` • ${stats.inProgressThemesCount} İşleniyor`
                    : ''})
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-[11px] font-extrabold">
              <span className="rounded-xl bg-white/10 border border-white/10 px-3 py-1.5 text-indigo-100">
                🎯 {stats.completedOutcomesCount}/{stats.totalOutcomesCount} MEB Kazanımı
              </span>
              {stats.hasHours && (
                <span className="rounded-xl bg-white/10 border border-white/10 px-3 py-1.5 text-emerald-200">
                  ⏱ {stats.completedHours}/{stats.totalHours} Ders Saati Karşılığı
                </span>
              )}
            </div>
          </div>

          <div className="w-full h-3 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-300 transition-all duration-500"
              style={{ width: `${Math.max(stats.overallPercent > 0 ? 4 : 0, stats.overallPercent)}%` }}
            />
          </div>

          {/* 4 Aşamalı Kazanım Hakimiyet Haritası (Test Sonuçlarına Göre) */}
          {(() => {
            const masteryMap = student?.curriculumMastery || {};
            const diagWeak = new Set(
              (student?.diagnosticResult?.weakTopics || []).map((t) => String(t).toLocaleLowerCase('tr-TR'))
            );
            const diagStrong = new Set(
              (student?.diagnosticResult?.strongTopics || []).map((t) => String(t).toLocaleLowerCase('tr-TR'))
            );
            let notStarted = 0;
            let learning = 0;
            let known = 0;
            let permanent = 0;
            for (const theme of stats.themeItems || []) {
              const key = String(theme.id || theme.title || '');
              const titleLow = String(theme.title || '').toLocaleLowerCase('tr-TR');
              const explicit = masteryMap[key];
              if (explicit === 'mastered' || explicit === 'kalici') permanent += 1;
              else if (explicit === 'known' || explicit === 'biliyor') known += 1;
              else if (explicit === 'learning' || explicit === 'ogreniyor') learning += 1;
              else if (diagStrong.has(titleLow)) known += 1;
              else if (diagWeak.has(titleLow) || theme.effectiveStatus === 'in_progress') learning += 1;
              else if (theme.effectiveStatus === 'completed') known += 1;
              else notStarted += 1;
            }
            return (
              <div className="grid grid-cols-4 gap-1.5 pt-1 text-center text-[10.5px]">
                <div className="rounded-xl bg-white/10 border border-white/10 py-1.5 px-1">
                  <div className="font-black text-slate-200">{notStarted}</div>
                  <div className="text-slate-300/90 font-bold">Başlamadı</div>
                </div>
                <div className="rounded-xl bg-amber-500/20 border border-amber-400/30 py-1.5 px-1">
                  <div className="font-black text-amber-200">{learning}</div>
                  <div className="text-amber-100 font-bold">Öğreniyor</div>
                </div>
                <div className="rounded-xl bg-sky-500/20 border border-sky-400/30 py-1.5 px-1">
                  <div className="font-black text-sky-200">{known}</div>
                  <div className="text-sky-100 font-bold">Biliyor</div>
                </div>
                <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/30 py-1.5 px-1">
                  <div className="font-black text-emerald-200">{permanent}</div>
                  <div className="text-emerald-100 font-bold">Kalıcı</div>
                </div>
              </div>
            );
          })()}
        </div>
        )}

        {/* Filtre Sekmeleri */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: `Tüm Üniteler (${stats.totalThemesCount})` },
              {
                id: 'active',
                label: `İşlenen & Kalan (${stats.totalThemesCount - stats.completedThemesCount})`,
              },
              { id: 'completed', label: `Tamamlanan (${stats.completedThemesCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition border ${
                  filterTab === tab.id
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {isAdmin && (
            <span className="text-[11px] font-semibold text-slate-500">
              Ünite durumuna dokunarak veya alt kazanımları işaretleyerek ilerlemeyi güncelleyin
            </span>
          )}
        </div>
      </div>

      {/* TEMA / ÜNİTE KARTLARI LİSTESİ */}
      <div className={isAdmin ? 'space-y-2.5' : 'p-5 sm:p-6 space-y-3'}>
        {visibleThemes.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 border border-dashed border-slate-200 p-6 text-center text-xs font-bold text-slate-500">
            Bu filtrede görüntülenecek müfredat ünitesi bulunmuyor.
          </div>
        ) : (
          visibleThemes.map((th) => {
            const isDone = th.effectiveStatus === 'completed';
            const isWorking = th.effectiveStatus === 'in_progress';
            const isExpanded = Boolean(expandedThemes[th.themeKey]);

            return (
              <div
                key={th.themeKey}
                className={`rounded-2xl border transition overflow-hidden ${
                  isDone
                    ? 'bg-emerald-50/45 border-emerald-200'
                    : isWorking
                      ? 'bg-blue-50/45 border-blue-300 shadow-sm'
                      : 'bg-white border-slate-200/90'
                }`}
              >
                <div className="p-3.5 sm:p-4 space-y-3">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${
                          isDone
                            ? 'bg-emerald-600 text-white'
                            : isWorking
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : th.order}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md bg-slate-900/5 border border-slate-200 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-700">
                            {th.code}
                          </span>
                          {th.hours && (
                            <span className="rounded-md bg-indigo-50 text-indigo-700 px-1.5 py-0.5 text-[10px] font-bold">
                              {th.hours} Ders Saati{th.percentage ? ` • %${th.percentage}` : ''}
                            </span>
                          )}
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                              isDone
                                ? 'bg-emerald-100 text-emerald-800'
                                : isWorking
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {isDone
                              ? '✓ Tamamlandı'
                              : isWorking
                                ? '⏳ İşleniyor'
                                : 'Sırada'}
                          </span>
                        </div>

                        <h4 className="font-extrabold text-sm text-slate-900 mt-1 leading-snug">
                          {th.name}
                        </h4>

                        {th.topics.length > 0 && (
                          <p className="text-[11.5px] text-slate-600 mt-0.5 leading-relaxed">
                            {th.topics.join(' • ').replace(/:\s*•\s*/g, ': ')}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Sağ Kontroller: Öğretmen Durum Butonları veya Veli Yüzde Rozeti */}
                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-1.5 shrink-0 pl-12 lg:pl-0">
                      {isAdmin ? (
                        <>
                          <div className="inline-flex rounded-xl bg-slate-100 p-0.5 border border-slate-200">
                            {[
                              { id: 'not_started', label: 'Başlanmadı' },
                              { id: 'in_progress', label: 'İşleniyor' },
                              { id: 'completed', label: '✓ Bitti' },
                            ].map((stBtn) => {
                              const active = th.effectiveStatus === stBtn.id;
                              return (
                                <button
                                  key={stBtn.id}
                                  type="button"
                                  onClick={() => handleSetThemeStatus(th, stBtn.id)}
                                  className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                                    active
                                      ? stBtn.id === 'completed'
                                        ? 'bg-emerald-600 text-white shadow-sm'
                                        : stBtn.id === 'in_progress'
                                          ? 'bg-blue-600 text-white shadow-sm'
                                          : 'bg-white text-slate-900 shadow-sm'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  {stBtn.label}
                                </button>
                              );
                            })}
                          </div>

                          {onNotifyParentCurriculum && (
                            <button
                              type="button"
                              onClick={() =>
                                onNotifyParentCurriculum({
                                  theme: th,
                                  track: activeTrack,
                                  overallPercent: stats.overallPercent,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 px-2.5 py-1.5 text-[11px] font-extrabold transition"
                              title="Bu ünitedeki müfredat ilerlemesini veliye bildirim olarak gönder"
                            >
                              <Bell className="w-3 h-3" />
                              <span>Veliye Bildir</span>
                            </button>
                          )}
                        </>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-slate-700">
                            %{th.themePercent}
                          </span>
                        </div>
                      )}

                      {th.outcomes.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedThemes((prev) => ({
                              ...prev,
                              [th.themeKey]: !prev[th.themeKey],
                            }))
                          }
                          className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 px-2.5 py-1.5 text-[11px] font-bold transition"
                        >
                          <span>
                            Kazanımlar ({th.checkedOutcomesCount}/{th.totalOutcomesCount})
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Tema Mini İlerleme Çubuğu */}
                  <div className="pl-12">
                    <div className="w-full h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isDone
                            ? 'bg-emerald-500'
                            : isWorking
                              ? 'bg-blue-500'
                              : 'bg-slate-300'
                        }`}
                        style={{ width: `${th.themePercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* AÇILIR MEB KAZANIMLARI & ALT ÖĞRENME ÇIKTILARI */}
                {isExpanded && th.outcomes.length > 0 && (
                  <div className="border-t border-slate-200/80 bg-slate-50/90 px-4 py-3 space-y-2">
                    <div className="text-[11px] font-extrabold text-slate-600 flex items-center justify-between">
                      <span>Resmi MEB Öğrenme Çıktıları / Kazanımlar</span>
                      {isAdmin && (
                        <span className="text-[10.5px] font-semibold text-indigo-700">
                          Kazanıma dokunarak tek tek işaretleyebilirsiniz
                        </span>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      {th.outcomes.map((oc) => {
                        const ocDone =
                          isDone || Boolean(student?.curriculumProgress?.outcomes?.[oc.outcomeKey]);
                        const subOpen = Boolean(expandedSubOutcomes[oc.outcomeKey]);

                        return (
                          <div
                            key={oc.outcomeKey}
                            className={`rounded-xl border p-2.5 text-xs transition ${
                              ocDone
                                ? 'bg-emerald-50/70 border-emerald-200'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div
                                onClick={() => isAdmin && handleToggleOutcome(th, oc)}
                                className={`flex items-start gap-2.5 flex-1 min-w-0 ${
                                  isAdmin ? 'cursor-pointer select-none' : ''
                                }`}
                              >
                                <div
                                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition ${
                                    ocDone
                                      ? 'bg-emerald-600 border-emerald-600 text-white'
                                      : 'bg-white border-slate-300 text-transparent'
                                  }`}
                                >
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                </div>
                                <div className="min-w-0">
                                  <span className="font-extrabold text-indigo-700 mr-1.5">
                                    {oc.code}
                                  </span>
                                  <span
                                    className={`font-semibold leading-relaxed ${
                                      ocDone ? 'text-emerald-950' : 'text-slate-800'
                                    }`}
                                  >
                                    {oc.title}
                                  </span>
                                </div>
                              </div>

                              {oc.subOutcomes.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedSubOutcomes((p) => ({
                                      ...p,
                                      [oc.outcomeKey]: !p[oc.outcomeKey],
                                    }))
                                  }
                                  className="shrink-0 rounded-lg bg-slate-100 hover:bg-slate-200 px-2 py-1 text-[10px] font-bold text-slate-600"
                                >
                                  {subOpen ? 'Gizle' : `Alt Maddeler (${oc.subOutcomes.length})`}
                                </button>
                              )}
                            </div>

                            {subOpen && oc.subOutcomes.length > 0 && (
                              <div className="mt-2 pl-7 space-y-1 border-t border-slate-200/70 pt-2">
                                {oc.subOutcomes.map((sub, sIdx) => (
                                  <div
                                    key={sIdx}
                                    className="text-[11px] text-slate-600 leading-relaxed"
                                  >
                                    <strong className="text-slate-800 mr-1">{sub.label}</strong>
                                    {sub.text}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

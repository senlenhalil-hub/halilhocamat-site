import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  HelpCircle,
  Layers,
  PauseCircle,
  RotateCcw,
  Send,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import {
  ACTIVE_CURRICULUM_YEAR,
  DIAGNOSTIC_GRADES,
  getProgramForGrade,
  getProgramLabel,
  loadDiagnosticGradeData,
} from '../../data/diagnostic/curriculumConfig';
import {
  buildDiagnosticWhatsAppText,
  clearDiagnosticDraft,
  evaluateDiagnosticTest,
  readDiagnosticDraft,
  saveDiagnosticDraft,
} from '../../data/diagnostic/scoring';
import { KatexText } from '../formula-box/KatexMath';
import DiagnosticSvgVisual from './DiagnosticSvgVisual';

function extractPreviousGrade(defaultGrade) {
  const m = String(defaultGrade || '').match(/\b(1[0-2]|[2-9])\b/);
  if (!m) return 7;
  const g = Number(m[1]);
  // Kullanıcı 8. sınıfa gidiyorsa varsayılan olarak bitirdiği 7. sınıfı öner
  return Math.max(2, Math.min(11, g - 1));
}

const DIFF_BADGE = {
  kolay: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
  orta: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700',
  zor: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-700',
};

const STATUS_STYLE = {
  Tam: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700',
  Geliştirilmeli: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700',
  Eksik: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-700',
};

export default function DiagnosticTestModal({
  open,
  onClose,
  defaultGrade = '8. Sınıf (LGS)',
  onComplete,
  onStartWhatsApp,
}) {
  // Ekranlar: 'select' | 'themes' | 'quiz' | 'report'
  const [screen, setScreen] = useState('select');
  const [selectedGrade, setSelectedGrade] = useState(() => extractPreviousGrade(defaultGrade));
  const [gradeData, setGradeData] = useState(null);
  const [loadingGrade, setLoadingGrade] = useState(false);
  const [loadError, setLoadError] = useState('');

  // Yanıtlar: { [questionId]: number | 'unknown' }
  const [answers, setAnswers] = useState({});
  const [activeThemeId, setActiveThemeId] = useState(null);
  const [qIdxInTheme, setQIdxInTheme] = useState(0);
  const [result, setResult] = useState(null);
  const [showSolutions, setShowSolutions] = useState(false);
  const [showAllOutcomes, setShowAllOutcomes] = useState(false);

  // Escape ile kapatma + scroll kilidi
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const existingDraft = useMemo(
    () => (open ? readDiagnosticDraft(selectedGrade, ACTIVE_CURRICULUM_YEAR) : null),
    [open, selectedGrade, screen]
  );

  // Aktif temanın soruları
  const activeThemeQuestions = useMemo(() => {
    if (!gradeData || !activeThemeId) return [];
    return (gradeData.questions || []).filter((q) => q.themeId === activeThemeId);
  }, [gradeData, activeThemeId]);

  const totalQuestions = gradeData?.questions?.length || 0;
  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);

  // Yanıt değiştikçe localStorage taslağını güncelle
  useEffect(() => {
    if (!gradeData || screen === 'select' || screen === 'report') return;
    saveDiagnosticDraft(gradeData.grade, ACTIVE_CURRICULUM_YEAR, {
      answers,
      activeThemeId,
      qIdxInTheme,
    });
  }, [answers, activeThemeId, qIdxInTheme, gradeData, screen]);

  if (!open) return null;

  const handleLoadGrade = async (gradeNum, resumeDraft = false) => {
    setLoadingGrade(true);
    setLoadError('');
    try {
      const data = await loadDiagnosticGradeData(gradeNum, ACTIVE_CURRICULUM_YEAR);
      setGradeData(data);
      setResult(null);
      setShowSolutions(false);
      setShowAllOutcomes(false);

      if (resumeDraft) {
        const draft = readDiagnosticDraft(gradeNum, ACTIVE_CURRICULUM_YEAR);
        if (draft && draft.answers) {
          setAnswers(draft.answers);
          setActiveThemeId(draft.activeThemeId || data.themes?.[0]?.themeId || null);
          setQIdxInTheme(Number(draft.qIdxInTheme || 0));
          setScreen(draft.activeThemeId ? 'quiz' : 'themes');
          setLoadingGrade(false);
          return;
        }
      }

      clearDiagnosticDraft(gradeNum, ACTIVE_CURRICULUM_YEAR);
      setAnswers({});
      setActiveThemeId(data.themes?.[0]?.themeId || null);
      setQIdxInTheme(0);
      setScreen('themes');
    } catch (err) {
      setLoadError('Sınıf soruları yüklenemedi. Lütfen tekrar deneyin.');
    } finally {
      setLoadingGrade(false);
    }
  };

  const handleOpenTheme = (themeId) => {
    const qs = (gradeData?.questions || []).filter((q) => q.themeId === themeId);
    const firstUnanswered = qs.findIndex((q) => answers[q.id] === undefined);
    setActiveThemeId(themeId);
    setQIdxInTheme(firstUnanswered >= 0 ? firstUnanswered : 0);
    setScreen('quiz');
  };

  const handleAnswer = (questionId, value) => {
    const nextAnswers = { ...answers, [questionId]: value };
    setAnswers(nextAnswers);

    if (qIdxInTheme + 1 < activeThemeQuestions.length) {
      setQIdxInTheme(qIdxInTheme + 1);
    } else {
      // Tema bitti -> tema listesine dön veya tüm sorular bittiyse raporu öner
      const nextAnsweredTotal = Object.keys(nextAnswers).length;
      if (nextAnsweredTotal >= totalQuestions && totalQuestions > 0) {
        const evaluated = evaluateDiagnosticTest(gradeData, nextAnswers);
        clearDiagnosticDraft(gradeData.grade, ACTIVE_CURRICULUM_YEAR);
        setResult(evaluated);
        setScreen('report');
        onComplete?.(evaluated);
      } else {
        setScreen('themes');
      }
    }
  };

  const handleFinishEarly = () => {
    if (!gradeData) return;
    const evaluated = evaluateDiagnosticTest(gradeData, answers);
    clearDiagnosticDraft(gradeData.grade, ACTIVE_CURRICULUM_YEAR);
    setResult(evaluated);
    setScreen('report');
    onComplete?.(evaluated);
  };

  const currentQ = activeThemeQuestions[qIdxInTheme] || null;
  const activeThemeMeta = (gradeData?.themes || []).find((t) => t.themeId === activeThemeId);
  const progressPct = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="diag-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[75] bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-3xl rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden max-h-[94dvh] flex flex-col"
      >
        {/* Üst Başlık */}
        <div className="bg-gradient-to-r from-[#0b1230] via-indigo-900 to-violet-900 text-white px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold text-emerald-300 uppercase tracking-wide flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              <span>Ücretsiz Seviye Testi • {ACTIVE_CURRICULUM_YEAR} MEB</span>
            </div>
            <h3 id="diag-modal-title" className="text-sm sm:text-base font-black truncate mt-0.5">
              {screen === 'select' && 'Sınıfını Seç ve Başla'}
              {screen === 'themes' && `${gradeData?.grade}. Sınıf Matematik — Temalar`}
              {screen === 'quiz' && `${gradeData?.grade}. Sınıf • ${activeThemeMeta?.themeTitle || ''}`}
              {screen === 'report' && `${result?.grade} Kazanım Analiz Raporun`}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Ana İçerik */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* 1. SINIF SEÇİM EKRANI */}
          {screen === 'select' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-700 p-4 text-xs sm:text-sm text-indigo-950 dark:text-indigo-100 leading-relaxed font-semibold">
                <span className="font-black text-indigo-700 dark:text-indigo-300 block mb-1">
                  📌 Önemli Not:
                </span>
                Lütfen bir önceki sınıfını (en son bitirdiğin sınıfı) seç. Testte önceki yılın konularına bakacağız. Örnek: 8. sınıfa gidiyorsan 7. sınıfı seç.
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {DIAGNOSTIC_GRADES.map((g) => {
                  const prog = getProgramForGrade(g.grade, ACTIVE_CURRICULUM_YEAR);
                  const isSel = selectedGrade === g.grade;
                  return (
                    <button
                      key={g.grade}
                      type="button"
                      onClick={() => setSelectedGrade(g.grade)}
                      className={`min-h-[64px] rounded-2xl p-2.5 border text-left transition active:scale-[0.98] ${
                        isSel
                          ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-indigo-400'
                      }`}
                    >
                      <div className="text-sm font-black">{g.label}</div>
                      <div className={`text-[10px] font-bold mt-0.5 ${isSel ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}>
                        {g.stage} • {g.optionCount} şık
                      </div>
                      <div className={`text-[9.5px] font-extrabold mt-0.5 ${isSel ? 'text-emerald-200' : 'text-indigo-600 dark:text-indigo-400'}`}>
                        {prog === 'maarif' ? 'Maarif Modeli' : '2018 Programı'}
                      </div>
                    </button>
                  );
                })}
              </div>

              {loadError && (
                <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-700 p-3 text-xs font-bold text-rose-700 dark:text-rose-200">
                  {loadError}
                </div>
              )}

              {existingDraft && Object.keys(existingDraft.answers || {}).length > 0 ? (
                <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 p-4 space-y-2.5">
                  <div className="text-xs font-black text-emerald-800 dark:text-emerald-300">
                    💾 {selectedGrade}. sınıf testinde kayıtlı ilerlemen var ({Object.keys(existingDraft.answers).length} soru yanıtlandı).
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={loadingGrade}
                      onClick={() => handleLoadGrade(selectedGrade, true)}
                      className="flex-1 min-h-[44px] rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm px-4"
                    >
                      {loadingGrade ? 'Yükleniyor...' : 'Kaldığım Yerden Devam Et →'}
                    </button>
                    <button
                      type="button"
                      disabled={loadingGrade}
                      onClick={() => handleLoadGrade(selectedGrade, false)}
                      className="min-h-[44px] rounded-2xl border border-slate-300 dark:border-slate-600 px-4 text-xs font-extrabold text-slate-700 dark:text-slate-200"
                    >
                      Sıfırdan Başla
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={loadingGrade}
                  onClick={() => handleLoadGrade(selectedGrade, false)}
                  className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-black text-sm shadow-md active:scale-[0.99] transition"
                >
                  {loadingGrade
                    ? `${selectedGrade}. Sınıf Soruları Yükleniyor...`
                    : `${selectedGrade}. Sınıf Seviye Testine Başla →`}
                </button>
              )}
            </div>
          )}

          {/* 2. TEMA LİSTESİ (ARA VER / KALDIĞIN YERDEN DEVAM ET) */}
          {screen === 'themes' && gradeData && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setScreen('select')}
                  className="min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 px-3 text-xs font-extrabold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Sınıf Değiştir</span>
                </button>
                <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                  {getProgramLabel(gradeData.curriculum)} • {answeredCount} / {totalQuestions} soru (%{progressPct})
                </span>
              </div>

              {/* Genel İlerleme Çubuğu */}
              <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-400 transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 font-semibold">
                Test temalara bölünmüştür. İstediğin temadan başlayabilir, ara verip daha sonra kaldığın yerden devam edebilirsin. Cevaplar test bitiminde gösterilir.
              </p>

              <div className="grid sm:grid-cols-2 gap-2.5">
                {(gradeData.themes || []).map((th, idx) => {
                  const tQs = (gradeData.questions || []).filter((q) => q.themeId === th.themeId);
                  const tDone = tQs.filter((q) => answers[q.id] !== undefined).length;
                  const isComplete = tQs.length > 0 && tDone === tQs.length;
                  return (
                    <button
                      key={th.themeId}
                      type="button"
                      onClick={() => handleOpenTheme(th.themeId)}
                      className={`rounded-2xl p-3.5 border text-left transition active:scale-[0.99] space-y-2 ${
                        isComplete
                          ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700'
                          : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[10.5px] font-black text-indigo-600 dark:text-indigo-400 uppercase">
                            Tema {idx + 1}
                          </div>
                          <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white leading-snug">
                            {th.themeTitle}
                          </div>
                        </div>
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-black ${
                          isComplete
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-200'
                        }`}>
                          {tDone}/{tQs.length}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 transition-all"
                          style={{ width: `${tQs.length > 0 ? Math.round((tDone / tQs.length) * 100) : 0}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              {answeredCount > 0 && (
                <button
                  type="button"
                  onClick={handleFinishEarly}
                  className="w-full min-h-[46px] rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm shadow-sm"
                >
                  {answeredCount >= totalQuestions
                    ? 'Testi Tamamla ve Detaylı Raporu Gör →'
                    : `Şimdiye Kadarki Yanıtlarla Raporu Gör (${answeredCount}/${totalQuestions})`}
                </button>
              )}
            </div>
          )}

          {/* 3. SORU ÇÖZME EKRANI (CEVAPLAR TEST BİTMEDEN GÖSTERİLMEZ!) */}
          {screen === 'quiz' && currentQ && (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setScreen('themes')}
                  className="min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 px-3 text-xs font-extrabold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1"
                >
                  <PauseCircle className="w-3.5 h-3.5 text-amber-500" />
                  <span>Ara Ver / Temalar</span>
                </button>

                <div className="flex items-center gap-1.5 text-xs font-extrabold">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-black capitalize ${DIFF_BADGE[currentQ.difficulty] || ''}`}>
                    {currentQ.difficulty}
                  </span>
                  <span className="text-indigo-600 dark:text-indigo-400">
                    Tema Sorusu {qIdxInTheme + 1} / {activeThemeQuestions.length}
                  </span>
                </div>
              </div>

              {/* İlerleme Çubuğu */}
              <div className="space-y-1">
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all"
                    style={{ width: `${((qIdxInTheme + 1) / Math.max(1, activeThemeQuestions.length)) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10.5px] font-bold text-slate-500 dark:text-slate-400">
                  <span>Kazanım: {currentQ.outcomeCode}</span>
                  <span>Genel İlerleme: {answeredCount} / {totalQuestions}</span>
                </div>
              </div>

              {/* Soru Kartı */}
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4 space-y-2.5">
                <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-relaxed">
                  <KatexText text={currentQ.question} />
                </div>
                {currentQ.svgVisual && <DiagnosticSvgVisual visual={currentQ.svgVisual} />}
              </div>

              {/* Şıklar */}
              <div className="space-y-2">
                {(currentQ.options || []).map((opt, idx) => {
                  const isPicked = answers[currentQ.id] === idx;
                  return (
                    <button
                      key={`${currentQ.id}-opt-${idx}`}
                      type="button"
                      onClick={() => handleAnswer(currentQ.id, idx)}
                      className={`w-full min-h-[48px] text-left rounded-2xl border px-4 py-3 text-xs sm:text-sm font-bold flex items-center justify-between gap-2 active:scale-[0.99] transition ${
                        isPicked
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                          isPicked ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                        }`}>
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <KatexText text={opt} />
                      </span>
                      <ArrowRight className={`w-4 h-4 shrink-0 ${isPicked ? 'text-white' : 'text-slate-400'}`} />
                    </button>
                  );
                })}

                {/* Bilmiyorum Seçeneği */}
                <button
                  type="button"
                  onClick={() => handleAnswer(currentQ.id, 'unknown')}
                  className={`w-full min-h-[44px] rounded-2xl border px-4 py-2.5 text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                    answers[currentQ.id] === 'unknown'
                      ? 'bg-amber-400 border-amber-400 text-slate-950'
                      : 'bg-slate-100/80 dark:bg-slate-800/60 border-dashed border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-amber-400'
                  }`}
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>Bilmiyorum / Emin Değilim</span>
                </button>
              </div>

              {/* Alt Geri/İleri Navigasyon */}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  disabled={qIdxInTheme === 0}
                  onClick={() => setQIdxInTheme((i) => Math.max(0, i - 1))}
                  className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 px-3 text-xs font-extrabold text-slate-700 dark:text-slate-200 disabled:opacity-40 inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Önceki</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (qIdxInTheme + 1 < activeThemeQuestions.length) {
                      setQIdxInTheme((i) => i + 1);
                    } else {
                      setScreen('themes');
                    }
                  }}
                  className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 px-3 text-xs font-extrabold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1"
                >
                  <span>{qIdxInTheme + 1 < activeThemeQuestions.length ? 'Sonraki' : 'Tema Listesi'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* 4. DETAYLI SONUÇ RAPORU */}
          {screen === 'report' && result && (
            <div className="space-y-4">
              {/* Genel Özet */}
              <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-indigo-50 dark:from-emerald-950/40 dark:to-indigo-950/40 border border-emerald-200 dark:border-emerald-800 p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                    {result.grade} ({getProgramLabel(result.curriculum)})
                  </div>
                  <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-0.5">
                    Genel Başarı: %{result.scorePercent} • {result.level}
                  </div>
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
                    {result.correct} doğru • {result.unknown} bilmiyorum • {result.total} soru
                  </div>
                </div>
                <Sparkles className="w-8 h-8 text-emerald-600 dark:text-emerald-400 shrink-0" />
              </div>

              {/* Öncelikli Çalışılacak 5 Kazanım */}
              <div className="rounded-2xl bg-amber-50/90 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800 p-4 space-y-2.5">
                <div className="text-xs font-black text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                  <Target className="w-4 h-4" />
                  <span>Öncelikli Çalışılacak 5 Kazanım</span>
                </div>
                {result.priorityOutcomes.length === 0 ? (
                  <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    Tebrikler! Tüm kazanımlarda "Tam" düzeyindesin.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {result.priorityOutcomes.map((oc, idx) => (
                      <div key={oc.outcomeCode} className="rounded-xl bg-white/90 dark:bg-slate-900/80 border border-amber-200/80 dark:border-amber-800/50 px-3 py-2 flex items-start justify-between gap-2 text-xs">
                        <div>
                          <span className="font-black text-indigo-700 dark:text-indigo-300">{idx + 1}. {oc.outcomeCode}</span>{' '}
                          <span className="text-slate-800 dark:text-slate-100 font-semibold">{oc.outcomeText}</span>
                        </div>
                        <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-black ${STATUS_STYLE[oc.status]}`}>
                          {oc.status} ({oc.correct}/{oc.total})
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Tema Yüzdeleri */}
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-2.5">
                <div className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-indigo-500" />
                  <span>Tema Başarı Yüzdeleri</span>
                </div>
                <div className="space-y-2">
                  {result.themeResults.map((t) => (
                    <div key={t.themeId} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                        <span className="truncate pr-2">{t.themeTitle}</span>
                        <span className="shrink-0">%{t.percent} ({t.correct}/{t.total})</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            t.percent >= 80 ? 'bg-emerald-500' : t.percent >= 50 ? 'bg-amber-400' : 'bg-rose-500'
                          }`}
                          style={{ width: `${t.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tüm Kazanımlar (Tam / Geliştirilmeli / Eksik) */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowAllOutcomes((v) => !v)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/80 flex items-center justify-between text-xs font-black text-slate-900 dark:text-white"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Tüm Kazanımlar Raporu ({result.outcomeResults.length} kazanım)</span>
                  </span>
                  {showAllOutcomes ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showAllOutcomes && (
                  <div className="p-3 space-y-1.5 max-h-64 overflow-y-auto bg-white dark:bg-slate-900">
                    {result.outcomeResults.map((oc) => (
                      <div key={oc.outcomeCode} className="rounded-xl border border-slate-100 dark:border-slate-800 px-3 py-2 flex items-start justify-between gap-2 text-xs">
                        <div>
                          <span className="font-black text-indigo-700 dark:text-indigo-300">{oc.outcomeCode}</span>{' '}
                          <span className="text-slate-700 dark:text-slate-200">{oc.outcomeText}</span>
                        </div>
                        <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-black ${STATUS_STYLE[oc.status]}`}>
                          {oc.status} ({oc.correct}/{oc.total})
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Sorular ve Kısa Çözümler (Yalnızca Test Bitince!) */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowSolutions((v) => !v)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/80 flex items-center justify-between text-xs font-black text-slate-900 dark:text-white"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-sky-500" />
                    <span>Cevap Anahtarı ve Kısa Çözümler</span>
                  </span>
                  {showSolutions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showSolutions && gradeData && (
                  <div className="p-3 space-y-2.5 max-h-72 overflow-y-auto bg-white dark:bg-slate-900">
                    {(gradeData.questions || []).map((q, idx) => {
                      const userAns = answers[q.id];
                      const ok = userAns === q.correctIndex;
                      return (
                        <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2 font-black">
                            <span className="text-indigo-600 dark:text-indigo-400">
                              #{idx + 1} • {q.outcomeCode} ({q.difficulty})
                            </span>
                            <span className={ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                              {ok ? 'Doğru ✓' : userAns === 'unknown' ? 'Bilmiyorum' : 'Yanlış ✗'}
                            </span>
                          </div>
                          <div className="font-bold text-slate-900 dark:text-white">
                            <KatexText text={q.question} />
                          </div>
                          <div className="text-emerald-700 dark:text-emerald-300 font-extrabold">
                            Doğru Cevap: {String.fromCharCode(65 + q.correctIndex)}) <KatexText text={q.options[q.correctIndex]} />
                          </div>
                          <div className="text-slate-600 dark:text-slate-300">
                            <strong>Çözüm: </strong><KatexText text={q.solution} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Aksiyon Butonları */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {onStartWhatsApp && (
                  <button
                    type="button"
                    onClick={() =>
                      onStartWhatsApp({
                        ...result,
                        whatsappText: buildDiagnosticWhatsAppText(result),
                      })
                    }
                    className="flex-1 min-h-[46px] rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm px-4 inline-flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Send className="w-4 h-4" />
                    <span>Raporu Halil Hoca'ya Gönder (WhatsApp)</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setResult(null);
                    setScreen('select');
                  }}
                  className="min-h-[46px] rounded-2xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-extrabold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Yeni Test</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

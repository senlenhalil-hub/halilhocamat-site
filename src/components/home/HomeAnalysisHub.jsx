import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Compass,
  FolderClock,
  GitCompare,
  Lock,
  Printer,
  Save,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import {
  ANALYSIS_TYPES,
  ERROR_REASONS,
  analyzeStudent,
  compareTwoResults,
  runQuickAnalysis,
} from '../../lib/academicAnalysisEngine';
import {
  deleteAnalysisRecord,
  loadSavedAnalyses,
  saveAnalysisRecord,
} from '../../lib/analysisHistoryStore';
import { getIstanbulTodayIso } from '../../lib/dateTr';
import PersonalAnalysisWizard from './PersonalAnalysisWizard';

const GRADES = ['5. Sınıf', '6. Sınıf', '7. Sınıf', '8. Sınıf (LGS)', '9. Sınıf', '10. Sınıf', '11. Sınıf', '12. Sınıf (YKS)'];

export function printHtmlReport(title, bodyHtml) {
  if (typeof window === 'undefined') return;
  const w = window.open('', '_blank', 'width=860,height=720');
  if (!w) return;
  w.document.write(`<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8" />
<title>${title}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #0f172a; padding: 28px; line-height: 1.5; }
  h1 { font-size: 20px; margin: 0 0 6px; color: #1e1b4b; }
  h2 { font-size: 14px; margin: 18px 0 6px; color: #312e81; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
  .meta { font-size: 12px; color: #475569; margin-bottom: 14px; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 12px 0; }
  .card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px; }
  .k { font-size: 11px; color: #64748b; }
  .v { font-size: 18px; font-weight: 800; }
  ul { margin: 6px 0; padding-left: 18px; font-size: 12.5px; }
  @media print { body { padding: 12px; } }
</style>
</head>
<body>${bodyHtml}<script>window.onload=function(){window.print();}</script></body>
</html>`);
  w.document.close();
}

export default function HomeAnalysisHub({
  students = [],
  adminAuthenticated = false,
  adminSession = null,
  onOpenAdminLogin,
  onUpdateStudent,
  onOpenAcademicCenter,
  buildWhatsAppUrl,
  settings,
  notify,
}) {
  const [hubTab, setHubTab] = useState('quick'); // 'quick' | 'wizard'

  // Hızlı Analiz Durumları
  const [analysisType, setAnalysisType] = useState('student_success');
  const [selectedStudentCode, setSelectedStudentCode] = useState('');
  const [grade, setGrade] = useState('8. Sınıf (LGS)');
  const [topic, setTopic] = useState('');
  const [outcomeCode, setOutcomeCode] = useState('');
  const [questionCount, setQuestionCount] = useState(20);
  const [correct, setCorrect] = useState(14);
  const [wrong, setWrong] = useState(4);
  const [blank, setBlank] = useState(2);
  const [prevScorePct, setPrevScorePct] = useState('');
  const [errorReason, setErrorReason] = useState('unknown');
  const [showDifficultyInputs, setShowDifficultyInputs] = useState(false);
  const [diffInputs, setDiffInputs] = useState({
    easy: { total: 0, correct: 0 },
    medium: { total: 0, correct: 0 },
    hard: { total: 0, correct: 0 },
    very_hard: { total: 0, correct: 0 },
  });

  const [result, setResult] = useState(null);
  const [formError, setFormError] = useState('');

  // Analiz Geçmişi & Karşılaştırma
  const [history, setHistory] = useState(() => loadSavedAnalyses());
  const [historyStudentFilter, setHistoryStudentFilter] = useState('all');
  const [historySort, setHistorySort] = useState('desc');
  const [compareLeftId, setCompareLeftId] = useState('');
  const [compareRightId, setCompareRightId] = useState('');

  const activeStudents = useMemo(
    () => (adminAuthenticated ? (students || []).filter((s) => !s.archived) : []),
    [students, adminAuthenticated]
  );

  const selectedStudent = useMemo(
    () => activeStudents.find((s) => s.code === selectedStudentCode) || null,
    [activeStudents, selectedStudentCode]
  );

  const selectedProfile = useMemo(
    () => (selectedStudent ? analyzeStudent(selectedStudent) : null),
    [selectedStudent]
  );

  const handleSelectStudent = (code) => {
    setSelectedStudentCode(code);
    const st = activeStudents.find((s) => s.code === code);
    if (!st) return;
    if (st.grade) setGrade(st.grade);
    const prof = analyzeStudent(st);
    const lastAsm = prof?.assessments?.[prof.assessments.length - 1];
    const prevAsm = prof?.assessments?.[prof.assessments.length - 2];
    if (lastAsm) {
      if (lastAsm.questionCount > 0) {
        setQuestionCount(lastAsm.questionCount);
        setCorrect(lastAsm.correct);
        setWrong(lastAsm.wrong);
        setBlank(lastAsm.blank);
      }
      if (lastAsm.topic) setTopic(lastAsm.topic);
      if (lastAsm.outcomeCode) setOutcomeCode(lastAsm.outcomeCode);
    }
    if (prevAsm) {
      setPrevScorePct(String(prevAsm.scorePct));
    } else {
      setPrevScorePct('');
    }
  };

  const handleRunQuickAnalysis = (e) => {
    e.preventDefault();
    setFormError('');
    const out = runQuickAnalysis({
      analysisType,
      grade,
      topic,
      outcomeCode,
      questionCount,
      correct,
      wrong,
      blank,
      difficultyBreakdown: showDifficultyInputs ? diffInputs : null,
      prevScorePct: prevScorePct === '' ? null : Number(prevScorePct),
      errorReason,
      studentProfile: selectedProfile,
    });
    if (!out.valid) {
      setFormError(out.error);
      setResult(null);
      return;
    }
    setResult(out);
  };

  const handleSaveToHistory = () => {
    if (!result) return;
    const rec = {
      id: `anl-${Date.now()}`,
      createdAt: new Date().toISOString(),
      date: getIstanbulTodayIso(),
      source: 'quick',
      studentCode: selectedStudent?.code || '',
      studentName: selectedStudent?.name || 'Dışarıdan / Geçici Ölçüm',
      analysisType: result.analysisType,
      analysisTypeLabel: ANALYSIS_TYPES.find((t) => t.id === result.analysisType)?.label || 'Hızlı Analiz',
      grade: result.grade,
      topic: result.topic,
      outcomeCode: result.outcomeCode,
      successPct: result.successPct,
      zbp: result.difficultyMetrics?.zbp ?? null,
      questionCount: result.questionCount,
      correct: result.correct,
      wrong: result.wrong,
      blank: result.blank,
      resultSnapshot: result,
    };
    const next = saveAnalysisRecord(rec);
    setHistory(next);
    notify?.('Analiz geçmişe kaydedildi (kalıcı öğrenci puanı değiştirilmedi).');
  };

  const handleCommitToStudentProfile = async () => {
    if (!result || !selectedStudent || !onUpdateStudent) return;
    const asm = {
      id: `asm-quick-${Date.now()}`,
      title: `${ANALYSIS_TYPES.find((t) => t.id === result.analysisType)?.label || 'Hızlı Analiz'} — ${result.topic}`,
      date: getIstanbulTodayIso(),
      grade: result.grade,
      mode: 'quick',
      comparableGroup: result.analysisType === 'lgs_readiness' ? 'deneme' : 'tarama',
      questionCount: result.questionCount,
      correct: result.correct,
      wrong: result.wrong,
      blank: result.blank,
      topic: result.topic === 'Belirtilmemiş' ? '' : result.topic,
      outcomeCode: result.outcomeCode,
      difficulty: 'unknown',
      questions: [],
      updatedAt: new Date().toISOString(),
    };
    await onUpdateStudent(selectedStudent.code, (s) => ({
      ...s,
      assessments: [asm, ...(s.assessments || [])],
    }));
    notify?.(`${selectedStudent.name} akademik profiline aktarıldı; tüm analiz ekranları güncellendi!`);
  };

  const handlePrintQuickResult = () => {
    if (!result) return;
    const typeLabel = ANALYSIS_TYPES.find((t) => t.id === result.analysisType)?.label || 'Hızlı Analiz';
    printHtmlReport(
      `Halilhocamat — ${typeLabel}`,
      `<h1>Halilhocamat Matematik — ${typeLabel}</h1>
      <div class="meta">Öğrenci: ${selectedStudent?.name || 'Genel'} • Sınıf: ${result.grade} • Konu: ${result.topic} • Tarih: ${getIstanbulTodayIso()}</div>
      <div class="grid">
        <div class="card"><div class="k">Başarı Yüzdesi</div><div class="v">%${result.successPct}</div></div>
        <div class="card"><div class="k">Doğru / Yanlış / Boş</div><div class="v">${result.correct} / ${result.wrong} / ${result.blank}</div></div>
        <div class="card"><div class="k">ZBP (Zorluk Ağırlıklı)</div><div class="v">${result.difficultyMetrics.zbp !== null ? `%${result.difficultyMetrics.zbp}` : 'Belirtilmemiş'}</div></div>
      </div>
      <h2>Güçlü Yönler</h2><ul>${(result.strengths.length ? result.strengths : ['Belirtilen veride belirgin güçlü alan tespit edilmedi.']).map((x) => `<li>${x}</li>`).join('')}</ul>
      <h2>Eksiklikler</h2><ul>${(result.weaknesses.length ? result.weaknesses : ['Belirgin eksiklik sinyali bulunmadı.']).map((x) => `<li>${x}</li>`).join('')}</ul>
      <h2>Öğretmen Önerileri</h2><ul>${(result.teacherRecommendations.length ? result.teacherRecommendations : ['Düzenli ölçüm ve konu tekrarına devam edilmelidir.']).map((x) => `<li>${x}</li>`).join('')}</ul>`
    );
  };

  // Filtrelenmiş ve sıralanmış geçmiş
  const filteredHistory = useMemo(() => {
    const list = history.filter((h) => {
      if (historyStudentFilter !== 'all' && h.studentCode !== historyStudentFilter) return false;
      return true;
    });
    list.sort((a, b) => {
      const ta = new Date(a.createdAt || a.date || 0).getTime();
      const tb = new Date(b.createdAt || b.date || 0).getTime();
      return historySort === 'desc' ? tb - ta : ta - tb;
    });
    return list;
  }, [history, historyStudentFilter, historySort]);

  // Karşılaştırmalı analiz hesaplaması (seçilen iki geçmiş kaydı veya mevcut sonuçla)
  const comparativeResult = useMemo(() => {
    const left = history.find((h) => h.id === compareLeftId);
    const right =
      compareRightId === '__current__' && result
        ? { topic: result.topic, date: 'Güncel', successPct: result.successPct }
        : history.find((h) => h.id === compareRightId);
    if (!left || !right) return null;
    return compareTwoResults(
      { label: `${left.topic} (${left.date})`, pct: left.successPct },
      { label: `${right.topic} (${right.date})`, pct: right.successPct }
    );
  }, [history, compareLeftId, compareRightId, result]);

  return (
    <section id="sihirbaz" className="max-w-6xl mx-auto px-4 py-8 sm:py-12 space-y-5">
      {/* Üst Başlık ve İki Bütünleşik Araç Sekmesi */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0B1120] via-indigo-950 to-slate-900 border border-indigo-500/30 p-5 sm:p-7 text-white shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 px-3 py-1 text-[11px] font-extrabold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Halilhocamat Akıllı Analiz Altyapısı
            </span>
            <h2 className="text-xl sm:text-3xl font-black tracking-tight">
              Matematik Analiz Merkezi & Kişiye Özel Sihirbaz
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Gerçek sınav, konu, zorluk ve hata verileriyle deterministik hesaplama yapan hızlı analiz aracı ve adım adım kişisel yol haritası sihirbazı.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {adminAuthenticated ? (
              <button
                type="button"
                onClick={onOpenAcademicCenter}
                className="min-h-[42px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black inline-flex items-center gap-1.5"
              >
                <BarChart3 className="w-4 h-4" />
                <span>Tam Akademik Analiz Merkezi</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="min-h-[42px] px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Öğretmen Girişi (Kayıtlı Öğrenciler)</span>
              </button>
            )}
          </div>
        </div>

        {/* Sekme Geçişi */}
        <div className="grid sm:grid-cols-2 gap-2 rounded-2xl bg-slate-950/65 p-1.5 border border-slate-800">
          <button
            type="button"
            onClick={() => setHubTab('quick')}
            className={`min-h-[46px] rounded-xl px-4 py-2 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 transition ${
              hubTab === 'quick'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-300 hover:bg-slate-800/80'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-cyan-300" />
            <span>Hızlı Analiz & Karşılaştırma</span>
          </button>
          <button
            type="button"
            onClick={() => setHubTab('wizard')}
            className={`min-h-[46px] rounded-xl px-4 py-2 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 transition ${
              hubTab === 'wizard'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-300 hover:bg-slate-800/80'
            }`}
          >
            <Compass className="w-4 h-4 text-amber-300" />
            <span>Kişiye Özel Analiz Sihirbazı (5 Adım)</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          SEKME A: ANASAYFA HIZLI ANALİZ MERKEZİ
      ===================================================================== */}
      {hubTab === 'quick' && (
        <div className="space-y-5">
          <div className="grid lg:grid-cols-12 gap-5 items-start">
            {/* SOL: Hızlı Analiz Formu */}
            <form
              onSubmit={handleRunQuickAnalysis}
              className="lg:col-span-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  1. Hızlı Analiz Verileri
                </h3>
                {adminAuthenticated && (
                  <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-[10px] font-extrabold inline-flex items-center gap-1">
                    <UserCheck className="w-3 h-3" />
                    Öğretmen Modu
                  </span>
                )}
              </div>

              {/* 9 Analiz Türü */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Analiz Türü
                </label>
                <select
                  value={analysisType}
                  onChange={(e) => setAnalysisType(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs font-bold text-slate-900 dark:text-white"
                >
                  {ANALYSIS_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
              </div>

              {/* Kayıtlı Öğrenci Seçimi (yalnızca öğretmen oturumunda) */}
              {adminAuthenticated && activeStudents.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Kayıtlı Öğrenci Seç (Veriler Otomatik Gelir)
                  </label>
                  <select
                    value={selectedStudentCode}
                    onChange={(e) => handleSelectStudent(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30 px-3 text-xs font-extrabold text-slate-900 dark:text-white"
                  >
                    <option value="">Dışarıdan / Geçici Veri Gir</option>
                    {activeStudents.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.name} ({s.grade || s.code})
                      </option>
                    ))}
                  </select>
                  {selectedProfile && (
                    <div className="mt-1.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                      Mevcut HBE: <strong>{selectedProfile.hbe !== null ? `${selectedProfile.hbe}/100` : 'Veri yok'}</strong> • Sınav: {selectedProfile.assessments.length} • Ödev Tamamlama: {selectedProfile.homework.completionRate !== null ? `%${selectedProfile.homework.completionRate}` : 'Yok'}
                    </div>
                  )}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Sınıf Seviyesi
                  </label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-bold text-slate-900 dark:text-white"
                  >
                    {GRADES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Analiz Edilecek Konu
                  </label>
                  <input
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Örn: Kareköklü İfadeler"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Soru Sayısı</label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-sm font-black"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-emerald-700 dark:text-emerald-300 mb-1">Doğru</label>
                  <input
                    type="number"
                    min={0}
                    value={correct}
                    onChange={(e) => setCorrect(Number(e.target.value))}
                    className="w-full min-h-[42px] rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-800 px-2.5 text-sm font-black"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-rose-700 dark:text-rose-300 mb-1">Yanlış</label>
                  <input
                    type="number"
                    min={0}
                    value={wrong}
                    onChange={(e) => setWrong(Number(e.target.value))}
                    className="w-full min-h-[42px] rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-slate-800 px-2.5 text-sm font-black"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-amber-700 dark:text-amber-300 mb-1">Boş</label>
                  <input
                    type="number"
                    min={0}
                    value={blank}
                    onChange={(e) => setBlank(Number(e.target.value))}
                    className="w-full min-h-[42px] rounded-xl border border-amber-200 dark:border-amber-800 bg-white dark:bg-slate-800 px-2.5 text-sm font-black"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Kazanım (Opsiyonel)</label>
                  <input
                    value={outcomeCode}
                    onChange={(e) => setOutcomeCode(e.target.value)}
                    placeholder="Örn: M.8.1.3.2"
                    className="w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Önceki Ölçüm % (Ops.)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={prevScorePct}
                    onChange={(e) => setPrevScorePct(e.target.value)}
                    placeholder="Örn: 55"
                    className="w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Baskın Hata Nedeni</label>
                  <select
                    value={errorReason}
                    onChange={(e) => setErrorReason(e.target.value)}
                    className="w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-xs"
                  >
                    {ERROR_REASONS.map((r) => (
                      <option key={r.id} value={r.id}>{r.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* İsteğe Bağlı Zorluk Dağılımı */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowDifficultyInputs((v) => !v)}
                  className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  {showDifficultyInputs ? '− Zorluk dağılımını gizle' : '+ Soru zorluk dağılımı ekle (ZBP hesabı için)'}
                </button>
                {showDifficultyInputs && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3 border border-slate-200 dark:border-slate-700">
                    {[
                      { id: 'easy', label: 'Kolay (1.0)' },
                      { id: 'medium', label: 'Orta (1.25)' },
                      { id: 'hard', label: 'Zor (1.5)' },
                      { id: 'very_hard', label: 'Çok Zor (1.75)' },
                    ].map((d) => (
                      <div key={d.id} className="space-y-1.5">
                        <div className="text-[10px] font-extrabold text-slate-600 dark:text-slate-300">{d.label}</div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                            Toplam Soru
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={diffInputs[d.id].total}
                            onChange={(e) =>
                              setDiffInputs((p) => ({
                                ...p,
                                [d.id]: { ...p[d.id], total: Number(e.target.value) },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 mb-0.5">
                            Doğru Sayısı
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={diffInputs[d.id].correct}
                            onChange={(e) =>
                              setDiffInputs((p) => ({
                                ...p,
                                [d.id]: { ...p[d.id], correct: Number(e.target.value) },
                              }))
                            }
                            className="w-full rounded-lg border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {formError && (
                <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-300">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                className="w-full min-h-[46px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-black inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <BarChart3 className="w-4 h-4" />
                <span>Hızlı Analizi Hesapla</span>
              </button>
            </form>

            {/* SAĞ: Analiz Sonuç Ekranı */}
            <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  2. Analiz Sonuç Ekranı
                </h3>
                {result && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleSaveToHistory}
                      className="min-h-[36px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-extrabold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Kaydet</span>
                    </button>
                    <button
                      type="button"
                      onClick={handlePrintQuickResult}
                      className="min-h-[36px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-extrabold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>PDF / Yazdır</span>
                    </button>
                    {adminAuthenticated && selectedStudent && (
                      <button
                        type="button"
                        onClick={handleCommitToStudentProfile}
                        className="min-h-[36px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                        <span>Profile Aktar</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {!result ? (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-2">
                  <BarChart3 className="w-8 h-8 text-slate-400 mx-auto" />
                  <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    Analiz için veri bekleniyor
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Sol taraftan kayıtlı öğrenci seçin veya soru verilerini girip &quot;Hızlı Analizi Hesapla&quot; butonuna basın.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Üst 3 Metrik */}
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 p-3 text-center">
                      <div className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300">Başarı Yüzdesi</div>
                      <div className="text-2xl font-black text-indigo-900 dark:text-white">%{result.successPct}</div>
                      <div className="text-[10px] font-bold text-slate-500">{result.level.teacherLabel}</div>
                    </div>
                    <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-center">
                      <div className="text-[10px] font-bold text-slate-500">ZBP (Zorluk Ağırlıklı)</div>
                      <div className="text-2xl font-black text-slate-900 dark:text-white">
                        {result.difficultyMetrics.zbp !== null ? `%${result.difficultyMetrics.zbp}` : '—'}
                      </div>
                      <div className="text-[10px] font-bold text-slate-500">
                        {result.difficultyMetrics.zbp !== null ? 'Ağırlıklı' : 'Zorluk girilmedi'}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3 text-center">
                      <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">Net (3Y=1D)</div>
                      <div className="text-2xl font-black text-emerald-900 dark:text-white">{result.net3to1}</div>
                      <div className="text-[10px] font-bold text-slate-500">3 yanlış 1 doğruyu götürür</div>
                    </div>
                  </div>

                  {/* Doğru / Yanlış / Boş Dağılım Çubuğu */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-emerald-600">Doğru: {result.correct} (%{result.successPct})</span>
                      <span className="text-rose-600">Yanlış: {result.wrong} (%{result.wrongPct})</span>
                      <span className="text-amber-600">Boş: {result.blank} (%{result.blankPct})</span>
                    </div>
                    <div className="h-3 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
                      <div className="bg-emerald-500 h-full" style={{ width: `${result.successPct}%` }} />
                      <div className="bg-rose-500 h-full" style={{ width: `${result.wrongPct}%` }} />
                      <div className="bg-amber-400 h-full" style={{ width: `${result.blankPct}%` }} />
                    </div>
                  </div>

                  {/* Önceki Ölçüm Karşılaştırması */}
                  {result.comparison && (
                    <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30 p-3 text-xs font-bold flex items-center gap-2">
                      {result.comparison.deltaPoints >= 0 ? (
                        <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-rose-600 shrink-0" />
                      )}
                      <span className="text-slate-800 dark:text-slate-100">{result.comparison.summary}</span>
                    </div>
                  )}

                  {/* Güçlü / Eksik / Öneriler */}
                  <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-3 space-y-1">
                      <div className="font-extrabold text-emerald-800 dark:text-emerald-300">Güçlü Yönler</div>
                      {result.strengths.length > 0 ? (
                        result.strengths.map((s, i) => <div key={i} className="text-slate-700 dark:text-slate-200">• {s}</div>)
                      ) : (
                        <div className="text-slate-500">Yeterli yüksek başarı verisi henüz yok.</div>
                      )}
                    </div>
                    <div className="rounded-2xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 p-3 space-y-1">
                      <div className="font-extrabold text-rose-800 dark:text-rose-300">Eksiklikler & Öncelikler</div>
                      {result.weaknesses.length > 0 ? (
                        result.weaknesses.map((w, i) => <div key={i} className="text-slate-700 dark:text-slate-200">• {w}</div>)
                      ) : (
                        <div className="text-slate-500">Belirgin eksiklik sinyali tespit edilmedi.</div>
                      )}
                    </div>
                  </div>

                  {result.teacherRecommendations.length > 0 && (
                    <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3 text-xs space-y-1">
                      <div className="font-extrabold text-slate-900 dark:text-white">Öğretmen Önerileri</div>
                      {result.teacherRecommendations.map((r, i) => (
                        <div key={i} className="text-slate-700 dark:text-slate-200">• {r}</div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* KARŞILAŞTIRMALI ANALİZ + ANALİZ GEÇMİŞİ */}
          <div className="grid lg:grid-cols-12 gap-5">
            {/* Karşılaştırmalı Analiz */}
            <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                <GitCompare className="w-4 h-4 text-indigo-600" />
                <span>Karşılaştırmalı Analiz</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                <select
                  value={compareLeftId}
                  onChange={(e) => setCompareLeftId(e.target.value)}
                  className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 text-xs font-bold"
                >
                  <option value="">1. Ölçümü Seç</option>
                  {history.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.studentName} • {h.topic} (%{h.successPct})
                    </option>
                  ))}
                </select>
                <select
                  value={compareRightId}
                  onChange={(e) => setCompareRightId(e.target.value)}
                  className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 text-xs font-bold"
                >
                  <option value="">2. Ölçümü Seç</option>
                  {result && <option value="__current__">Güncel Sonuç ({result.topic} • %{result.successPct})</option>}
                  {history.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.studentName} • {h.topic} (%{h.successPct})
                    </option>
                  ))}
                </select>
              </div>
              {comparativeResult ? (
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3.5 space-y-2.5">
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {comparativeResult.summary}
                  </div>
                  <div className="space-y-1.5 text-[11px] font-bold">
                    <div>
                      <div className="flex justify-between">
                        <span>{comparativeResult.firstLabel}</span>
                        <span>%{comparativeResult.firstPct}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div className="h-full bg-slate-500 rounded-full" style={{ width: `${comparativeResult.firstPct}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between">
                        <span>{comparativeResult.secondLabel}</span>
                        <span>%{comparativeResult.secondPct}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${comparativeResult.deltaPoints >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                          style={{ width: `${comparativeResult.secondPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-500 py-3">
                  Karşılaştırmak için geçmişten iki ölçüm (veya güncel sonuçla bir eski ölçüm) seçin.
                </div>
              )}
            </div>

            {/* Analiz Geçmişi */}
            <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                  <FolderClock className="w-4 h-4 text-indigo-600" />
                  <span>Analiz Geçmişi ({filteredHistory.length})</span>
                </div>
                <div className="flex items-center gap-2">
                  {adminAuthenticated && (
                    <select
                      value={historyStudentFilter}
                      onChange={(e) => setHistoryStudentFilter(e.target.value)}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-[11px] font-bold"
                    >
                      <option value="all">Tüm Öğrenciler</option>
                      {activeStudents.map((s) => (
                        <option key={s.code} value={s.code}>{s.name}</option>
                      ))}
                    </select>
                  )}
                  <select
                    value={historySort}
                    onChange={(e) => setHistorySort(e.target.value)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-[11px] font-bold"
                  >
                    <option value="desc">En Yeni Önce</option>
                    <option value="asc">En Eski Önce</option>
                  </select>
                </div>
              </div>

              {filteredHistory.length === 0 ? (
                <div className="text-xs text-slate-500 py-4 text-center">
                  Henüz kaydedilmiş analiz bulunmuyor.
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {filteredHistory.map((h) => (
                    <div
                      key={h.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-extrabold text-slate-900 dark:text-white truncate">
                          {h.studentName} • {h.topic} (%{h.successPct})
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {h.analysisTypeLabel} • {h.date} • D:{h.correct} Y:{h.wrong} B:{h.blank}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            if (h.resultSnapshot) setResult(h.resultSnapshot);
                          }}
                          className="rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-2.5 py-1 text-[11px] font-bold"
                        >
                          Aç
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCompareLeftId(h.id);
                            if (result) setCompareRightId('__current__');
                          }}
                          className="rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-2.5 py-1 text-[11px] font-bold"
                        >
                          Karşılaştır
                        </button>
                        <button
                          type="button"
                          onClick={() => setHistory(deleteAnalysisRecord(h.id))}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          aria-label="Analizi sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SEKME B: 5 ADIMLI KİŞİYE ÖZEL ANALİZ SİHİRBAZI
      ===================================================================== */}
      {hubTab === 'wizard' && (
        <PersonalAnalysisWizard
          students={activeStudents}
          adminAuthenticated={adminAuthenticated}
          adminSession={adminSession}
          onUpdateStudent={onUpdateStudent}
          onSavedAnalysis={(nextList) => setHistory(nextList)}
          buildWhatsAppUrl={buildWhatsAppUrl}
          settings={settings}
          notify={notify}
        />
      )}
    </section>
  );
}

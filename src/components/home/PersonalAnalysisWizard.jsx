import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  FileText,
  Loader2,
  MessageCircle,
  Printer,
  RefreshCw,
  Save,
  Send,
  ShieldAlert,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  WIZARD_SCOPES,
  analyzeStudent,
  buildAnonymizedAiPayload,
  buildAutoHomeworkSuggestion,
  buildAutoLessonPlan45Min,
  buildPersonalizedStudyPlan,
  runDataReadinessCheck,
} from '../../lib/academicAnalysisEngine';
import {
  clearWizardDraft,
  loadWizardDraft,
  saveAnalysisRecord,
  saveWizardDraft,
} from '../../lib/analysisHistoryStore';
import { getIstanbulTodayIso } from '../../lib/dateTr';
import { printHtmlReport } from './HomeAnalysisHub';

const STEP_LABELS = [
  '1. Öğrenci',
  '2. Kapsam',
  '3. Gözlem & Hedef',
  '4. Veri Kontrolü',
  '5. Yol Haritası',
];

const SUGGESTED_TOPICS = [
  'Çarpanlar ve Katlar',
  'Üslü İfadeler',
  'Kareköklü İfadeler',
  'Veri Analizi',
  'Olasılık',
  'Cebirsel İfadeler ve Özdeşlikler',
  'Doğrusal Denklemler & Eğim',
  'Eşitsizlikler',
  'Üçgenler & Pisagor',
  'Eşlik ve Benzerlik',
  'Geometrik Cisimler',
  'Kesirler & Ondalıklar',
  'Oran-Orantı & Yüzdeler',
  'Açılar & Çokgenler',
];

export default function PersonalAnalysisWizard({
  students = [],
  adminAuthenticated = false,
  adminSession = null,
  onUpdateStudent,
  onSavedAnalysis,
  buildWhatsAppUrl,
  settings,
  notify,
}) {
  const initialDraft = useMemo(() => loadWizardDraft(), []);

  const [step, setStep] = useState(() => initialDraft?.step ?? 0);
  const [studentCode, setStudentCode] = useState(() => initialDraft?.studentCode || '');
  const [externalName, setExternalName] = useState(() => initialDraft?.externalName || '');
  const [externalGrade, setExternalGrade] = useState(() => initialDraft?.externalGrade || '8. Sınıf (LGS)');

  const [scope, setScope] = useState(() => initialDraft?.scope || 'general_math');
  const [selectedTopics, setSelectedTopics] = useState(() => initialDraft?.selectedTopics || []);
  const [customTopic, setCustomTopic] = useState('');

  // Adım 3 opsiyonel gözlemler
  const [lessonPerf, setLessonPerf] = useState(() => initialDraft?.lessonPerf || '');
  const [hardQuestionTypes, setHardQuestionTypes] = useState(() => initialDraft?.hardQuestionTypes || '');
  const [studyHabit, setStudyHabit] = useState(() => initialDraft?.studyHabit || '');
  const [errorHabit, setErrorHabit] = useState(() => initialDraft?.errorHabit || '');
  const [teacherObservation, setTeacherObservation] = useState(() => initialDraft?.teacherObservation || '');
  const [studentSelfEval, setStudentSelfEval] = useState(() => initialDraft?.studentSelfEval || '');
  const [targetGoal, setTargetGoal] = useState(() => initialDraft?.targetGoal || '');

  // Adım 5 düzenlenebilir plan + AI raporu
  const [planMinutesOverride, setPlanMinutesOverride] = useState(null);
  const [planQuestionsOverride, setPlanQuestionsOverride] = useState(null);
  const [aiReport, setAiReport] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [editableParentReport, setEditableParentReport] = useState('');
  const [actionBusy, setActionBusy] = useState('');

  // Otomatik taslak kaydı (yarıda bırakılırsa veri kaybolmaz)
  useEffect(() => {
    saveWizardDraft({
      step,
      studentCode,
      externalName,
      externalGrade,
      scope,
      selectedTopics,
      lessonPerf,
      hardQuestionTypes,
      studyHabit,
      errorHabit,
      teacherObservation,
      studentSelfEval,
      targetGoal,
    });
  }, [
    step,
    studentCode,
    externalName,
    externalGrade,
    scope,
    selectedTopics,
    lessonPerf,
    hardQuestionTypes,
    studyHabit,
    errorHabit,
    teacherObservation,
    studentSelfEval,
    targetGoal,
  ]);

  const selectedStudent = useMemo(
    () => (adminAuthenticated ? students.find((s) => s.code === studentCode) || null : null),
    [adminAuthenticated, students, studentCode]
  );

  const syntheticStudent = useMemo(() => {
    if (selectedStudent) return selectedStudent;
    return {
      code: 'DIS-OGR',
      name: externalName.trim() || 'Öğrenci',
      grade: externalGrade,
      target: targetGoal,
      assessments: [],
      scores: [],
      homeworks: [],
      lessonLogs: [],
      errorRecords: [],
      plannedLessons: [],
    };
  }, [selectedStudent, externalName, externalGrade, targetGoal]);

  const profile = useMemo(() => analyzeStudent(syntheticStudent), [syntheticStudent]);
  const readiness = useMemo(() => runDataReadinessCheck(syntheticStudent, profile), [syntheticStudent, profile]);
  const studyPlan = useMemo(
    () => buildPersonalizedStudyPlan(profile, syntheticStudent, { selectedTopics }),
    [profile, syntheticStudent, selectedTopics]
  );
  const lessonPlan45 = useMemo(() => buildAutoLessonPlan45Min(profile), [profile]);
  const hwSuggestion = useMemo(() => buildAutoHomeworkSuggestion(profile), [profile]);

  const effectiveDailyMinutes = planMinutesOverride ?? studyPlan.dailyMinutes;
  const effectiveDailyQuestions = planQuestionsOverride ?? studyPlan.dailyQuestions;

  const toggleTopic = (t) => {
    setSelectedTopics((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const handleReset = () => {
    clearWizardDraft();
    setStep(0);
    setStudentCode('');
    setExternalName('');
    setScope('general_math');
    setSelectedTopics([]);
    setLessonPerf('');
    setHardQuestionTypes('');
    setStudyHabit('');
    setErrorHabit('');
    setTeacherObservation('');
    setStudentSelfEval('');
    setTargetGoal('');
    setAiReport(null);
    setAiError('');
    setEditableParentReport('');
    setPlanMinutesOverride(null);
    setPlanQuestionsOverride(null);
  };

  const handleGenerateGeminiReport = async () => {
    if (!adminAuthenticated || !adminSession?.token) {
      setAiError('Gemini yapay zekâ raporu öğretmen oturumu gerektirir.');
      return;
    }
    setAiLoading(true);
    setAiError('');
    try {
      const payload = {
        ...buildAnonymizedAiPayload(profile),
        wizardScope: WIZARD_SCOPES.find((s) => s.id === scope)?.label || scope,
        selectedTopics,
        observations: {
          lessonPerf,
          hardQuestionTypes,
          studyHabit,
          errorHabit,
          teacherObservation,
          studentSelfEval,
          targetGoal,
        },
      };
      const res = await fetch('/api/academic-ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSession.token}`,
        },
        body: JSON.stringify({ summary: payload, reportPeriod: 'monthly' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Yapay zekâ raporu oluşturulamadı.');
      }
      setAiReport(data.report);
      setEditableParentReport(data.report?.parentReport || '');
      notify?.('Gemini kişiselleştirilmiş raporu üretildi.');
    } catch (err) {
      setAiError(err?.message || 'Yapay zekâ raporu alınamadı; deterministik analiz ve plan hazır.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveWizardAnalysis = () => {
    const rec = {
      id: `wiz-${Date.now()}`,
      createdAt: new Date().toISOString(),
      date: getIstanbulTodayIso(),
      source: 'wizard',
      studentCode: selectedStudent?.code || '',
      studentName: syntheticStudent.name,
      analysisType: scope,
      analysisTypeLabel: `Sihirbaz: ${WIZARD_SCOPES.find((s) => s.id === scope)?.label || 'Kişisel Analiz'}`,
      grade: syntheticStudent.grade,
      topic: selectedTopics.join(', ') || studyPlan.priorityTopics[0] || 'Genel',
      outcomeCode: hwSuggestion.outcomeCode || '',
      successPct: profile.hbe ?? profile.examScore ?? 0,
      zbp: profile.difficultyMetrics.zbp,
      questionCount: profile.difficultyMetrics.totalQuestions,
      correct: 0,
      wrong: 0,
      blank: 0,
    };
    const next = saveAnalysisRecord(rec);
    onSavedAnalysis?.(next);
    notify?.('Sihirbaz analizi geçmişe kaydedildi.');
  };

  const handleSaveStudyPlanToStudent = async () => {
    if (!selectedStudent || !onUpdateStudent) return;
    setActionBusy('plan');
    try {
      const planObj = {
        id: `plan-${Date.now()}`,
        createdAt: new Date().toISOString(),
        scope,
        priorityTopics: studyPlan.priorityTopics,
        dailyMinutes: effectiveDailyMinutes,
        dailyQuestions: effectiveDailyQuestions,
        difficultyMix: studyPlan.difficultyMix,
        retestDate: studyPlan.retestDate,
        scheduleDays: studyPlan.scheduleDays,
      };
      await onUpdateStudent(selectedStudent.code, (s) => ({
        ...s,
        studyPlans: [planObj, ...(s.studyPlans || [])].slice(0, 6),
        weeklyNote: teacherObservation.trim() || s.weeklyNote,
      }));
      notify?.(`Çalışma planı ${selectedStudent.name} profiline kaydedildi!`);
    } finally {
      setActionBusy('');
    }
  };

  const handleTransferHomework = async () => {
    if (!selectedStudent || !onUpdateStudent) return;
    setActionBusy('hw');
    try {
      const hwObj = {
        id: `hw-wiz-${Date.now()}`,
        title: hwSuggestion.title,
        due: hwSuggestion.dueDate,
        status: 'Bekliyor',
        targetRate: hwSuggestion.targetRate,
        difficulty: hwSuggestion.difficulty,
        outcomeCode: hwSuggestion.outcomeCode,
      };
      await onUpdateStudent(selectedStudent.code, (s) => ({
        ...s,
        homeworks: [hwObj, ...(s.homeworks || [])],
      }));
      notify?.('Önerilen ödev öğretmen onayıyla ödev sistemine aktarıldı!');
    } finally {
      setActionBusy('');
    }
  };

  const handlePublishParentReport = async () => {
    if (!selectedStudent || !onUpdateStudent) return;
    const text =
      editableParentReport.trim() ||
      `${syntheticStudent.name} için oluşturulan kişisel matematik yol haritasında öncelikli çalışma alanları: ${studyPlan.priorityTopics.join(', ')}. Günlük ${effectiveDailyMinutes} dk (${effectiveDailyQuestions} soru) planlanmıştır.`;
    setActionBusy('parent');
    try {
      const rep = {
        id: `rep-wiz-${Date.now()}`,
        period: 'monthly',
        approvedAt: new Date().toISOString(),
        summary: text,
        strengths: profile.strongTopics.slice(0, 4).map((t) => t.topic),
        supportAreas: studyPlan.priorityTopics.slice(0, 4),
      };
      await onUpdateStudent(selectedStudent.code, (s) => ({
        ...s,
        approvedParentReports: [rep, ...(s.approvedParentReports || [])].slice(0, 12),
      }));
      notify?.('Veli gelişim raporu onaylandı ve Veli Panelinde yayınlandı!');
    } finally {
      setActionBusy('');
    }
  };

  const handlePrintWizard = () => {
    printHtmlReport(
      `Halilhocamat — Kişiye Özel Yol Haritası (${syntheticStudent.name})`,
      `<h1>Kişiye Özel Akademik Yol Haritası</h1>
      <div class="meta">Öğrenci: ${syntheticStudent.name} • Sınıf: ${syntheticStudent.grade} • Tarih: ${getIstanbulTodayIso()}</div>
      <div class="grid">
        <div class="card"><div class="k">HBE</div><div class="v">${profile.hbe !== null ? `${profile.hbe}/100` : 'Veri bekleniyor'}</div></div>
        <div class="card"><div class="k">Günlük Hedef</div><div class="v">${effectiveDailyMinutes} dk / ${effectiveDailyQuestions} soru</div></div>
        <div class="card"><div class="k">Yeniden Ölçme</div><div class="v">${studyPlan.retestDate}</div></div>
      </div>
      <h2>Öncelikli Konular</h2><ul>${studyPlan.priorityTopics.map((t) => `<li>${t}</li>`).join('')}</ul>
      <h2>Haftalık Çalışma Programı</h2><ul>${studyPlan.scheduleDays.map((d) => `<li><strong>${d.day}:</strong> ${d.focus} (${d.minutes} dk, ${d.questions} soru)</li>`).join('')}</ul>
      <h2>45 Dakikalık Ders Planı</h2><ul>${lessonPlan45.map((p) => `<li><strong>${p.minutes} dk — ${p.phase}:</strong> ${p.activity}</li>`).join('')}</ul>
      <h2>Ödev Önerisi</h2><p>${hwSuggestion.title} (Teslim: ${hwSuggestion.dueDate}, Hedef: %${hwSuggestion.targetRate})</p>
      ${editableParentReport ? `<h2>Veli Raporu</h2><p>${editableParentReport}</p>` : ''}`
    );
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-7 shadow-sm space-y-5">
      {/* Üst Başlık & İlerleme Göstergesi */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white">
            Kişiye Özel Akademik Analiz Sihirbazı
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Girilen bilgiler otomatik taslak olarak korunur; her adımda geri dönebilirsiniz.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Sıfırla</span>
        </button>
      </div>

      {/* 5 Adımlı İlerleme Çubuğu */}
      <div className="grid grid-cols-5 gap-1.5">
        {STEP_LABELS.map((lbl, idx) => (
          <button
            key={lbl}
            type="button"
            onClick={() => setStep(idx)}
            className={`min-h-[40px] rounded-xl px-2 py-1.5 text-[11px] font-extrabold text-center transition ${
              step === idx
                ? 'bg-indigo-600 text-white shadow-sm'
                : idx < step
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {/* ADIM 1: ÖĞRENCİ SEÇİMİ VE OTOMATİK VERİ ÇEKME */}
      {step === 0 && (
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">
            Adım 1: Analiz edilecek öğrenciyi seçin
          </div>
          {adminAuthenticated && students.length > 0 ? (
            <div className="space-y-3">
              <select
                value={studentCode}
                onChange={(e) => {
                  const code = e.target.value;
                  setStudentCode(code);
                  const st = students.find((s) => s.code === code);
                  if (st?.target) setTargetGoal(st.target);
                  if (st?.weeklyNote) setTeacherObservation(st.weeklyNote);
                }}
                className="w-full min-h-[46px] rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/30 px-3.5 text-sm font-extrabold text-slate-900 dark:text-white"
              >
                <option value="">Dışarıdan Öğrenci Bilgisi Gir</option>
                {students.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.name} ({s.grade || s.code})
                  </option>
                ))}
              </select>

              {selectedStudent && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3.5 text-xs">
                  <div>
                    <div className="text-slate-400 font-bold">Sınıf</div>
                    <div className="font-black text-slate-900 dark:text-white">{selectedStudent.grade || '-'}</div>
                  </div>
                  <div>
                    <div className="text-slate-400 font-bold">Sınav / Ölçüm</div>
                    <div className="font-black text-slate-900 dark:text-white">{profile.assessments.length} kayıt</div>
                  </div>
                  <div>
                    <div className="text-slate-400 font-bold">Ödev Tamamlama</div>
                    <div className="font-black text-slate-900 dark:text-white">
                      {profile.homework.completionRate !== null ? `%${profile.homework.completionRate}` : 'Kayıt yok'}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400 font-bold">Mevcut HBE</div>
                    <div className="font-black text-indigo-600 dark:text-indigo-300">
                      {profile.hbe !== null ? `${profile.hbe}/100` : 'Veri bekleniyor'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {!selectedStudent && (
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Öğrenci Adı (Opsiyonel)
                </label>
                <input
                  value={externalName}
                  onChange={(e) => setExternalName(e.target.value)}
                  placeholder="Örn: Deniz K."
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Sınıf Seviyesi
                </label>
                <select
                  value={externalGrade}
                  onChange={(e) => setExternalGrade(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm font-bold"
                >
                  {['5. Sınıf', '6. Sınıf', '7. Sınıf', '8. Sınıf (LGS)', '9. Sınıf', '10. Sınıf', '11. Sınıf', '12. Sınıf (YKS)'].map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ADIM 2: ANALİZ KAPSAMI VE ÇOKLU KONU SEÇİMİ */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">
            Adım 2: Analiz kapsamını ve odaklanılacak konuları seçin
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {WIZARD_SCOPES.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setScope(sc.id)}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-xs font-extrabold transition ${
                  scope === sc.id
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Odak Konular (Birden fazla seçilebilir):
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_TOPICS.map((t) => {
                const active = selectedTopics.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTopic(t)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-bold border transition ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {t}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <input
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="Listede olmayan özel konu ekle..."
                className="flex-1 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!customTopic.trim()) return;
                  toggleTopic(customTopic.trim());
                  setCustomTopic('');
                }}
                className="min-h-[40px] px-3.5 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-bold"
              >
                Ekle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADIM 3: ÖĞRENCİYE ÖZEL GÖZLEM & HEDEF (OPSİYONEL) */}
      {step === 2 && (
        <div className="space-y-3">
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">
            Adım 3: Pedagojik gözlemler ve hedef (Tümü isteğe bağlı)
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              value={lessonPerf}
              onChange={(e) => setLessonPerf(e.target.value)}
              placeholder="Dersteki performans (Örn: Kavramı hızlı alıyor ama acele ediyor)"
              className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-xs"
            />
            <input
              value={hardQuestionTypes}
              onChange={(e) => setHardQuestionTypes(e.target.value)}
              placeholder="Zorlandığı soru türleri (Örn: Yeni nesil şekilli sorular)"
              className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-xs"
            />
            <input
              value={studyHabit}
              onChange={(e) => setStudyHabit(e.target.value)}
              placeholder="Çalışma alışkanlığı (Örn: Hafta içi 30 dk düzenli)"
              className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-xs"
            />
            <input
              value={errorHabit}
              onChange={(e) => setErrorHabit(e.target.value)}
              placeholder="Dikkat / işlem hataları (Örn: Negatif işaret hatası)"
              className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-xs"
            />
            <input
              value={studentSelfEval}
              onChange={(e) => setStudentSelfEval(e.target.value)}
              placeholder="Öğrencinin kendi değerlendirmesi"
              className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-xs"
            />
            <input
              value={targetGoal}
              onChange={(e) => setTargetGoal(e.target.value)}
              placeholder="Hedeflenen sınav / başarı seviyesi (Örn: LGS 17+ net)"
              className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-xs"
            />
          </div>
          <textarea
            rows={2}
            value={teacherObservation}
            onChange={(e) => setTeacherObservation(e.target.value)}
            placeholder="Öğretmen gözlemi / özel not..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent p-3 text-xs"
          />
        </div>
      )}

      {/* ADIM 4: OTOMATİK VERİ KONTROLÜ */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              Adım 4: Otomatik Veri Hazırlık Kontrolü
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-black ${
                readiness.isLimited
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              Veri Hazırlık Oranı: %{readiness.readyScore}
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5">
            {readiness.checks.map((c) => (
              <div
                key={c.id}
                className={`rounded-2xl border p-3 flex items-start gap-2.5 text-xs ${
                  c.ok
                    ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20'
                    : 'border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20'
                }`}
              >
                {c.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-extrabold text-slate-900 dark:text-white">{c.label}</div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300">{c.detail}</div>
                </div>
              </div>
            ))}
          </div>

          {readiness.unavailableAnalyses.length > 0 && (
            <div className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3.5 text-xs space-y-1">
              <div className="font-extrabold text-amber-900 dark:text-amber-200">
                Eksik Veriler Nedeniyle Kesin Hesaplanamayan Alanlar:
              </div>
              <ul className="list-disc pl-4 text-amber-800 dark:text-amber-300">
                {readiness.unavailableAnalyses.map((u, i) => (
                  <li key={i}>{u}</li>
                ))}
              </ul>
              <p className="text-[11px] text-amber-700 dark:text-amber-300 pt-1">
                Sistem bu alanlarda asla sahte puan uydurmaz; mevcut verilerle derin analiz ve düzenlenebilir başlangıç çalışma planı oluşturur.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ADIM 5: DERİN ANALİZ + KİŞİSEL PROGRAM + 45 DK DERS PLANI + ÖDEV + GEMİNİ RAPORU */}
      {step === 4 && (
        <div className="space-y-5">
          {/* Gerçek Veriye Dayalı 8 Boyutlu Özet */}
          <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-indigo-600 text-white px-3 py-0.5 text-[11px] font-black">
                GERÇEK VERİ ANALİZİ (DETERMİNİSTİK)
              </span>
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                {syntheticStudent.name} • {syntheticStudent.grade}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="rounded-xl bg-white dark:bg-slate-900 p-2.5 border border-slate-200 dark:border-slate-800">
                <div className="text-slate-400 font-bold">Genel Durum (HBE)</div>
                <div className="text-base font-black text-indigo-700 dark:text-indigo-300">
                  {profile.hbe !== null ? `${profile.hbe}/100` : 'Veri bekleniyor'}
                </div>
                <div className="text-[10px] text-slate-500">{profile.successLevel.teacherLabel}</div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 p-2.5 border border-slate-200 dark:border-slate-800">
                <div className="text-slate-400 font-bold">Zorluk (ZBP)</div>
                <div className="text-base font-black text-slate-900 dark:text-white">
                  {profile.difficultyMetrics.zbp !== null ? `%${profile.difficultyMetrics.zbp}` : 'Bilinmiyor'}
                </div>
                <div className="text-[10px] text-slate-500">{profile.overallConfidence.label}</div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 p-2.5 border border-slate-200 dark:border-slate-800">
                <div className="text-slate-400 font-bold">Gelişim</div>
                <div className="text-base font-black text-slate-900 dark:text-white">
                  {profile.growth.deltaPoints !== null
                    ? `${profile.growth.deltaPoints >= 0 ? '+' : ''}${profile.growth.deltaPoints} puan`
                    : 'Ölçüm bekleniyor'}
                </div>
                <div className="text-[10px] text-slate-500">{profile.assessments.length} sınav</div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 p-2.5 border border-slate-200 dark:border-slate-800">
                <div className="text-slate-400 font-bold">Risk / Uyarı</div>
                <div className="text-base font-black text-rose-600 dark:text-rose-400">
                  {profile.alerts.length} uyarı
                </div>
                <div className="text-[10px] text-slate-500">
                  {profile.errorAnalysis.topErrorReason?.label || 'Hata verisi yok'}
                </div>
              </div>
            </div>
          </div>

          {/* KİŞİYE ÖZEL ÇALIŞMA PROGRAMI (DÜZENLENEBİLİR) */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                <Calendar className="w-4 h-4 text-indigo-600" />
                <span>Kişiye Özel Haftalık Çalışma Programı</span>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                Yeniden Ölçme Tarihi: {studyPlan.retestDate}
              </span>
            </div>

            {studyPlan.starterNotice && (
              <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
                {studyPlan.starterNotice}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="flex items-center gap-1.5 font-bold">
                <span>Günlük Süre (dk):</span>
                <input
                  type="number"
                  min={15}
                  max={120}
                  value={effectiveDailyMinutes}
                  onChange={(e) => setPlanMinutesOverride(Number(e.target.value))}
                  className="w-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-2 py-1 font-black"
                />
              </label>
              <label className="flex items-center gap-1.5 font-bold">
                <span>Günlük Soru:</span>
                <input
                  type="number"
                  min={5}
                  max={80}
                  value={effectiveDailyQuestions}
                  onChange={(e) => setPlanQuestionsOverride(Number(e.target.value))}
                  className="w-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-2 py-1 font-black"
                />
              </label>
              <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 font-bold">
                Zorluk Dağılımı: Kolay %{studyPlan.difficultyMix.easy} • Orta %{studyPlan.difficultyMix.medium} • Zor %{studyPlan.difficultyMix.hard}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {studyPlan.scheduleDays.map((d) => (
                <div
                  key={d.day}
                  className={`rounded-xl border p-2.5 text-xs ${
                    d.isLessonDay
                      ? 'border-indigo-300 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="font-extrabold text-slate-900 dark:text-white">{d.day}</div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">{d.focus}</div>
                  <div className="text-[10px] font-bold text-indigo-600 dark:text-indigo-300 mt-1">
                    {d.isLessonDay ? d.minutes : effectiveDailyMinutes} dk • {d.isLessonDay ? d.questions : effectiveDailyQuestions} soru
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 45 DK DERS PLANI + OTOMATİK ÖDEV ÖNERİSİ */}
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                <Clock className="w-4 h-4 text-indigo-600" />
                <span>Otomatik 45 Dakikalık Ders Planı</span>
              </div>
              {lessonPlan45.map((p, i) => (
                <div key={i} className="rounded-xl bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-xs">
                  <strong className="text-indigo-600 dark:text-indigo-300">{p.minutes} dk • {p.phase}:</strong>{' '}
                  <span className="text-slate-700 dark:text-slate-200">{p.activity}</span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                  <ClipboardCheck className="w-4 h-4 text-emerald-600" />
                  <span>Otomatik Ödev Önerisi (Öğretmen Onaylı)</span>
                </div>
                <div className="rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-3 text-xs space-y-1">
                  <div><strong>Konu:</strong> {hwSuggestion.topic} {hwSuggestion.outcomeCode ? `(${hwSuggestion.outcomeCode})` : ''}</div>
                  <div><strong>Soru & Zorluk:</strong> {hwSuggestion.questionCount} soru • {hwSuggestion.difficulty}</div>
                  <div><strong>Teslim Tarihi:</strong> {hwSuggestion.dueDate} • <strong>Hedef Başarı:</strong> %{hwSuggestion.targetRate}</div>
                </div>
              </div>
              {adminAuthenticated && selectedStudent && (
                <button
                  type="button"
                  disabled={actionBusy === 'hw'}
                  onClick={handleTransferHomework}
                  className="w-full min-h-[42px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold"
                >
                  {actionBusy === 'hw' ? 'Aktarılıyor...' : 'Onayla ve Ödev Sistemine Aktar'}
                </button>
              )}
            </div>
          </div>

          {/* GEMINI YAPAY ZEKÂ RAPORU (GERÇEK VERİDEN GÖRSEL OLARAK AYRI) */}
          <div className="rounded-2xl border border-purple-300 dark:border-purple-800 bg-purple-50/40 dark:bg-purple-950/20 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-purple-600 text-white px-2.5 py-0.5 text-[10px] font-black">
                  YAPAY ZEKÂ YORUMU (GEMINI)
                </span>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  Öğretmen, Öğrenci ve Veli Raporu
                </span>
              </div>
              {adminAuthenticated && (
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={handleGenerateGeminiReport}
                  className="min-h-[40px] px-4 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                >
                  {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>{aiReport ? 'Raporu Yenile' : 'Gemini Raporu Üret'}</span>
                </button>
              )}
            </div>

            {aiError && <div className="text-xs font-bold text-rose-600 dark:text-rose-400">{aiError}</div>}

            {aiReport && (
              <div className="space-y-2.5 text-xs">
                <div className="rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-900 p-3">
                  <div className="font-extrabold text-purple-800 dark:text-purple-300 mb-1">Öğretmen Değerlendirmesi:</div>
                  <p className="text-slate-700 dark:text-slate-200">{aiReport.generalEvaluation}</p>
                </div>
                <textarea
                  rows={3}
                  value={editableParentReport}
                  onChange={(e) => setEditableParentReport(e.target.value)}
                  placeholder="Veliye gönderilecek düzenlenebilir gelişim raporu..."
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900 p-3 text-xs"
                />
              </div>
            )}
          </div>

          {/* SONUÇ AKSİYON BUTONLARI */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={handleSaveWizardAnalysis}
              className="min-h-[42px] px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Analizi Kaydet</span>
            </button>
            <button
              type="button"
              onClick={handlePrintWizard}
              className="min-h-[42px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>PDF / Yazdır</span>
            </button>
            {adminAuthenticated && selectedStudent && (
              <>
                <button
                  type="button"
                  disabled={actionBusy === 'plan'}
                  onClick={handleSaveStudyPlanToStudent}
                  className="min-h-[42px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                >
                  <FileText className="w-4 h-4" />
                  <span>Çalışma Planını Profile Kaydet</span>
                </button>
                <button
                  type="button"
                  disabled={actionBusy === 'parent'}
                  onClick={handlePublishParentReport}
                  className="min-h-[42px] px-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>Veli Panelinde Yayınla</span>
                </button>
              </>
            )}
            {settings?.whatsappNumber && buildWhatsAppUrl && (
              <a
                href={buildWhatsAppUrl(
                  selectedStudent?.parentPhone || settings.whatsappNumber,
                  `Merhaba, ${syntheticStudent.name} (${syntheticStudent.grade}) için hazırlanan kişisel matematik yol haritası:\n• Öncelikli Konular: ${studyPlan.priorityTopics.join(', ')}\n• Günlük Plan: ${effectiveDailyMinutes} dk / ${effectiveDailyQuestions} soru\n• Yeniden Ölçme: ${studyPlan.retestDate}`
                )}
                target="_blank"
                rel="noreferrer"
                className="min-h-[42px] px-3.5 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp&apos;tan Paylaş</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* Alt İleri / Geri Çubuğu */}
      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 text-xs font-extrabold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Geri</span>
        </button>
        {step < 4 && (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(4, s + 1))}
            className="min-h-[44px] px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold inline-flex items-center gap-1"
          >
            <span>{step === 3 ? 'Analizi ve Yol Haritasını Oluştur' : 'Devam Et'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  MessageCircle,
  Printer,
  RefreshCw,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  CHECKUP_GRADES,
  DURATION_OPTIONS,
  ERROR_DNA_OPTIONS,
  GOALS_BY_GROUP,
  STUDENT_PROFILES,
  STUDY_CAPACITIES,
  TEMPO_OPTIONS,
  TOPICS_BY_GRADE,
  buildMathCheckupReport,
  getGradeMeta,
  getLevelScaleMeta,
} from '../../lib/mathCheckupEngine';

const STEP_TITLES = [
  '1. Profil & Hedef',
  '2. Mevcut Durum',
  '3. Konular & Hata DNA',
  '4. Check-Up Raporu',
];

function openPrintableCheckup(report) {
  if (typeof window === 'undefined' || !report) return;
  const w = window.open('', '_blank', 'width=860,height=740');
  if (!w) return;
  w.document.write(`<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8" />
<title>Halil Hoca Matematik Check-Up Raporu</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #0f172a; padding: 28px; line-height: 1.55; }
  h1 { font-size: 21px; margin: 0 0 4px; color: #1e1b4b; }
  h2 { font-size: 14px; margin: 18px 0 8px; color: #312e81; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
  .meta { font-size: 12px; color: #475569; margin-bottom: 14px; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 12px 0; }
  .card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px; }
  .k { font-size: 11px; color: #64748b; }
  .v { font-size: 17px; font-weight: 800; }
  ul { margin: 6px 0; padding-left: 18px; font-size: 12.5px; }
  @media print { body { padding: 12px; } }
</style>
</head>
<body>
  <h1>Halil Hoca Matematik — Kişisel Check-Up & Yol Haritası</h1>
  <div class="meta">${report.studentName ? `Öğrenci: ${report.studentName} • ` : ''}Sınıf: ${report.grade.label} • Hedef: ${report.goal.title}</div>
  <p><strong>Teşhis (${report.diagnosisBadge}):</strong> ${report.diagnosisText}</p>
  <div class="grid">
    <div class="card"><div class="k">Mevcut → Hedef</div><div class="v">${report.scoreSummary}</div></div>
    <div class="card"><div class="k">Özel Ders Planı</div><div class="v">Haftada ${report.weeklyHours} Saat × ${report.totalWeeks} Hafta</div></div>
    <div class="card"><div class="k">Toplam Ders & Hedef Tarih</div><div class="v">${report.totalHours} Saat (${report.estimatedFinishDate})</div></div>
  </div>
  <h2>3 Fazlı Yol Haritası</h2>
  <ul>${report.phases.map((p) => `<li><strong>Faz ${p.num} (${p.weekRange} — ${p.title}):</strong> ${p.summary}</li>`).join('')}</ul>
  <h2>Örnek Haftalık Çalışma Ritmi (${report.dailyMinutes} dk / ${report.dailyQuestions} soru)</h2>
  <ul>${report.weeklyRhythm.map((d) => `<li><strong>${d.day}:</strong> ${d.focus} (${d.minutes} dk • ${d.questions} soru)</li>`).join('')}</ul>
  <p style="font-size:11px;color:#64748b;margin-top:20px;">Bu analiz ön yol haritandır. Kesin ders planını 15 dakikalık ücretsiz ön görüşme / tanışma dersinde birlikte netleştirelim. — Halil Hoca Matematik</p>
  <script>window.onload=function(){window.print();}</script>
</body>
</html>`);
  w.document.close();
}

export default function PublicMathCheckup({ buildWhatsAppUrl, whatsappNumber = '905538611684' }) {
  const [step, setStep] = useState(0);
  const [studentName, setStudentName] = useState('');
  const [gradeId, setGradeId] = useState('8');
  const [goalId, setGoalId] = useState('lgs_net');
  const [durationId, setDurationId] = useState('3m');

  const [currentScore, setCurrentScore] = useState(11);
  const [targetScore, setTargetScore] = useState(17);
  const [unknownScore, setUnknownScore] = useState(false);
  const [profileId, setProfileId] = useState('newgen');
  const [capacityId, setCapacityId] = useState('balanced');

  const [selectedTopics, setSelectedTopics] = useState([]);
  const [customTopic, setCustomTopic] = useState('');
  const [errorDnaIds, setErrorDnaIds] = useState(['newgen_block']);

  // Adım 4 canlı etkileşimli kontroller
  const [tempoWeeklyHours, setTempoWeeklyHours] = useState(2);
  const [customDailyMinutes, setCustomDailyMinutes] = useState(null);
  const [customDailyQuestions, setCustomDailyQuestions] = useState(null);

  const gradeMeta = useMemo(() => getGradeMeta(gradeId), [gradeId]);
  const scaleMeta = useMemo(() => getLevelScaleMeta(gradeId), [gradeId]);
  const availableGoals = GOALS_BY_GROUP[gradeMeta.group] || GOALS_BY_GROUP.ortaokul;
  const gradeTopics = TOPICS_BY_GRADE[gradeId] || TOPICS_BY_GRADE['8'];

  const handleGradeSelect = (nextGradeId) => {
    setGradeId(nextGradeId);
    const nextMeta = getGradeMeta(nextGradeId);
    const nextGoals = GOALS_BY_GROUP[nextMeta.group] || GOALS_BY_GROUP.ortaokul;
    setGoalId(nextGoals[0].id);
    const nextScale = getLevelScaleMeta(nextGradeId);
    setCurrentScore(nextScale.defaultCurrent);
    setTargetScore(nextScale.defaultTarget);
    setUnknownScore(false);
    setSelectedTopics([]);
  };

  const toggleTopic = (t) => {
    setSelectedTopics((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : prev.length < 6 ? [...prev, t] : prev
    );
  };

  const toggleDna = (id) => {
    setErrorDnaIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const handleReset = () => {
    setStep(0);
    setStudentName('');
    handleGradeSelect('8');
    setDurationId('3m');
    setProfileId('newgen');
    setCapacityId('balanced');
    setErrorDnaIds(['newgen_block']);
    setTempoWeeklyHours(2);
    setCustomDailyMinutes(null);
    setCustomDailyQuestions(null);
  };

  const report = useMemo(
    () =>
      buildMathCheckupReport({
        studentName,
        gradeId,
        goalId,
        durationId,
        currentScore,
        targetScore,
        unknownScore,
        profileId,
        capacityId,
        selectedTopics,
        errorDnaIds,
        tempoWeeklyHours,
        customDailyMinutes,
        customDailyQuestions,
      }),
    [
      studentName,
      gradeId,
      goalId,
      durationId,
      currentScore,
      targetScore,
      unknownScore,
      profileId,
      capacityId,
      selectedTopics,
      errorDnaIds,
      tempoWeeklyHours,
      customDailyMinutes,
      customDailyQuestions,
    ]
  );

  const waHref = buildWhatsAppUrl
    ? buildWhatsAppUrl(whatsappNumber || '905538611684', report.whatsappMessage)
    : `https://wa.me/905538611684?text=${encodeURIComponent(report.whatsappMessage)}`;

  const progressPct = report.unknownScore
    ? 50
    : Math.min(100, Math.max(8, Math.round((report.currentScore / Math.max(1, report.scale.max)) * 100)));
  const targetPct = Math.min(100, Math.max(progressPct + 5, Math.round((report.targetScore / Math.max(1, report.scale.max)) * 100)));

  return (
    <section id="sihirbaz" className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        {/* Üst Hero Başlık */}
        <div className="bg-gradient-to-br from-[#0B1120] via-indigo-950 to-slate-900 text-white p-5 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 px-3 py-1 text-[11px] font-extrabold mb-2">
                <Compass className="w-3.5 h-3.5" />
                3–12. Sınıflar • 4 Adımda Kişisel Plan
              </span>
              <h2 className="text-xl sm:text-3xl font-black tracking-tight">
                Halil Hoca Matematik Check-Up &amp; Ders Saati Hesaplayıcı
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
                Sınıfını, hedefini ve zorlandığın konuları seç; sana özel 3 fazlı matematik yol haritanı ve haftalık ders planını 1 dakikada çıkar.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[38px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5 shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Baştan Başla</span>
            </button>
          </div>

          {/* 4 Adım İlerleme Çubuğu */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {STEP_TITLES.map((lbl, idx) => (
              <button
                key={lbl}
                type="button"
                onClick={() => setStep(idx)}
                className={`min-h-[40px] rounded-xl px-3 py-2 text-xs font-extrabold text-center transition ${
                  step === idx
                    ? 'bg-emerald-400 text-slate-950 shadow'
                    : idx < step
                      ? 'bg-indigo-500/35 text-white border border-indigo-400/40'
                      : 'bg-white/10 text-slate-300 hover:bg-white/15'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* ADIM İÇERİKLERİ */}
        <div className="p-5 sm:p-7 space-y-6">
          {/* ==================== ADIM 1: PROFİL & HEDEF ==================== */}
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <label htmlFor="checkup-student-name" className="block text-xs font-extrabold text-slate-700 dark:text-slate-200 mb-1.5">
                  Öğrenci Adı (İsteğe bağlı)
                </label>
                <input
                  id="checkup-student-name"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Örn: Zeynep veya Mert"
                  className="w-full sm:max-w-sm min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200 mb-2">
                  Sınıf Seviyesi (3–12. Sınıflar)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {CHECKUP_GRADES.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => handleGradeSelect(g.id)}
                      className={`min-h-[50px] rounded-2xl border p-2.5 text-left transition active:scale-[0.98] ${
                        gradeId === g.id
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200 shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="text-[10px] font-bold uppercase tracking-wide opacity-70">{g.band}</div>
                      <div className="text-xs sm:text-sm font-black">{g.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200 mb-2">
                  {gradeMeta.label} İçin Ana Hedefin Nedir?
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {availableGoals.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGoalId(g.id)}
                      className={`rounded-2xl border p-3.5 text-left transition active:scale-[0.98] ${
                        goalId === g.id
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-900 dark:text-white'
                          : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="text-sm font-extrabold">{g.title}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{g.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200 mb-2">
                  Hedef Süre
                </div>
                <div className="grid sm:grid-cols-3 gap-2.5">
                  {DURATION_OPTIONS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDurationId(d.id)}
                      className={`rounded-2xl border p-3 text-left transition ${
                        durationId === d.id
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200'
                          : 'border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="text-sm font-black">{d.label}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{d.sub}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== ADIM 2: MEVCUT DURUM ==================== */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {scaleMeta.label} &amp; Hedef
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={unknownScore}
                      onChange={(e) => setUnknownScore(e.target.checked)}
                      className="rounded accent-indigo-600"
                    />
                    <span>Henüz yazılı/deneme olmadı veya bilmiyorum</span>
                  </label>
                </div>

                {!unknownScore && (
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                        <span>{scaleMeta.label}</span>
                        <span className="font-black text-indigo-600 dark:text-indigo-300">
                          {currentScore} {scaleMeta.unit}
                        </span>
                      </label>
                      <input
                        type="range"
                        min={scaleMeta.min}
                        max={scaleMeta.max}
                        value={currentScore}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setCurrentScore(v);
                          if (targetScore <= v) setTargetScore(Math.min(scaleMeta.max, v + 2));
                        }}
                        className="w-full accent-indigo-600"
                      />
                    </div>
                    <div>
                      <label className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                        <span>{scaleMeta.targetLabel}</span>
                        <span className="font-black text-emerald-600 dark:text-emerald-300">
                          {targetScore}+ {scaleMeta.unit}
                        </span>
                      </label>
                      <input
                        type="range"
                        min={scaleMeta.min}
                        max={scaleMeta.max}
                        value={targetScore}
                        onChange={(e) => setTargetScore(Number(e.target.value))}
                        className="w-full accent-emerald-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200 mb-2">
                  Öğrencimizi En İyi Hangisi Tanımlar?
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {STUDENT_PROFILES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setProfileId(p.id)}
                      className={`rounded-2xl border p-3.5 text-left transition active:scale-[0.98] ${
                        profileId === p.id
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-900 dark:text-white'
                          : 'border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="text-sm font-extrabold">{p.title}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{p.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200 mb-2">
                  Haftalık Bireysel Çalışma Kapasitesi
                </div>
                <div className="grid sm:grid-cols-3 gap-2.5">
                  {STUDY_CAPACITIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setCapacityId(c.id);
                        setCustomDailyMinutes(null);
                        setCustomDailyQuestions(null);
                      }}
                      className={`rounded-2xl border p-3 text-left transition ${
                        capacityId === c.id
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200'
                          : 'border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="text-sm font-black">{c.label}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{c.sub}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== ADIM 3: KONULAR & HATA DNA'SI ==================== */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="space-y-2.5">
                <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  {gradeMeta.label} — En Çok Zorlanılan Konuları Seç (1–5 konu önerilir)
                </div>
                <div className="flex flex-wrap gap-2">
                  {gradeTopics.map((t) => {
                    const active = selectedTopics.includes(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => toggleTopic(t)}
                        className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-extrabold border transition ${
                          active
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {t}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2 pt-1">
                  <input
                    value={customTopic}
                    onChange={(e) => setCustomTopic(e.target.value)}
                    placeholder="Listede olmayan başka bir konu yaz..."
                    className="flex-1 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!customTopic.trim()) return;
                      toggleTopic(customTopic.trim());
                      setCustomTopic('');
                    }}
                    className="min-h-[42px] px-4 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-extrabold"
                  >
                    Ekle
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  Hata DNA’sı — En Çok Nerede Puan Kaybediyor? (Birden fazla seçilebilir)
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {ERROR_DNA_OPTIONS.map((dna) => {
                    const active = errorDnaIds.includes(dna.id);
                    return (
                      <button
                        key={dna.id}
                        type="button"
                        onClick={() => toggleDna(dna.id)}
                        className={`rounded-2xl border p-3.5 text-left transition flex items-start gap-2.5 ${
                          active
                            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-900 dark:text-white'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            active ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-300'
                          }`}
                        />
                        <span className="text-xs sm:text-sm font-bold leading-snug">{dna.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ==================== ADIM 4: CHECK-UP RAPORU & CANLI TEMPO HESAPLAYICI ==================== */}
          {step === 3 && (
            <div className="space-y-5">
              {/* 1. Matematik Röntgeni & Hedef Köprüsü */}
              <div className="rounded-3xl bg-gradient-to-br from-indigo-50 via-white to-emerald-50 dark:from-indigo-950/50 dark:via-slate-900 dark:to-emerald-950/30 border border-indigo-200 dark:border-indigo-800 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 text-white px-3 py-1 text-[11px] font-black">
                    <Sparkles className="w-3.5 h-3.5" />
                    {report.diagnosisBadge}
                  </span>
                  <span className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
                    {report.studentName ? `${report.studentName} • ` : ''}
                    {report.grade.label} • {report.goal.title}
                  </span>
                </div>

                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
                  {report.diagnosisText}
                </p>

                {/* Mevcut -> Hedef İlerleme Çubuğu */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span className="text-indigo-700 dark:text-indigo-300">
                      Mevcut: {report.unknownScore ? 'İlk derste belirlenecek' : `${report.currentScore} ${report.scale.unit}`}
                    </span>
                    <span className="text-emerald-700 dark:text-emerald-300">
                      Hedef: {report.targetScore}+ {report.scale.unit}
                    </span>
                  </div>
                  <div className="relative h-3.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 bg-emerald-400/40 rounded-full"
                      style={{ width: `${targetPct}%` }}
                    />
                    <div
                      className="absolute inset-y-0 left-0 bg-indigo-600 rounded-full transition-all"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* 2. Canlı Özel Ders Saati & Tempo Hesaplayıcı */}
              <div className="rounded-3xl bg-slate-950 text-white border border-indigo-500/40 p-5 space-y-4 shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-300">
                      Canlı Özel Ders Saati &amp; Tempo Hesaplayıcı
                    </div>
                    <h3 className="text-base sm:text-lg font-black mt-0.5">
                      Temponu Seç, Süre ve Yol Haritası Anında Güncellensin
                    </h3>
                  </div>
                  <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-xs font-extrabold text-emerald-200">
                    Tahmini Hedef Tarihi: {report.estimatedFinishDate}
                  </span>
                </div>

                {/* 3 Canlı Tempo Sekmesi */}
                <div className="grid sm:grid-cols-3 gap-2">
                  {TEMPO_OPTIONS.map((t) => {
                    const active = tempoWeeklyHours === t.weeklyHours;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTempoWeeklyHours(t.weeklyHours)}
                        className={`rounded-2xl border p-3 text-left transition ${
                          active
                            ? 'bg-indigo-600 border-cyan-400 text-white shadow-lg shadow-indigo-600/30'
                            : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-black">
                            {t.icon} {t.label}
                          </span>
                          {t.recommended && (
                            <span className="rounded-full bg-emerald-400 text-slate-950 px-2 py-0.5 text-[9.5px] font-black">
                              Önerilen
                            </span>
                          )}
                        </div>
                        <div className="text-xs opacity-85 mt-0.5">{t.sub}</div>
                      </button>
                    );
                  })}
                </div>

                {/* 3 Canlı Sayı Kutusu */}
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-2xl bg-slate-900 border border-slate-800 p-3">
                    <div className="text-[11px] font-bold text-slate-400">Haftalık Ders</div>
                    <div className="text-xl sm:text-2xl font-black text-cyan-300">{report.weeklyHours} Saat</div>
                  </div>
                  <div className="rounded-2xl bg-slate-900 border border-slate-800 p-3">
                    <div className="text-[11px] font-bold text-slate-400">Toplam Süre</div>
                    <div className="text-xl sm:text-2xl font-black text-white">{report.totalWeeks} Hafta</div>
                  </div>
                  <div className="rounded-2xl bg-slate-900 border border-slate-800 p-3">
                    <div className="text-[11px] font-bold text-slate-400">Toplam Ders</div>
                    <div className="text-xl sm:text-2xl font-black text-emerald-300">{report.totalHours} Saat</div>
                  </div>
                </div>

                {/* "Neden Bu Kadar Saat?" Şeffaf Dağılım Çubuğu */}
                <div className="space-y-1.5">
                  <div className="text-xs font-extrabold text-slate-200">Neden Bu Kadar Saat? (Şeffaf Dağılım)</div>
                  <div className="h-3.5 rounded-full overflow-hidden flex bg-slate-800">
                    <div className="bg-cyan-400 h-full" style={{ width: `${report.phaseMix.foundation}%` }} />
                    <div className="bg-indigo-500 h-full" style={{ width: `${report.phaseMix.practice}%` }} />
                    <div className="bg-emerald-400 h-full" style={{ width: `${report.phaseMix.mock}%` }} />
                  </div>
                  <div className="flex flex-wrap gap-3 text-[11px] font-bold text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                      Temel &amp; Konu İnşası (%{report.phaseMix.foundation})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                      Yeni Nesil &amp; Hata DNA’sı (%{report.phaseMix.practice})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                      Deneme / Yazılı Provası (%{report.phaseMix.mock})
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. 3 Fazlı Görsel Yol Haritası */}
              <div className="space-y-2.5">
                <div className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-indigo-600" />
                  <span>3 Fazlı Kişisel Yol Haritan</span>
                </div>
                <div className="grid sm:grid-cols-3 gap-3">
                  {report.phases.map((p) => (
                    <div
                      key={p.num}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[11px] font-extrabold text-indigo-600 dark:text-indigo-300">
                        <span>FAZ {p.num} • {p.weekRange}</span>
                        <span>~{p.hours} Saat</span>
                      </div>
                      <div className="text-sm font-black text-slate-900 dark:text-white">{p.title}</div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{p.summary}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Örnek Haftalık Çalışma Ritmi (Düzenlenebilir) */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-indigo-600" />
                    <span>Örnek Haftalık Çalışma Ritmi</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <label className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200">
                      <span>Günlük Süre (dk):</span>
                      <input
                        type="number"
                        min={15}
                        max={120}
                        value={report.dailyMinutes}
                        onChange={(e) => setCustomDailyMinutes(Math.max(15, Number(e.target.value) || 30))}
                        className="w-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 font-black"
                      />
                    </label>
                    <label className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200">
                      <span>Günlük Soru:</span>
                      <input
                        type="number"
                        min={5}
                        max={80}
                        value={report.dailyQuestions}
                        onChange={(e) => setCustomDailyQuestions(Math.max(5, Number(e.target.value) || 15))}
                        className="w-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 font-black"
                      />
                    </label>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                  {report.weeklyRhythm.map((d) => (
                    <div
                      key={d.day}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-2.5 text-xs"
                    >
                      <div className="font-black text-slate-900 dark:text-white">{d.day}</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">{d.focus}</div>
                      <div className="text-[10px] font-extrabold text-indigo-600 dark:text-indigo-300 mt-1">
                        {d.minutes} dk • {d.questions} soru
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. Dönüşüm Alanı */}
              <div className="rounded-3xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-5 space-y-3">
                <p className="text-xs sm:text-sm font-semibold text-emerald-950 dark:text-emerald-200">
                  Bu analiz ön yol haritandır. Kesin ders planını <strong>15 dakikalık ücretsiz ön görüşme / tanışma dersinde</strong> birlikte netleştirelim.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[48px] px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black inline-flex items-center gap-2 shadow-md transition active:scale-[0.98]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp&apos;tan Halil Hoca&apos;ya Gönder</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => openPrintableCheckup(report)}
                    className="min-h-[48px] px-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-sm font-extrabold inline-flex items-center gap-2"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Raporu PDF / Yazdır</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Alt Geri / İleri Barı */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 text-xs font-extrabold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Geri</span>
            </button>
            {step < 3 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(3, s + 1))}
                className="min-h-[44px] px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-sm"
              >
                <span>{step === 2 ? 'Check-Up Raporumu Hazırla' : 'Devam Et'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

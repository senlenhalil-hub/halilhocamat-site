import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Edit3,
  FileCheck2,
  Filter,
  Loader2,
  MessageCircle,
  PieChart,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
  User,
  Users,
} from 'lucide-react';
import {
  ANALYSIS_CONFIG,
  DIFFICULTY_META,
  ERROR_REASONS,
  analyzeCohort,
  analyzeStudent,
  buildAnonymizedAiPayload,
  buildDeterministicAcademicReport,
  normalizeGradeLabel,
} from '../../lib/academicAnalysisEngine';
import { formatParentSalutation, getParentPhone } from '../../lib/whatsappTemplates';
import { getIstanbulTodayIso } from '../../lib/dateTr';
import AcademicAssessmentModal from './AcademicAssessmentModal';
import HomeAnalysisHub, { printHtmlReport } from '../home/HomeAnalysisHub';

const TAB_GROUPS = [
  {
    id: 'general',
    label: 'Genel & Uyarılar',
    icon: BarChart3,
    defaultTab: 'overview',
    children: [
      { id: 'overview', label: 'Genel Bakış', icon: BarChart3 },
      { id: 'alerts', label: 'Uyarılar', icon: ShieldAlert },
    ],
  },
  {
    id: 'student_topics',
    label: 'Öğrenci & Konular',
    icon: Users,
    defaultTab: 'students',
    children: [
      { id: 'students', label: 'Akademik Profil', icon: Users },
      { id: 'topics', label: 'Konu & Kazanımlar', icon: BookOpen },
    ],
  },
  {
    id: 'exams_errors',
    label: 'Sınav & Hatalar',
    icon: FileCheck2,
    defaultTab: 'exams',
    children: [
      { id: 'exams', label: 'Sınavlar & ZBP', icon: FileCheck2 },
      { id: 'errors', label: 'Hata Analizi', icon: PieChart },
    ],
  },
  {
    id: 'ai_quick',
    label: 'AI Rapor & Hızlı Analiz',
    icon: Sparkles,
    defaultTab: 'ai',
    children: [
      { id: 'ai', label: 'AI Gelişim Raporu', icon: Sparkles },
      { id: 'quick', label: 'Hızlı Analiz & Plan', icon: Target },
    ],
  },
];

function getGroupForSubTab(subTab) {
  return (
    TAB_GROUPS.find((g) => g.children.some((c) => c.id === subTab)) || TAB_GROUPS[0]
  );
}

const RANGE_PRESETS = [
  { id: '7d', label: 'Son 7 Gün' },
  { id: '30d', label: 'Son 30 Gün' },
  { id: '90d', label: 'Son 90 Gün' },
  { id: 'term', label: 'Bu Dönem' },
  { id: 'all', label: 'Tüm Zamanlar' },
  { id: 'custom', label: 'Özel Tarih' },
];

const AI_CACHE_KEY = 'hh_academic_ai_cache_v1';
const READ_ALERTS_KEY = 'hh_academic_read_alerts_v1';

function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore quota
  }
}

function tonePillClass(tone) {
  if (tone === 'emerald') return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300';
  if (tone === 'teal') return 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300';
  if (tone === 'sky') return 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300';
  if (tone === 'amber') return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300';
  if (tone === 'orange') return 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300';
  if (tone === 'rose') return 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300';
  return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
}

function severityBadge(sev) {
  if (sev === 'critical') return 'bg-rose-600 text-white';
  if (sev === 'high') return 'bg-amber-500 text-slate-950';
  if (sev === 'medium') return 'bg-indigo-600 text-white';
  return 'bg-slate-600 text-white';
}

function formatShortTrDate(raw) {
  if (!raw) return '';
  const d = new Date(String(raw).includes('T') ? raw : `${raw}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return String(raw).slice(0, 10);
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
}

function MiniLineChart({ assessments = [] }) {
  if (!assessments || assessments.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
        Sınav verisi bekleniyor. En az 1 ölçüm girildiğinde gelişim grafiği burada oluşur.
      </div>
    );
  }
  const w = Math.max(460, assessments.length * 86);
  const h = 196;
  const padX = 38;
  const padTop = 22;
  const padBottom = 42;
  const innerW = w - padX * 2;
  const innerH = h - padTop - padBottom;
  const pts = assessments.map((a, idx) => {
    const x =
      assessments.length === 1
        ? w / 2
        : padX + (idx / (assessments.length - 1)) * innerW;
    const y = padTop + innerH - (Math.max(0, Math.min(100, a.scorePct)) / 100) * innerH;
    const shortTitle = String(a.title || `Ölçüm ${idx + 1}`).slice(0, 13);
    const shortDate = formatShortTrDate(a.date);
    return { x, y, label: a.title, shortTitle, shortDate, pct: a.scorePct, date: a.date };
  });

  const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-52 min-w-[320px]">
        {[0, 25, 50, 75, 100].map((v) => {
          const y = padTop + innerH - (v / 100) * innerH;
          return (
            <g key={v}>
              <line x1={padX} y1={y} x2={w - padX} y2={y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
              <text x={padX - 6} y={y + 3} textAnchor="end" fontSize="9" className="fill-slate-400 font-bold">
                %{v}
              </text>
            </g>
          );
        })}
        <line x1={padX} y1={padTop + innerH} x2={w - padX} y2={padTop + innerH} stroke="currentColor" className="text-slate-300 dark:text-slate-700" />
        {pts.length > 1 && (
          <path d={pathD} fill="none" stroke="#6366f1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {pts.map((p, idx) => (
          <g key={idx}>
            <title>{`${p.label}${p.date ? ` (${p.date})` : ''}: %${p.pct}`}</title>
            <circle cx={p.x} cy={p.y} r="5.5" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" className="cursor-pointer" />
            <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="10" className="fill-slate-800 dark:fill-slate-100 font-extrabold">
              %{p.pct}
            </text>
            <text x={p.x} y={padTop + innerH + 15} textAnchor="middle" fontSize="9" className="fill-slate-600 dark:fill-slate-300 font-bold">
              {p.shortTitle}
            </text>
            {p.shortDate && (
              <text x={p.x} y={padTop + innerH + 27} textAnchor="middle" fontSize="8.5" className="fill-slate-400 font-semibold">
                {p.shortDate}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

function ErrorDonut({ distribution = [] }) {
  const total = distribution.reduce((a, d) => a + d.teacherCount, 0);
  if (total === 0) {
    return (
      <div className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
        Henüz yanlış nedeni kaydı bulunmuyor.
      </div>
    );
  }
  const colors = ['#6366f1', '#f43f5e', '#f59e0b', '#10b981', '#0ea5e9', '#a855f7', '#ec4899', '#64748b', '#94a3b8'];
  const radius = 50;
  const circ = 2 * Math.PI * radius;
  let acc = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <svg viewBox="0 0 140 140" className="w-36 h-36 shrink-0">
        {distribution.map((item, idx) => {
          const frac = item.teacherCount / total;
          const dash = frac * circ;
          const offset = -acc * circ;
          acc += frac;
          return (
            <circle
              key={item.id}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={colors[idx % colors.length]}
              strokeWidth="18"
              strokeDasharray={`${dash} ${circ}`}
              strokeDashoffset={offset}
              transform="rotate(-90 70 70)"
            />
          );
        })}
        <text x="70" y="67" textAnchor="middle" fontSize="16" className="fill-slate-900 dark:fill-white font-black">
          {total}
        </text>
        <text x="70" y="81" textAnchor="middle" fontSize="9" className="fill-slate-500 font-bold">
          Yanlış Kaydı
        </text>
      </svg>
      <div className="flex-1 w-full space-y-1.5">
        {distribution.map((item, idx) => (
          <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: colors[idx % colors.length] }}
              />
              <span className="truncate font-semibold text-slate-700 dark:text-slate-200">{item.label}</span>
            </div>
            <span className="font-extrabold text-slate-900 dark:text-white shrink-0">
              {item.teacherCount} (%{item.teacherPct})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AcademicAnalysisCenter({
  students = [],
  adminSession,
  onUpdateStudent,
  onNotify,
  buildWhatsAppUrl,
  settings,
}) {
  const [subTab, setSubTab] = useState('overview');
  const [rangePreset, setRangePreset] = useState('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedCode, setSelectedCode] = useState(() => students[0]?.code || '');

  // Modallar & Alt durumlar
  const [assessmentModalOpen, setAssessmentModalOpen] = useState(false);
  const [editingAssessment, setEditingAssessment] = useState(null);
  const [expandedTopic, setExpandedTopic] = useState(null);
  const [expandedPriority, setExpandedPriority] = useState(null);
  const [mappingDrafts, setMappingDrafts] = useState({});
  const [weightDrafts, setWeightDrafts] = useState({});

  // Hata ekleme mini formu
  const [errTopic, setErrTopic] = useState('');
  const [errOutcome, setErrOutcome] = useState('');
  const [errDifficulty, setErrDifficulty] = useState('medium');
  const [errTeacherReason, setErrTeacherReason] = useState('calculation_error');
  const [errStudentReason, setErrStudentReason] = useState('unknown');
  const [errNote, setErrNote] = useState('');

  // Uyarı okundu durumu
  const [readAlertIds, setReadAlertIds] = useState(() => readJsonStorage(READ_ALERTS_KEY, []));

  // Yapay Zekâ önbelleği ve düzenleme
  const [aiCache, setAiCache] = useState(() => readJsonStorage(AI_CACHE_KEY, {}));
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [reportPeriod, setReportPeriod] = useState('monthly');
  const [editedParentText, setEditedParentText] = useState('');
  const [approvingReport, setApprovingReport] = useState(false);

  const rangeFilter = useMemo(
    () => ({ preset: rangePreset, startDate: customStart, endDate: customEnd }),
    [rangePreset, customStart, customEnd]
  );

  const activeStudents = useMemo(() => (students || []).filter((s) => !s.archived), [students]);

  const grades = useMemo(() => {
    const unique = Array.from(
      new Set(activeStudents.map((s) => normalizeGradeLabel(s.grade)).filter(Boolean))
    );
    return unique.sort((a, b) => {
      const na = parseInt(a, 10) || 99;
      const nb = parseInt(b, 10) || 99;
      return na - nb;
    });
  }, [activeStudents]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    return activeStudents.filter((s) => {
      if (gradeFilter !== 'all' && normalizeGradeLabel(s.grade) !== gradeFilter) return false;
      if (q) {
        const hay = `${s.name} ${s.code} ${s.grade}`.toLocaleLowerCase('tr-TR');
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeStudents, gradeFilter, search]);

  useEffect(() => {
    if (!selectedCode && filteredStudents[0]?.code) {
      setSelectedCode(filteredStudents[0].code);
    } else if (selectedCode && !activeStudents.some((s) => s.code === selectedCode) && activeStudents[0]?.code) {
      setSelectedCode(activeStudents[0].code);
    }
  }, [selectedCode, filteredStudents, activeStudents]);

  const cohort = useMemo(
    () => analyzeCohort(filteredStudents, { rangeFilter }),
    [filteredStudents, rangeFilter]
  );

  const selectedStudent = useMemo(
    () => activeStudents.find((s) => s.code === selectedCode) || filteredStudents[0] || null,
    [activeStudents, selectedCode, filteredStudents]
  );

  const selectedProfile = useMemo(
    () => (selectedStudent ? analyzeStudent(selectedStudent, { rangeFilter }) : null),
    [selectedStudent, rangeFilter]
  );

  // Seçili öğrenci değiştiğinde önbellekli AI raporun veli metnini editöre yükle
  const cachedAi = selectedProfile ? aiCache[selectedProfile.studentCode] || null : null;
  const isAiStale = Boolean(
    cachedAi && selectedProfile && cachedAi.dataFingerprint !== selectedProfile.dataFingerprint
  );

  useEffect(() => {
    setAiError('');
    if (cachedAi?.report?.parentReport) {
      setEditedParentText(cachedAi.editedParentText ?? cachedAi.report.parentReport);
    } else {
      setEditedParentText('');
    }
  }, [selectedProfile?.studentCode, cachedAi?.generatedAt]);

  /* ---------------- İŞLEM FONKSİYONLARI ---------------- */
  const handleSaveAssessment = async (targetCode, assessmentPayload, isEdit) => {
    await onUpdateStudent(targetCode, (s) => {
      const prev = Array.isArray(s.assessments) ? s.assessments : [];
      const next = isEdit
        ? prev.map((a) => (a.id === assessmentPayload.id ? assessmentPayload : a))
        : [assessmentPayload, ...prev];
      return { ...s, assessments: next };
    });
    onNotify?.(isEdit ? 'Sınav kaydı güncellendi ve analiz yeniden hesaplandı.' : 'Sınav kaydı eklendi ve analiz güncellendi.');
  };

  const handleDeleteAssessment = async (targetCode, assessmentId) => {
    await onUpdateStudent(targetCode, (s) => ({
      ...s,
      assessments: (s.assessments || []).filter((a) => a.id !== assessmentId),
    }));
    onNotify?.('Sınav kaydı silindi ve analiz yeniden hesaplandı.');
  };

  const handleSaveOutcomeMapping = async (record) => {
    const draftCode = (mappingDrafts[record.id] || '').trim();
    if (!draftCode || !selectedStudent) return;
    await onUpdateStudent(selectedStudent.code, (s) => ({
      ...s,
      assessments: (s.assessments || []).map((a) =>
        a.id === record.assessmentId ? { ...a, outcomeCode: draftCode } : a
      ),
    }));
    setMappingDrafts((p) => ({ ...p, [record.id]: '' }));
    onNotify?.(`Kazanım (${draftCode}) eşleştirildi.`);
  };

  const handleSaveTopicWeights = async (topicName) => {
    if (!selectedStudent) return;
    const w = weightDrafts[topicName];
    if (!w) return;
    await onUpdateStudent(selectedStudent.code, (s) => ({
      ...s,
      topicWeights: {
        ...(s.topicWeights || {}),
        [topicName]: {
          foundation: Math.max(0, Math.min(100, Number(w.foundation ?? 70))),
          exam: Math.max(0, Math.min(100, Number(w.exam ?? 70))),
        },
      },
    }));
    onNotify?.(`"${topicName}" konu ağırlıkları güncellendi.`);
  };

  const handleAddErrorRecord = async (e) => {
    e.preventDefault();
    if (!selectedStudent || !errTopic.trim()) return;
    const rec = {
      id: `err-${Date.now()}`,
      date: getIstanbulTodayIso(),
      topic: errTopic.trim(),
      outcomeCode: errOutcome.trim(),
      difficulty: errDifficulty,
      teacherReason: errTeacherReason,
      studentReason: errStudentReason,
      note: errNote.trim(),
    };
    await onUpdateStudent(selectedStudent.code, (s) => ({
      ...s,
      errorRecords: [rec, ...(s.errorRecords || [])],
    }));
    setErrTopic('');
    setErrOutcome('');
    setErrNote('');
    onNotify?.('Yanlış nedeni kaydı eklendi.');
  };

  const handleMarkAlertRead = (alertId) => {
    setReadAlertIds((prev) => {
      if (prev.includes(alertId)) return prev;
      const next = [...prev, alertId];
      writeJsonStorage(READ_ALERTS_KEY, next);
      return next;
    });
  };

  const handleGenerateAiReport = async () => {
    if (!selectedProfile) return;
    setAiLoading(true);
    setAiError('');
    try {
      const anonymized = buildAnonymizedAiPayload(selectedProfile);
      const res = await fetch('/api/academic-ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(adminSession?.token ? { Authorization: `Bearer ${adminSession.token}` } : {}),
        },
        body: JSON.stringify({
          summary: anonymized,
          reportPeriod,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok || !data.report) {
        throw new Error(data.error || 'Gemini yanıt vermedi');
      }
      const nextEntry = {
        report: data.report,
        source: 'gemini',
        model: data.model || 'gemini-2.5-flash',
        generatedAt: data.generatedAt || new Date().toISOString(),
        dataFingerprint: selectedProfile.dataFingerprint,
        reportPeriod,
        editedParentText: data.report?.parentReport || '',
      };
      const nextCache = { ...aiCache, [selectedProfile.studentCode]: nextEntry };
      setAiCache(nextCache);
      writeJsonStorage(AI_CACHE_KEY, nextCache);
      setEditedParentText(nextEntry.editedParentText);
      onNotify?.('Gemini yapay zekâ akademik raporu oluşturuldu ve önbelleğe alındı.');
    } catch {
      // Gemini kota/bağlantı hatasında deterministik motor ile eksiksiz rapor üret
      const fallbackReport = buildDeterministicAcademicReport(selectedProfile, reportPeriod);
      const nextEntry = {
        report: fallbackReport,
        source: 'deterministic',
        generatedAt: new Date().toISOString(),
        dataFingerprint: selectedProfile.dataFingerprint,
        reportPeriod,
        editedParentText: fallbackReport.parentReport || '',
      };
      const nextCache = { ...aiCache, [selectedProfile.studentCode]: nextEntry };
      setAiCache(nextCache);
      writeJsonStorage(AI_CACHE_KEY, nextCache);
      setEditedParentText(nextEntry.editedParentText);
      setAiError('');
      onNotify?.('Deterministik analiz motoruyla rapor hazırlandı (Gemini geçici olarak yanıt vermedi).');
    } finally {
      setAiLoading(false);
    }
  };

  const openParentWhatsApp = (messageText) => {
    if (!selectedStudent) return;
    const phone = getParentPhone(selectedStudent);
    const url = phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(messageText)}`
      : buildWhatsAppUrl
        ? buildWhatsAppUrl(messageText)
        : `https://wa.me/${settings?.whatsappNumber || '905538611684'}?text=${encodeURIComponent(messageText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handlePrintStudentProfile = () => {
    if (!selectedProfile) return;
    const p = selectedProfile;
    const compsHtml = p.hbeComponents
      .map((c) => `<div class="card"><div class="k">${c.label} (%${Math.round(c.baseWeight * 100)})</div><div class="v">${c.value !== null ? c.value : '—'}</div></div>`)
      .join('');
    const topicsHtml = p.topicAnalyses
      .slice(0, 6)
      .map((t, i) => `<li><strong>${i + 1}. ${t.topic}</strong> — Başarı: %${t.successRate} (${t.total} soru) • Öncelik: ${t.priority.score !== null ? `${t.priority.score}/100` : '—'}</li>`)
      .join('');
    printHtmlReport(
      `${p.studentName} — Akademik Profil Raporu`,
      `<h1>${p.studentName} (${normalizeGradeLabel(p.grade) || p.grade}) — Akademik Profil</h1>
       <div class="meta">Tarih: ${new Date().toLocaleDateString('tr-TR')} • Analiz Güven Düzeyi: ${p.overallConfidence.label}</div>
       <div class="grid">
         <div class="card"><div class="k">Akademik Başarı Endeksi (HBE)</div><div class="v">${p.hbe !== null ? `${p.hbe}/100` : 'Veri Yok'}</div></div>
         <div class="card"><div class="k">Düzey</div><div class="v">${p.successLevel.teacherLabel}</div></div>
         <div class="card"><div class="k">Gelişim Eğilimi</div><div class="v">${p.growth.deltaPoints !== null ? `${p.growth.deltaPoints >= 0 ? '+' : ''}${p.growth.deltaPoints} puan` : 'Bekleniyor'}</div></div>
       </div>
       <h2>HBE Bileşenleri</h2>
       <div class="grid">${compsHtml}</div>
       <h2>Öncelikli Çalışma Konuları</h2>
       <ul>${topicsHtml || '<li>Henüz konu verisi girilmedi.</li>'}</ul>`
    );
  };

  const handleSendProfileWhatsApp = () => {
    if (!selectedStudent || !selectedProfile) return;
    const p = selectedProfile;
    const greeting = formatParentSalutation(selectedStudent);
    const strongTxt = p.strongTopics.slice(0, 2).map((t) => `${t.topic} (%${t.successRate})`).join(', ') || 'Ölçüm birikiyor';
    const weakTxt = p.weakTopics.slice(0, 2).map((t) => `${t.topic} (%${t.successRate})`).join(', ') || 'Acil eksik tespit edilmedi';
    const msg = [
      `${greeting},`,
      `${p.studentName} için güncel matematik gelişim özeti:`,
      `• Genel Durum: ${p.successLevel.parentLabel}${p.hbe !== null ? ` (HBE: ${p.hbe}/100)` : ''}`,
      p.homework.completionRate !== null ? `• Ödev Tamamlama: %${p.homework.completionRate}` : null,
      `• Güçlü Konular: ${strongTxt}`,
      `• Desteklenecek Alanlar: ${weakTxt}`,
      '',
      'Saygılarımla, Halil Hoca Matematik',
    ].filter(Boolean).join('\n');
    openParentWhatsApp(msg);
  };

  const handlePrintAiReport = () => {
    if (!selectedProfile || !cachedAi?.report) return;
    const r = cachedAi.report;
    const planHtml = (r.lessonPlan45Min || [])
      .map((s) => `<li><strong>${s.minutes} dk • ${s.phase}:</strong> ${s.activity}</li>`)
      .join('');
    printHtmlReport(
      `${selectedProfile.studentName} — Akademik Rapor`,
      `<h1>${selectedProfile.studentName} (${normalizeGradeLabel(selectedProfile.grade) || selectedProfile.grade}) — ${reportPeriod === 'weekly' ? 'Haftalık' : 'Aylık'} Akademik Rapor</h1>
       <div class="meta">Tarih: ${new Date(cachedAi.generatedAt).toLocaleString('tr-TR')} • Kaynak: ${cachedAi.source === 'deterministic' ? 'Deterministik Analiz Motoru' : 'Gemini AI'}</div>
       <h2>Genel Değerlendirme</h2>
       <p>${r.generalEvaluation}</p>
       <h2>45 Dakikalık Ders Planı</h2>
       <ul>${planHtml}</ul>
       <h2>Veli Bilgilendirme Özeti</h2>
       <p>${editedParentText || r.parentReport || ''}</p>
       <h2>Ödev Önerisi</h2>
       <p>${r.homeworkSuggestion || ''}</p>`
    );
  };

  const handleSendAiWhatsApp = () => {
    if (!selectedStudent || !cachedAi?.report) return;
    const greeting = formatParentSalutation(selectedStudent);
    const body = (editedParentText || cachedAi.report.parentReport || '').trim();
    const msg = `${greeting},\n\n${selectedStudent.name} için ${reportPeriod === 'weekly' ? 'haftalık' : 'aylık'} matematik gelişim raporu:\n\n${body}\n\nSaygılarımla, Halil Hoca Matematik`;
    openParentWhatsApp(msg);
  };

  const handleApproveReportForParent = async () => {
    if (!selectedStudent || !selectedProfile) return;
    const finalText = editedParentText.trim();
    if (!finalText) {
      onNotify?.('Veliye yayınlamadan önce rapor metnini oluşturun veya yazın.', 'error');
      return;
    }
    setApprovingReport(true);
    try {
      const approved = {
        id: `rep-${Date.now()}`,
        period: reportPeriod,
        approvedAt: new Date().toISOString(),
        summary: finalText,
        strengths: selectedProfile.strongTopics.slice(0, 4).map((t) => t.topic),
        supportAreas: selectedProfile.weakTopics.slice(0, 4).map((t) => t.topic),
        successMessage: selectedProfile.successLevel.parentLabel,
        homeworkRate: selectedProfile.homework.completionRate,
        deltaPoints: selectedProfile.growth.deltaPoints,
      };
      await onUpdateStudent(selectedStudent.code, (s) => ({
        ...s,
        approvedParentReports: [approved, ...(s.approvedParentReports || [])].slice(0, 12),
      }));
      onNotify?.('Gelişim raporu onaylandı ve Veli Panelinde yayınlandı!');
    } catch (err) {
      onNotify?.(err?.message || 'Rapor onaylanamadı.', 'error');
    } finally {
      setApprovingReport(false);
    }
  };

  const openStudentProfile = (code, targetTab = 'students') => {
    setSelectedCode(code);
    setSubTab(targetTab);
  };

  const unreadAlertsCount = cohort.allAlerts.filter((a) => !readAlertIds.includes(a.id)).length;

  return (
    <div className="space-y-4">
      {/* Üst Başlık + Hızlı Sınav Ekle */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0B1120] via-indigo-950 to-slate-900 border border-indigo-500/30 p-4 sm:p-5 text-white shadow-lg space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/25 border border-indigo-400/40 px-2.5 py-0.5 text-[10px] font-extrabold text-indigo-200 mb-1">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Deterministik Ölçme & Değerlendirme Motoru</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black tracking-tight">
              Halilhocamat Akıllı Akademik Analiz Merkezi
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Gerçek sınav, kazanım, ödev, katılım ve hata verilerinden hesaplanan karar destek sistemi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingAssessment(null);
              setAssessmentModalOpen(true);
            }}
            className="min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black inline-flex items-center justify-center gap-1.5 shrink-0 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Sınav / Ölçüm Ekle</span>
          </button>
        </div>

        {/* 4 Sade Üst Sekme (8 araç, 4 mantıksal grupta toplanır) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {TAB_GROUPS.map((grp) => {
            const Icon = grp.icon;
            const active = getGroupForSubTab(subTab).id === grp.id;
            return (
              <button
                key={grp.id}
                type="button"
                onClick={() => {
                  if (!active) setSubTab(grp.defaultTab);
                }}
                className={`min-h-[42px] px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition ${
                  active
                    ? 'bg-indigo-600 text-white shadow'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{grp.label}</span>
                {grp.id === 'general' && unreadAlertsCount > 0 && (
                  <span className="rounded-full bg-rose-500 text-white text-[10px] font-black px-1.5 py-0.5 shrink-0">
                    {unreadAlertsCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Filtre Çubuğu (Tarih Aralığı + Sınıf + Arama) */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/10">
          <div className="flex items-center gap-1 text-[11px] font-bold text-slate-300">
            <Filter className="w-3.5 h-3.5" />
          </div>
          {RANGE_PRESETS.map((rp) => (
            <button
              key={rp.id}
              type="button"
              onClick={() => setRangePreset(rp.id)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                rangePreset === rp.id
                  ? 'bg-indigo-500 text-white'
                  : 'bg-slate-800/80 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {rp.label}
            </button>
          ))}
          {rangePreset === 'custom' && (
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="rounded-lg bg-slate-900 border border-slate-700 px-2 py-1 text-[11px] text-white"
              />
              <span className="text-xs text-slate-400">–</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="rounded-lg bg-slate-900 border border-slate-700 px-2 py-1 text-[11px] text-white"
              />
            </div>
          )}
          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1 text-[11px] font-bold text-white"
          >
            <option value="all">Tüm Sınıflar</option>
            {grades.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          <div className="relative flex-1 min-w-[150px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Öğrenci ara..."
              className="w-full rounded-lg bg-slate-900 border border-slate-700 pl-8 pr-2.5 py-1 text-xs text-white placeholder:text-slate-400"
            />
          </div>
        </div>
      </div>

      {/* Aktif Grup Alt Görünüm Seçici (2'li sade çubuk) */}
      {(() => {
        const activeGroup = getGroupForSubTab(subTab);
        return (
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/90 dark:bg-slate-900 p-1">
            {activeGroup.children.map((ch) => {
              const Icon = ch.icon;
              const isSelected = subTab === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSubTab(ch.id)}
                  className={`min-h-[40px] rounded-xl px-3 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition ${
                    isSelected
                      ? 'bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{ch.label}</span>
                  {ch.id === 'alerts' && unreadAlertsCount > 0 && (
                    <span className="rounded-full bg-rose-600 text-white text-[10px] font-black px-1.5 py-0.5 shrink-0">
                      {unreadAlertsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        );
      })()}

      {/* Öğrenci Seçici (Genel Bakış, Uyarılar ve Hızlı Analiz dışındaki sekmelerde) */}
      {subTab !== 'overview' && subTab !== 'alerts' && subTab !== 'quick' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
              İncelenen Öğrenci:
            </span>
          </div>
          <select
            value={selectedCode}
            onChange={(e) => setSelectedCode(e.target.value)}
            className="min-h-[40px] flex-1 max-w-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs font-extrabold text-slate-900 dark:text-white"
          >
            {filteredStudents.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name} ({normalizeGradeLabel(s.grade) || s.code})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* =====================================================================
          SEKME 1: GENEL BAKIŞ
      ===================================================================== */}
      {subTab === 'overview' && (
        <div className="space-y-4">
          {/* 6 Gerçek KPI */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-2.5">
            {[
              { label: 'Toplam Öğrenci', val: cohort.totalStudents, sub: `${cohort.measuredStudents} ölçüm verili`, tab: 'students' },
              { label: 'Ortalama HBE', val: cohort.avgHbe !== null ? `${cohort.avgHbe}/100` : 'Veri yok', sub: 'Akademik Başarı Endeksi', tab: 'students' },
              { label: 'Gelişim Gösteren', val: cohort.risingCount, sub: 'Son 3 ölçümde artış', tab: 'students' },
              { label: 'Destek Gereken', val: cohort.supportNeededCount, sub: 'Öncelikli takip listesi', tab: 'alerts' },
              { label: 'Ort. Ödev Tamamlama', val: cohort.avgHwCompletion !== null ? `%${cohort.avgHwCompletion}` : 'Veri yok', sub: 'Gerçek ödev kayıtları', tab: 'students' },
              { label: 'Ortalama Değişim', val: cohort.avgDeltaPoints !== null ? `${cohort.avgDeltaPoints >= 0 ? '+' : ''}${cohort.avgDeltaPoints} puan` : 'Veri yok', sub: 'Yüzde puan farkı', tab: 'exams' },
            ].map((kpi) => (
              <button
                key={kpi.label}
                type="button"
                onClick={() => setSubTab(kpi.tab)}
                className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 p-3.5 transition"
              >
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{kpi.label}</div>
                <div className="text-xl font-black text-slate-900 dark:text-white mt-1">{kpi.val}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{kpi.sub}</div>
              </button>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            {/* Öncelikli Takip Gereken Öğrenciler */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Öncelikli Takip Edilmesi Gereken Öğrenciler
                </h3>
                <button
                  type="button"
                  onClick={() => setSubTab('students')}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400"
                >
                  Tümünü Gör
                </button>
              </div>
              {cohort.priorityStudents.length === 0 ? (
                <div className="text-xs text-slate-500 py-4 text-center">
                  Henüz öncelikli destek gerektiren öğrenci tespit edilmedi.
                </div>
              ) : (
                <div className="space-y-2">
                  {cohort.priorityStudents.map((p) => (
                    <button
                      key={p.studentCode}
                      type="button"
                      onClick={() => openStudentProfile(p.studentCode, 'students')}
                      className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 p-3 flex items-center justify-between gap-2 transition"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                          {p.studentName} <span className="text-slate-400 font-semibold">({normalizeGradeLabel(p.grade) || p.grade})</span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {p.alerts[0]?.title || p.successLevel.teacherLabel}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-black ${tonePillClass(p.successLevel.tone)}`}>
                          {p.hbe !== null ? `${p.hbe}` : 'Veri yok'}
                        </span>
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Akademik Erken Uyarılar Özeti */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Akademik Erken Uyarılar ({cohort.allAlerts.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setSubTab('alerts')}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400"
                >
                  Tüm Uyarılar
                </button>
              </div>
              {cohort.allAlerts.length === 0 ? (
                <div className="text-xs text-slate-500 py-4 text-center">
                  Şu an aktif akademik erken uyarı bulunmuyor.
                </div>
              ) : (
                <div className="space-y-2">
                  {cohort.allAlerts.slice(0, 5).map((al) => (
                    <button
                      key={al.id}
                      type="button"
                      onClick={() => openStudentProfile(al.studentCode, 'students')}
                      className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 hover:border-amber-400 p-2.5 space-y-1 transition"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                          {al.studentName} — {al.title}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${severityBadge(al.severity)}`}>
                          {al.severity === 'critical' ? 'Kritik' : al.severity === 'high' ? 'Yüksek' : 'Orta'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{al.evidence}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* En Çok Zorlanılan Konular */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                En Çok Zorlanılan Konular
              </h3>
              {cohort.hardestTopics.length === 0 ? (
                <div className="text-xs text-slate-500 py-3">Konu bazlı soru verisi bekleniyor.</div>
              ) : (
                cohort.hardestTopics.map((t) => (
                  <div key={t.topic} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-800 dark:text-slate-200">{t.topic}</span>
                      <span className="text-rose-600 dark:text-rose-400">%{t.successRate} ({t.total} soru)</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-rose-500 rounded-full" style={{ width: `${t.successRate}%` }} />
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* En Başarılı Konular */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                En Başarılı Konular
              </h3>
              {cohort.strongestTopics.length === 0 ? (
                <div className="text-xs text-slate-500 py-3">Konu bazlı soru verisi bekleniyor.</div>
              ) : (
                cohort.strongestTopics.map((t) => (
                  <div key={t.topic} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-800 dark:text-slate-200">{t.topic}</span>
                      <span className="text-emerald-600 dark:text-emerald-400">%{t.successRate} ({t.total} soru)</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${t.successRate}%` }} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SEKME 2: BİREYSEL ÖĞRENCİ AKADEMİK PROFİLİ
      ===================================================================== */}
      {subTab === 'students' && selectedProfile && (
        <div className="space-y-4">
          {/* Hızlı Dışa Aktarım Çubuğu */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5">
            <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
              {selectedProfile.studentName}{' '}
              <span className="text-slate-400 font-semibold">
                ({normalizeGradeLabel(selectedProfile.grade) || selectedProfile.grade})
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePrintStudentProfile}
                className="min-h-[36px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-extrabold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>PDF / Yazdır</span>
              </button>
              <button
                type="button"
                onClick={handleSendProfileWhatsApp}
                className="min-h-[36px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp&apos;tan Veliye Gönder</span>
              </button>
            </div>
          </div>
          {/* HBE + Seviye + Güven Düzeyi */}
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                Akademik Başarı Endeksi (HBE)
              </div>
              <div className="text-3xl font-black text-indigo-700 dark:text-indigo-300">
                {selectedProfile.hbe !== null ? `${selectedProfile.hbe} / 100` : 'Veri Yok'}
              </div>
              <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${tonePillClass(selectedProfile.successLevel.tone)}`}>
                {selectedProfile.successLevel.teacherLabel}
              </span>
              {selectedProfile.hbeLowConfidence && (
                <div className="text-[11px] font-bold text-amber-600 dark:text-amber-400 pt-1">
                  ⚠ Düşük güven uyarısı: Veri kapsamı %{selectedProfile.coverageRatio}.
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                Gelişim Eğilimi (Yüzde Puan)
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                {selectedProfile.growth.deltaPoints !== null ? (
                  <>
                    {selectedProfile.growth.deltaPoints >= 0 ? (
                      <TrendingUp className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <TrendingDown className="w-5 h-5 text-rose-500" />
                    )}
                    <span>
                      {selectedProfile.growth.deltaPoints >= 0 ? '+' : ''}
                      {selectedProfile.growth.deltaPoints} puan
                    </span>
                  </>
                ) : (
                  <span className="text-base text-slate-400">Sınav verisi bekleniyor</span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{selectedProfile.growth.trendMessage}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                Analiz Güven Düzeyi
              </div>
              <div className="text-base font-black text-slate-900 dark:text-white">
                {selectedProfile.overallConfidence.label}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {selectedProfile.overallConfidence.warning}
              </p>
            </div>
          </div>

          {/* 5 HBE Bileşeni Kırılımı */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
            <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
              HBE Bileşenleri (0.35S + 0.25K + 0.20O + 0.10D + 0.10G)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {selectedProfile.hbeComponents.map((c) => (
                <div key={c.key} className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5 border border-slate-200 dark:border-slate-700">
                  <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    {c.label} (%{Math.round(c.baseWeight * 100)})
                  </div>
                  <div className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                    {c.value !== null ? `${c.value}` : '—'}
                  </div>
                </div>
              ))}
            </div>
            {selectedProfile.missingHbeParts.length > 0 && (
              <div className="text-[11px] text-amber-700 dark:text-amber-300 font-semibold">
                Eksik bileşenler ({selectedProfile.missingHbeParts.join(', ')}) sıfır sayılmadı; mevcut ağırlıklar normalize edildi.
              </div>
            )}
          </div>

          {/* Gelişim Grafiği */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Sınav & Akademik Gelişim Grafiği
              </h3>
              {selectedProfile.growth.hasComparabilityCaveat && (
                <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400">
                  Not: Farklı zorluk/türdeki sınavlar içerir; doğrudan karşılaştırmada kapsam farkını gözetin.
                </span>
              )}
            </div>
            <MiniLineChart assessments={selectedProfile.assessments} />
          </div>

          {/* Çalışma Öncelikleri (ÖP = 0.45E + 0.30T + 0.15S + 0.10Y) */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Akıllı Çalışma Öncelik Sırası (ÖP)
            </h3>
            {selectedProfile.topicAnalyses.length === 0 ? (
              <div className="text-xs text-slate-500">Yeterli konu/soru verisi bulunmuyor.</div>
            ) : (
              <div className="space-y-2">
                {selectedProfile.topicAnalyses.slice(0, 6).map((t, idx) => (
                  <div key={t.topic} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                        {idx + 1}. {t.topic}{' '}
                        <span className="text-slate-400 font-semibold">({t.total} soru • %{t.successRate})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 px-2.5 py-0.5 text-xs font-black">
                          ÖP: {t.priority.score !== null ? `${t.priority.score}/100` : 'Veri yok'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setExpandedPriority(expandedPriority === t.topic ? null : t.topic)}
                          className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400"
                        >
                          {expandedPriority === t.topic ? 'Gizle' : 'Hesap detayı'}
                        </button>
                      </div>
                    </div>
                    {expandedPriority === t.topic && (
                      <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-2.5 text-[11px] space-y-1 text-slate-600 dark:text-slate-300">
                        {t.priority.breakdown.map((b) => (
                          <div key={b.key} className="flex justify-between">
                            <span>{b.label} ({b.key}): {b.value !== null ? b.value : 'Veri yok'}</span>
                            <span className="font-bold">Katkı: +{b.contribution}</span>
                          </div>
                        ))}
                        {t.priority.warning && <div className="text-amber-600 dark:text-amber-400 font-bold">{t.priority.warning}</div>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          SEKME 3: KONU VE KAZANIMLAR
      ===================================================================== */}
      {subTab === 'topics' && selectedProfile && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Konu → Kazanım Hiyerarşik Analizi ({selectedProfile.topicAnalyses.length} konu)
            </h3>
            {selectedProfile.topicAnalyses.length === 0 ? (
              <div className="text-xs text-slate-500 py-4 text-center">
                Konu ve kazanım verisi bulunmuyor. Sınav Analizi sekmesinden ölçüm ekleyin.
              </div>
            ) : (
              <div className="space-y-2.5">
                {selectedProfile.topicAnalyses.map((t) => {
                  const isOpen = expandedTopic === t.topic;
                  const draft = weightDrafts[t.topic] || {
                    foundation: selectedStudent?.topicWeights?.[t.topic]?.foundation ?? ANALYSIS_CONFIG.defaultTopicWeights.foundation,
                    exam: selectedStudent?.topicWeights?.[t.topic]?.exam ?? ANALYSIS_CONFIG.defaultTopicWeights.exam,
                  };
                  return (
                    <div key={t.topic} className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setExpandedTopic(isOpen ? null : t.topic)}
                        className="w-full p-3.5 text-left flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                            <span>{t.topic}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {t.total} soru (D:{t.correct} Y:{t.wrong} B:{t.blank}) • Güven: {t.confidence.label}
                            {t.lastStudyDate ? ` • Son: ${t.lastStudyDate}` : ''}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-black text-slate-900 dark:text-white">
                            Ham: %{t.successRate}
                          </span>
                          <span className="rounded-lg bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-black text-indigo-700 dark:text-indigo-300">
                            ZBP: {t.zbp !== null ? `%${t.zbp}` : 'Bilinmiyor'}
                          </span>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-3">
                          {t.confidence.isLow && (
                            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-2 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                              ⚠ {t.confidence.warning}
                            </div>
                          )}
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                              Kazanım Detayları:
                            </div>
                            {t.outcomes.map((o) => (
                              <div key={o.outcomeCode} className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                                <div>
                                  <span className="font-extrabold text-slate-900 dark:text-white">{o.outcomeCode}</span>
                                  <span className="text-slate-400 ml-2">({o.total} soru • {o.confidence.label})</span>
                                </div>
                                <span className="font-black text-indigo-600 dark:text-indigo-300">%{o.successRate}</span>
                              </div>
                            ))}
                          </div>

                          {/* Öğretmen Konu Ağırlığı (T & S) */}
                          <div className="flex flex-wrap items-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500">Temel Önemi (T)</label>
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={draft.foundation}
                                onChange={(e) =>
                                  setWeightDrafts((p) => ({
                                    ...p,
                                    [t.topic]: { ...draft, foundation: Number(e.target.value) },
                                  }))
                                }
                                className="w-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-bold"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500">Sınav Önemi (S)</label>
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={draft.exam}
                                onChange={(e) =>
                                  setWeightDrafts((p) => ({
                                    ...p,
                                    [t.topic]: { ...draft, exam: Number(e.target.value) },
                                  }))
                                }
                                className="w-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-bold"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => handleSaveTopicWeights(t.topic)}
                              className="min-h-[34px] px-3 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                            >
                              Ağırlığı Kaydet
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

          {/* Kazanım Bilgisi Eksik Kayıtları Sonradan Eşleştirme */}
          {selectedProfile.unmappedRecords.length > 0 && (
            <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-4 space-y-2.5">
              <div className="text-xs font-extrabold text-amber-900 dark:text-amber-200">
                Kazanım Bilgisi Eksik Kayıtlar ({selectedProfile.unmappedRecords.length}) — Otomatik Uydurma Eşleme Yapılmaz
              </div>
              {selectedProfile.unmappedRecords.slice(0, 6).map((rec) => (
                <div key={rec.id} className="flex flex-wrap items-center gap-2 bg-white dark:bg-slate-900 rounded-xl p-2.5 border border-amber-200/70 dark:border-slate-800">
                  <div className="flex-1 min-w-[160px] text-xs">
                    <div className="font-bold text-slate-900 dark:text-white">{rec.title}</div>
                    <div className="text-[11px] text-slate-500">{rec.topic} • {rec.date || 'Tarihsiz'}</div>
                  </div>
                  <input
                    value={mappingDrafts[rec.id] || ''}
                    onChange={(e) => setMappingDrafts((p) => ({ ...p, [rec.id]: e.target.value }))}
                    placeholder="Kazanım kodu (Örn: M.8.1.3.2)"
                    className="min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-2.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveOutcomeMapping(rec)}
                    className="min-h-[36px] px-3 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                  >
                    Eşleştir
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          SEKME 4: SINAV & ZORLUK AĞIRLIKLI ANALİZ
      ===================================================================== */}
      {subTab === 'exams' && selectedProfile && (
        <div className="space-y-4">
          {/* ZBP & Zorluk Kırılımı */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Zorluk Ağırlıklı Soru Analizi (ZBP)
              </h3>
              <div className="flex items-center gap-2 text-xs font-black">
                <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1">
                  Ham: {selectedProfile.difficultyMetrics.rawRate !== null ? `%${selectedProfile.difficultyMetrics.rawRate}` : 'Veri yok'}
                </span>
                <span className="rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-2.5 py-1">
                  ZBP: {selectedProfile.difficultyMetrics.zbp !== null ? `%${selectedProfile.difficultyMetrics.zbp}` : 'Girilmedi'}
                </span>
              </div>
            </div>

            {selectedProfile.difficultyMetrics.zbp === null && (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Detaylı zorluk dağılımı girilmedi — Sınav eklerken Kolay/Orta/Zor dağılımını girdiğinizde ZBP otomatik hesaplanır.
              </div>
            )}

            {selectedProfile.difficultyMetrics.easyVsHardGap.detected && (
              <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 px-3 py-2 text-xs font-bold text-amber-900 dark:text-amber-200">
                ⚡ Tespit: {selectedProfile.difficultyMetrics.easyVsHardGap.message}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {Object.values(DIFFICULTY_META).map((meta) => {
                const st = selectedProfile.difficultyMetrics.byLevel[meta.id];
                return (
                  <div key={meta.id} className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-2.5">
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {meta.label} {meta.weight ? `(×${meta.weight})` : ''}
                    </div>
                    <div className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                      {st.rate !== null ? `%${st.rate}` : '—'}
                    </div>
                    <div className="text-[10px] text-slate-400">{st.total} soru (D:{st.correct})</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sınav Listesi (Düzenle & Sil) */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Sınav ve Ölçüm Geçmişi ({selectedProfile.assessments.length})
              </h3>
              <span className="text-[11px] font-semibold text-slate-400">
                Yeni sınav için üstteki yeşil butonu kullanın
              </span>
            </div>
            {selectedProfile.assessments.length === 0 ? (
              <div className="text-xs text-slate-500 py-4 text-center">
                Sınav verisi bekleniyor.
              </div>
            ) : (
              <div className="space-y-2">
                {[...selectedProfile.assessments].reverse().map((a) => {
                  const isLegacySummary =
                    a.source === 'legacy_score' ||
                    (Number(a.correct || 0) === 0 && Number(a.wrong || 0) === 0 && Number(a.blank || 0) === 0);
                  return (
                    <div key={a.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                          {a.title} <span className="text-slate-400 font-semibold">• {a.date || 'Tarihsiz'}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {isLegacySummary ? (
                            <span>
                              Özet yüzde kaydı (<strong>%{a.scorePct}</strong>)
                            </span>
                          ) : (
                            <span>
                              Başarı: <strong>%{a.scorePct}</strong>
                              {a.questionCount > 0 ? ` • ${a.questionCount} soru (D:${a.correct} Y:${a.wrong} B:${a.blank})` : ''}
                            </span>
                          )}
                          {a.topic ? ` • ${a.topic}` : ''}
                          {a.outcomeCode ? ` (${a.outcomeCode})` : ''}
                        </div>
                      </div>
                      {a.source === 'assessment' && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingAssessment({ studentCode: selectedStudent.code, assessment: a });
                              setAssessmentModalOpen(true);
                            }}
                            className="min-h-[36px] px-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Düzenle</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAssessment(selectedStudent.code, a.id)}
                            className="min-h-[36px] px-2.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                            aria-label="Sınavı sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          SEKME 5: HATA ANALİZİ
      ===================================================================== */}
      {subTab === 'errors' && selectedProfile && (
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Yanlış Nedeni Dağılımı
              </h3>
              <span className="text-[11px] font-bold text-slate-500">
                Son 30 gün: {selectedProfile.errorAnalysis.last30ErrorCount} (Önceki 30g: {selectedProfile.errorAnalysis.prev30ErrorCount})
              </span>
            </div>
            <ErrorDonut distribution={selectedProfile.errorAnalysis.distribution} />
            {selectedProfile.errorAnalysis.topErrorReason && (
              <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 px-3 py-2 text-xs font-bold text-indigo-800 dark:text-indigo-200">
                En sık hata türü: <strong>{selectedProfile.errorAnalysis.topErrorReason.label}</strong> (%{selectedProfile.errorAnalysis.topErrorReason.teacherPct})
              </div>
            )}
          </div>

          <form
            onSubmit={handleAddErrorRecord}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
          >
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Yeni Yanlış Nedeni Kaydı (Öğretmen & Öğrenci Ayrı)
            </h3>
            <div className="grid sm:grid-cols-2 gap-2">
              <input
                required
                value={errTopic}
                onChange={(e) => setErrTopic(e.target.value)}
                placeholder="Konu (Örn: Üslü İfadeler) *"
                className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-xs"
              />
              <input
                value={errOutcome}
                onChange={(e) => setErrOutcome(e.target.value)}
                placeholder="Kazanım Kodu (Opsiyonel)"
                className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-xs"
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">Zorluk</label>
                <select
                  value={errDifficulty}
                  onChange={(e) => setErrDifficulty(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-xs"
                >
                  {Object.values(DIFFICULTY_META).map((d) => (
                    <option key={d.id} value={d.id}>{d.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">Öğretmen Nedeni</label>
                <select
                  value={errTeacherReason}
                  onChange={(e) => setErrTeacherReason(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-xs"
                >
                  {ERROR_REASONS.map((r) => (
                    <option key={r.id} value={r.id}>{r.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">Öğrenci Nedeni</label>
                <select
                  value={errStudentReason}
                  onChange={(e) => setErrStudentReason(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-xs"
                >
                  {ERROR_REASONS.map((r) => (
                    <option key={r.id} value={r.id}>{r.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <input
              value={errNote}
              onChange={(e) => setErrNote(e.target.value)}
              placeholder="Kısa not (opsiyonel)"
              className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-xs"
            />
            <button
              type="submit"
              className="w-full min-h-[42px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold"
            >
              Yanlış Kaydını Ekle
            </button>
          </form>
        </div>
      )}

      {/* =====================================================================
          SEKME 6: AKADEMİK UYARILAR
      ===================================================================== */}
      {subTab === 'alerts' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Otomatik Akademik Erken Uyarılar ({cohort.allAlerts.length})
          </h3>
          {cohort.allAlerts.length === 0 ? (
            <div className="text-xs text-slate-500 py-6 text-center">
              Tüm öğrencilerde şu an kritik erken uyarı tespit edilmedi.
            </div>
          ) : (
            <div className="space-y-2.5">
              {cohort.allAlerts.map((al) => {
                const isRead = readAlertIds.includes(al.id);
                return (
                  <div
                    key={al.id}
                    className={`rounded-2xl border p-3.5 flex flex-wrap items-start justify-between gap-3 ${
                      isRead
                        ? 'border-slate-200 dark:border-slate-800 opacity-60'
                        : 'border-amber-200 dark:border-amber-800 bg-amber-50/40 dark:bg-amber-950/20'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${severityBadge(al.severity)}`}>
                          {al.severity === 'critical' ? 'Kritik' : al.severity === 'high' ? 'Yüksek' : 'Orta'}
                        </span>
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                          {al.studentName} — {al.title}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        <strong>Dayanak veri:</strong> {al.evidence}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openStudentProfile(al.studentCode, 'students')}
                        className="min-h-[38px] px-3 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                      >
                        Profile Git
                      </button>
                      {!isRead && (
                        <button
                          type="button"
                          onClick={() => handleMarkAlertRead(al.id)}
                          className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200"
                        >
                          Okundu
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          SEKME 7: GEMINI YAPAY ZEKÂ RAPORLARI (Önbellekli & Öğretmen Onaylı)
      ===================================================================== */}
      {subTab === 'ai' && selectedProfile && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>Gemini Yapay Zekâ Öğretmen Asistanı</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Yalnızca kimliksizleştirilmiş deterministik verileri yorumlar; sayfa açılışında otomatik API harcamaz.
              </p>
              {cachedAi && (
                <div className="text-[11px] font-bold mt-1 flex flex-wrap items-center gap-2">
                  <span className="text-slate-500 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Son oluşturma: {new Date(cachedAi.generatedAt).toLocaleString('tr-TR')}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                      cachedAi.source === 'deterministic'
                        ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200'
                        : 'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-200'
                    }`}
                  >
                    {cachedAi.source === 'deterministic' ? 'Deterministik Analiz Motoru' : 'Gemini AI'}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                      isAiStale
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {isAiStale ? 'Yeni veri girildi — Güncelleme önerilir' : 'Rapor güncel ✓'}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={reportPeriod}
                onChange={(e) => setReportPeriod(e.target.value)}
                className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-bold"
              >
                <option value="weekly">Haftalık Rapor</option>
                <option value="monthly">Aylık Rapor</option>
              </select>
              <button
                type="button"
                disabled={aiLoading}
                onClick={handleGenerateAiReport}
                className="min-h-[42px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                <span>{cachedAi ? 'Raporu Güncelle' : 'Yapay Zekâ Raporu Oluştur'}</span>
              </button>
              {cachedAi?.report && (
                <>
                  <button
                    type="button"
                    onClick={handlePrintAiReport}
                    className="min-h-[42px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-extrabold inline-flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>PDF / Yazdır</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSendAiWhatsApp}
                    className="min-h-[42px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {aiError && (
            <div className="rounded-2xl border border-rose-300 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-800 p-3.5 text-xs font-bold text-rose-700 dark:text-rose-300">
              {aiError}
            </div>
          )}

          {cachedAi?.report && (
            <div className="space-y-4">
              <div className="grid lg:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
                  <div className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">Genel Akademik Değerlendirme</div>
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{cachedAi.report.generalEvaluation}</p>
                  <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 pt-1">
                    {cachedAi.report.dataSufficiencyNote}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
                  <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">45 Dakikalık Kişiselleştirilmiş Ders Planı</div>
                  <div className="space-y-1.5">
                    {(cachedAi.report.lessonPlan45Min || []).map((step, i) => (
                      <div key={i} className="rounded-xl bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-xs">
                        <strong className="text-indigo-600 dark:text-indigo-300">{step.minutes} dk • {step.phase}:</strong>{' '}
                        <span className="text-slate-700 dark:text-slate-200">{step.activity}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white">Güçlü & Geliştirilecek Yönler</div>
                  <ul className="list-disc pl-4 text-xs text-emerald-700 dark:text-emerald-300 space-y-1">
                    {(cachedAi.report.strengths || []).map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                  <ul className="list-disc pl-4 text-xs text-rose-700 dark:text-rose-300 space-y-1 pt-1">
                    {(cachedAi.report.improvementAreas || []).map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white">Öğretmen & Ödev Önerisi</div>
                  <ul className="list-disc pl-4 text-xs text-slate-700 dark:text-slate-200 space-y-1">
                    {(cachedAi.report.teacherRecommendations || []).map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                  <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/40 p-2.5 text-xs text-indigo-900 dark:text-indigo-200">
                    <strong>Ödev Önerisi:</strong> {cachedAi.report.homeworkSuggestion}
                  </div>
                </div>
              </div>

              {/* Veliye Onaylanabilir Rapor Editörü */}
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-extrabold text-emerald-900 dark:text-emerald-200">
                    Veliye Yönelik Rapor (Düzenlenebilir — Öğretmen Onayı Olmadan Gönderilmez)
                  </div>
                  <button
                    type="button"
                    disabled={approvingReport}
                    onClick={handleApproveReportForParent}
                    className="min-h-[40px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{approvingReport ? 'Yayınlanıyor...' : 'Onayla ve Veli Panelinde Yayınla'}</span>
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={editedParentText}
                  onChange={(e) => setEditedParentText(e.target.value)}
                  className="w-full rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 p-3 text-xs text-slate-900 dark:text-white leading-relaxed"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          SEKME 8: HIZLI ANALİZ, KARŞILAŞTIRMA & 45 DK DERS PLANI (YALNIZCA ÖĞRETMEN)
      ===================================================================== */}
      {subTab === 'quick' && (
        <HomeAnalysisHub
          students={students}
          adminAuthenticated={true}
          adminSession={adminSession}
          onUpdateStudent={onUpdateStudent}
          buildWhatsAppUrl={buildWhatsAppUrl}
          settings={settings}
          notify={onNotify}
        />
      )}

      {/* Sınav Kayıt Modalı */}
      <AcademicAssessmentModal
        open={assessmentModalOpen}
        onClose={() => setAssessmentModalOpen(false)}
        students={activeStudents}
        defaultStudentCode={selectedCode}
        editingAssessment={editingAssessment}
        onSave={handleSaveAssessment}
      />
    </div>
  );
}

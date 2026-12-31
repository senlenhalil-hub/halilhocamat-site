/**
 * ============================================================================
 * HALİLHOCAMAT AKILLI AKADEMİK ANALİZ MOTORU (DETERMİNİSTİK)
 * ============================================================================
 * - Hiçbir zaman sahte/rastgele veri üretmez.
 * - Tüm ağırlıklar ve katsayılar merkezi ANALYSIS_CONFIG nesnesinden yönetilir.
 * - HBE, ZBP, Konu/Kazanım, Yanlış Nedeni, Gelişim, Öncelik (ÖP), Güven Düzeyi
 *   ve Erken Uyarı hesaplamaları tamamen deterministiktir.
 */

export const ANALYSIS_CONFIG = {
  hbeWeights: {
    S: 0.35, // Sınav performansı
    K: 0.25, // Konu ve kazanım başarısı
    O: 0.20, // Ödev performansı
    D: 0.10, // Ders katılımı
    G: 0.10, // Gelişim performansı
  },
  recentExamWeights: [0.50, 0.30, 0.20], // Son 3 sınav ağırlığı
  difficultyWeights: {
    easy: 1.0,
    medium: 1.25,
    hard: 1.5,
    very_hard: 1.75,
  },
  priorityWeights: {
    E: 0.45, // Eksiklik oranı (100 - konu başarısı)
    T: 0.30, // Temel oluşturma önemi
    S: 0.15, // Sınav önemi
    Y: 0.10, // Yanlış tekrarlanma oranı
  },
  defaultTopicWeights: {
    foundation: 70,
    exam: 70,
  },
  inactivityDays: {
    examWarning: 21,
    lessonWarning: 14,
  },
};

export const DIFFICULTY_META = {
  easy: { id: 'easy', label: 'Kolay', weight: 1.0 },
  medium: { id: 'medium', label: 'Orta', weight: 1.25 },
  hard: { id: 'hard', label: 'Zor', weight: 1.5 },
  very_hard: { id: 'very_hard', label: 'Çok Zor', weight: 1.75 },
  unknown: { id: 'unknown', label: 'Bilinmiyor', weight: null },
};

export const ERROR_REASONS = [
  { id: 'knowledge_gap', label: 'Bilgi eksikliği' },
  { id: 'calculation_error', label: 'İşlem hatası' },
  { id: 'carelessness', label: 'Dikkat hatası' },
  { id: 'misreading', label: 'Soruyu yanlış anlama' },
  { id: 'interpretation_gap', label: 'Yorumlama eksikliği' },
  { id: 'formula_gap', label: 'Formül eksikliği' },
  { id: 'time_pressure', label: 'Zaman yetersizliği' },
  { id: 'strategy_gap', label: 'Çözüm yolunu bulamama' },
  { id: 'unknown', label: 'Nedeni bilinmiyor' },
];

export const ERROR_REASON_LABELS = Object.fromEntries(
  ERROR_REASONS.map((r) => [r.id, r.label])
);

const round1 = (n) => Math.round(n * 10) / 10;
const round2 = (n) => Math.round(n * 100) / 100;
const clamp100 = (n) => Math.max(0, Math.min(100, n));

/**
 * Sınıf etiketlerini tek standartta birleştirir ("6" -> "6. Sınıf", "8. Sınıf (LGS)" korunur).
 */
export function normalizeGradeLabel(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^\d{1,2}$/.test(s)) return `${s}. Sınıf`;
  const m = s.match(/^(\d{1,2})\s*\.?\s*s[ıi]n[ıi]f/i);
  if (m) return `${m[1]}. Sınıf`;
  return s;
}

/**
 * Türkçe yüzde iyelik ekini doğru yazar (%50'si, %40'ı, %60'ı, %70'i, %80'i, %100'ü).
 */
export function formatPctWithSuffix(val) {
  const n = Math.round(Number(val) || 0);
  const last = n % 10;
  const lastTwo = n % 100;
  let suffix = 'i';
  if (last === 0) {
    if (lastTwo === 20 || lastTwo === 50) suffix = 'si';
    else if (lastTwo === 40 || lastTwo === 60 || lastTwo === 90) suffix = 'ı';
    else if (lastTwo === 10 || lastTwo === 30) suffix = 'u';
    else if (lastTwo === 70 || lastTwo === 80) suffix = 'i';
    else if (n === 100 || n === 0) suffix = 'ü';
    else suffix = 'ı';
  } else if (last === 1 || last === 5 || last === 8) suffix = 'i';
  else if (last === 2 || last === 7) suffix = 'si';
  else if (last === 3 || last === 4) suffix = 'ü';
  else if (last === 6) suffix = 'sı';
  else if (last === 9) suffix = 'u';
  return `%${val}’${suffix}`;
}

/**
 * Tarih dizisini güvenli Date nesnesine çevirir (ISO veya GG.AA.YYYY).
 */
export function parseSafeDate(raw) {
  if (!raw) return null;
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) return raw;
  const s = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
    const d = new Date(s.slice(0, 10) + 'T12:00:00Z');
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (m) {
    const d = new Date(Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]), 12, 0, 0));
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const fallback = new Date(s);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

export function isWithinRange(dateInput, rangeFilter = { preset: 'all' }, now = new Date()) {
  if (!rangeFilter || rangeFilter.preset === 'all') return true;
  const d = parseSafeDate(dateInput);
  if (!d) return true; // Tarihsiz eski kayıtları filtrelemede kaybetme (yalnızca özel aralıkta ele)
  const diffDays = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
  if (rangeFilter.preset === '7d') return diffDays <= 7 && diffDays >= -1;
  if (rangeFilter.preset === '30d') return diffDays <= 30 && diffDays >= -1;
  if (rangeFilter.preset === '90d') return diffDays <= 90 && diffDays >= -1;
  if (rangeFilter.preset === 'term') return diffDays <= 150 && diffDays >= -1;
  if (rangeFilter.preset === 'custom') {
    const start = parseSafeDate(rangeFilter.startDate);
    const end = parseSafeDate(rangeFilter.endDate);
    if (start && d < start) return false;
    if (end) {
      const endPlus = new Date(end.getTime() + 24 * 60 * 60 * 1000 - 1);
      if (d > endPlus) return false;
    }
    return true;
  }
  return true;
}

/* ============================================================================
 * 1) BAŞARI SEVİYELERİ (Öğretmen & Yapıcı Veli Dili Ayrı)
 * ============================================================================ */
export function getSuccessLevel(hbeScore) {
  if (hbeScore === null || hbeScore === undefined || Number.isNaN(Number(hbeScore))) {
    return {
      id: 'insufficient',
      teacherLabel: 'Yeterli veri bulunmuyor',
      parentLabel: 'Akademik değerlendirme için ölçüm verisi bekleniyor',
      tone: 'slate',
    };
  }
  const v = Number(hbeScore);
  if (v >= 90) {
    return {
      id: 'top',
      teacherLabel: 'Üst düzey',
      parentLabel: 'Çok güçlü ve istikrarlı bir akademik ilerleme gösteriyor',
      tone: 'emerald',
    };
  }
  if (v >= 80) {
    return {
      id: 'successful',
      teacherLabel: 'Başarılı',
      parentLabel: 'Başarılı bir grafik sergiliyor, kazanımlar güçlü şekilde oturuyor',
      tone: 'teal',
    };
  }
  if (v >= 70) {
    return {
      id: 'developing',
      teacherLabel: 'Gelişmekte',
      parentLabel: 'Temel beceriler gelişiyor, düzenli tekrar ile daha da güçlenecek',
      tone: 'sky',
    };
  }
  if (v >= 60) {
    return {
      id: 'needs_support',
      teacherLabel: 'Destek gerekli',
      parentLabel: 'Belirli konularda hedefli tekrar ile hızlı ilerleme sağlanabilir',
      tone: 'amber',
    };
  }
  if (v >= 40) {
    return {
      id: 'risky',
      teacherLabel: 'Riskli',
      parentLabel: 'Planlı konu tekrarı ve birebir destek ile güçlendirme süreci önerilir',
      tone: 'orange',
    };
  }
  return {
    id: 'priority_support',
    teacherLabel: 'Öncelikli akademik destek',
    parentLabel: 'Temel kazanımlardan adım adım ilerleyen özel bir destek planı oluşturuldu',
    tone: 'rose',
  };
}

/* ============================================================================
 * 2) ANALİZ GÜVEN DÜZEYİ (Soru Sayısı + Tarih Çeşitliliği)
 * ============================================================================ */
export function evaluateConfidence(questionCount, distinctDatesCount = 0) {
  const n = Number(questionCount || 0);
  if (n <= 0) {
    return {
      level: 'none',
      label: 'Veri yok',
      warning: 'Yeterli veri bulunmuyor.',
      isLow: true,
    };
  }
  if (n <= 4) {
    return {
      level: 'very_low',
      label: 'Çok düşük veri kapsamı',
      warning: `Çözülen soru sayısı (${n}) çok az olduğu için konu hâkimiyeti hakkında kesin değerlendirme yapılamaz.`,
      isLow: true,
    };
  }
  if (n <= 9) {
    return {
      level: 'low',
      label: 'Düşük veri kapsamı',
      warning: `Soru sayısı (${n}) sınırlı; değerlendirme ek ölçümlerle desteklenmelidir.`,
      isLow: true,
    };
  }
  if (n <= 19) {
    return {
      level: 'medium',
      label: 'Orta veri kapsamı',
      warning:
        distinctDatesCount <= 1
          ? 'Ölçümler tek tarihe ait; farklı günlerde tekrar ölçüm önerilir.'
          : 'Orta düzeyde veri kapsamı mevcut, kalıcılık takibi devam etmelidir.',
      isLow: false,
    };
  }
  return {
    level: 'higher',
    label: 'Daha yüksek veri kapsamı',
    warning:
      distinctDatesCount <= 1
        ? 'Soru sayısı yüksek ancak tek oturuma ait; farklı tarihli ölçümler kalıcılığı doğrular.'
        : 'Birden fazla tarih ve yeterli soru çeşitliliği ile daha güvenilir gözlem.',
    isLow: false,
  };
}

/* ============================================================================
 * 3) ZORLUK AĞIRLIKLI PUAN (ZBP) & ZORLUK KIRILIMI
 * ============================================================================ */
export function computeDifficultyMetrics(questionItems = []) {
  const byLevel = {
    easy: { correct: 0, wrong: 0, blank: 0, total: 0, rate: null },
    medium: { correct: 0, wrong: 0, blank: 0, total: 0, rate: null },
    hard: { correct: 0, wrong: 0, blank: 0, total: 0, rate: null },
    very_hard: { correct: 0, wrong: 0, blank: 0, total: 0, rate: null },
    unknown: { correct: 0, wrong: 0, blank: 0, total: 0, rate: null },
  };

  let rawCorrect = 0;
  let rawTotal = 0;
  let weightedCorrectSum = 0;
  let weightedTotalSum = 0;
  let knownDifficultyTotal = 0;

  for (const q of questionItems) {
    const diff = DIFFICULTY_META[q.difficulty] ? q.difficulty : 'unknown';
    const res = q.result === 'correct' ? 'correct' : q.result === 'blank' ? 'blank' : 'wrong';
    const count = Number(q.count || 1);

    byLevel[diff][res] += count;
    byLevel[diff].total += count;
    rawTotal += count;
    if (res === 'correct') rawCorrect += count;

    const w = DIFFICULTY_META[diff].weight;
    if (w !== null) {
      knownDifficultyTotal += count;
      weightedTotalSum += w * count;
      if (res === 'correct') weightedCorrectSum += w * count;
    }
  }

  Object.keys(byLevel).forEach((k) => {
    const b = byLevel[k];
    b.rate = b.total > 0 ? round1((b.correct / b.total) * 100) : null;
  });

  const rawRate = rawTotal > 0 ? round1((rawCorrect / rawTotal) * 100) : null;
  // Zorluk bilgisi olmayan sorular nedeniyle yanıltıcı ZBP üretme:
  // En az 1 zorluk bilgili soru yoksa zbp = null.
  const hasDifficultyData = knownDifficultyTotal > 0 && weightedTotalSum > 0;
  const zbp = hasDifficultyData ? round1((weightedCorrectSum / weightedTotalSum) * 100) : null;
  const unknownRatio = rawTotal > 0 ? round1((byLevel.unknown.total / rawTotal) * 100) : 0;

  // Kolayda başarılı ama zorda zorlanıyor mu?
  const hardCombinedTotal = byLevel.hard.total + byLevel.very_hard.total;
  const hardCombinedCorrect = byLevel.hard.correct + byLevel.very_hard.correct;
  const hardRate = hardCombinedTotal > 0 ? round1((hardCombinedCorrect / hardCombinedTotal) * 100) : null;
  const easyVsHardGap =
    byLevel.easy.rate !== null &&
    hardRate !== null &&
    byLevel.easy.total >= 3 &&
    hardCombinedTotal >= 2 &&
    byLevel.easy.rate - hardRate >= 25
      ? {
          detected: true,
          easyRate: byLevel.easy.rate,
          hardRate,
          gapPoints: round1(byLevel.easy.rate - hardRate),
          message: `Kolay sorularda %${byLevel.easy.rate} başarı sağlanırken zor sorularda %${hardRate} (${round1(byLevel.easy.rate - hardRate)} yüzde puan fark) görülüyor.`,
        }
      : { detected: false, easyRate: byLevel.easy.rate, hardRate, gapPoints: null, message: '' };

  return {
    rawRate,
    zbp,
    hasDifficultyData,
    unknownCount: byLevel.unknown.total,
    unknownRatio,
    knownDifficultyTotal,
    totalQuestions: rawTotal,
    byLevel,
    easyVsHardGap,
  };
}

/* ============================================================================
 * 4) AKILLI EKSİKLİK ÖNCELİK FORMÜLÜ (ÖP = 0.45E + 0.30T + 0.15S + 0.10Y)
 * ============================================================================ */
export function computeStudyPriority({
  successRate,
  foundationWeight = null,
  examWeight = null,
  repeatErrorRate = null,
}) {
  const w = ANALYSIS_CONFIG.priorityWeights;
  const E = successRate !== null && successRate !== undefined ? clamp100(100 - Number(successRate)) : null;
  const T = foundationWeight !== null && foundationWeight !== undefined ? clamp100(Number(foundationWeight)) : null;
  const S = examWeight !== null && examWeight !== undefined ? clamp100(Number(examWeight)) : null;
  const Y = repeatErrorRate !== null && repeatErrorRate !== undefined ? clamp100(Number(repeatErrorRate)) : null;

  const parts = [
    { key: 'E', label: 'Eksiklik Oranı', value: E, baseWeight: w.E },
    { key: 'T', label: 'Temel Oluşturma Önemi', value: T, baseWeight: w.T },
    { key: 'S', label: 'Sınav Önemi', value: S, baseWeight: w.S },
    { key: 'Y', label: 'Yanlış Tekrarlanma Oranı', value: Y, baseWeight: w.Y },
  ];

  const available = parts.filter((p) => p.value !== null);
  const missing = parts.filter((p) => p.value === null).map((p) => p.label);
  if (available.length === 0 || E === null) {
    return {
      score: null,
      breakdown: parts,
      missing,
      normalized: false,
      warning: 'Konu başarı verisi eksik olduğu için öncelik puanı hesaplanamadı.',
    };
  }

  const totalWeight = available.reduce((acc, p) => acc + p.baseWeight, 0);
  const breakdown = parts.map((p) => {
    const effWeight = p.value !== null ? p.baseWeight / totalWeight : 0;
    const contribution = p.value !== null ? round2(p.value * effWeight) : 0;
    return {
      ...p,
      effectiveWeight: round2(effWeight),
      contribution,
    };
  });

  const score = round1(breakdown.reduce((acc, p) => acc + p.contribution, 0));
  return {
    score: clamp100(score),
    breakdown,
    missing,
    normalized: missing.length > 0,
    warning:
      missing.length > 0
        ? `Eksik bileşenler (${missing.join(', ')}) sıfır sayılmadı; mevcut ağırlıklar normalize edildi.`
        : '',
  };
}

/* ============================================================================
 * 5) ÖĞRENCİNİN TÜM GERÇEK KAYITLARINI ANALİZ EDEN ANA MOTOR
 * ============================================================================ */
function attendanceToScore(att) {
  if (att === null || att === undefined || att === '') return null;
  if (typeof att === 'number' && !Number.isNaN(att)) return clamp100(att);
  const low = String(att).trim().toLocaleLowerCase('tr-TR');
  if (low === 'green' || low === 'iyi' || low === 'çok iyi' || low === 'tam') return 95;
  if (low === 'yellow' || low === 'orta' || low === 'geç') return 70;
  if (low === 'red' || low === 'gelişmeli' || low === 'düşük' || low === 'katılmadı') return 40;
  const num = Number(low);
  return Number.isNaN(num) ? null : clamp100(num);
}

function normalizeAssessments(student, rangeFilter, now) {
  const list = [];

  // 1. Yeni detaylı/hızlı academic assessments kayıtları
  for (const a of student?.assessments || []) {
    if (!isWithinRange(a.date, rangeFilter, now)) continue;
    const total = Number(a.questionCount || 0);
    const correct = Number(a.correct || 0);
    const wrong = Number(a.wrong || 0);
    const blank = Number(a.blank || 0);
    if (total <= 0) continue;
    const rawPct = round1((correct / total) * 100);
    list.push({
      id: a.id,
      source: 'assessment',
      title: a.title || 'Sınav Kaydı',
      date: a.date || '',
      dateObj: parseSafeDate(a.date),
      grade: a.grade || student.grade || '',
      mode: a.mode || 'quick',
      comparableGroup: a.comparableGroup || (a.mode === 'detailed' ? 'detailed' : 'general'),
      questionCount: total,
      correct,
      wrong,
      blank,
      scorePct: clamp100(rawPct),
      topic: a.topic || '',
      outcomeCode: a.outcomeCode || '',
      difficulty: a.difficulty || 'unknown',
      durationMin: a.durationMin ? Number(a.durationMin) : null,
      questions: Array.isArray(a.questions) ? a.questions : [],
    });
  }

  // 2. Mevcut eski scores kayıtları (geriye dönük tam uyum)
  for (const sc of student?.scores || []) {
    if (!isWithinRange(sc.date, rangeFilter, now)) continue;
    const val = Number(sc.value);
    if (Number.isNaN(val)) continue;
    const maxVal = Number(sc.maxScore || student.maxScore || (val <= 20 ? 20 : 100));
    const pct = maxVal > 0 ? clamp100(round1((val / maxVal) * 100)) : null;
    if (pct === null) continue;
    const isExam = /deneme|lgs|tyt|ayt|net/i.test(String(sc.label || ''));
    list.push({
      id: sc.id || `legacy-${sc.label}-${sc.date || ''}`,
      source: 'legacy_score',
      title: sc.label || 'Sınav',
      date: sc.date || '',
      dateObj: parseSafeDate(sc.date),
      grade: student.grade || '',
      mode: 'quick',
      comparableGroup: isExam ? 'deneme' : 'yazili',
      questionCount: maxVal === 20 ? 20 : 0,
      correct: 0,
      wrong: 0,
      blank: 0,
      scorePct: pct,
      topic: sc.topic || '',
      outcomeCode: sc.outcomeCode || '',
      difficulty: 'unknown',
      durationMin: null,
      questions: [],
    });
  }

  list.sort((a, b) => (a.dateObj?.getTime() || 0) - (b.dateObj?.getTime() || 0));
  return list;
}

export function analyzeStudent(student, { rangeFilter = { preset: 'all' }, now = new Date() } = {}) {
  if (!student) return null;

  const assessments = normalizeAssessments(student, rangeFilter, now);
  const homeworks = (student.homeworks || []).filter((h) => isWithinRange(h.due || h.createdAt, rangeFilter, now));
  const lessonLogs = (student.lessonLogs || []).filter((l) => isWithinRange(l.date, rangeFilter, now));
  const errorRecords = (student.errorRecords || []).filter((e) => isWithinRange(e.date, rangeFilter, now));
  const topicWeightsMap = student.topicWeights || {};

  // --- A) SINAV PERFORMANSI (S) ---
  let examScore = null;
  const comparableGroups = new Set(assessments.map((a) => a.comparableGroup));
  const hasComparabilityCaveat = comparableGroups.size > 1;
  if (assessments.length > 0) {
    const recent = assessments.slice(-3).reverse(); // En yeni ilk
    const weights = ANALYSIS_CONFIG.recentExamWeights.slice(0, recent.length);
    const wSum = weights.reduce((a, b) => a + b, 0);
    examScore = round1(
      recent.reduce((acc, item, idx) => acc + item.scorePct * (weights[idx] / wSum), 0)
    );
  }

  // --- B) SORU HAVUZU (KONU, KAZANIM, ZORLUK, HATA) ---
  const flatQuestions = [];
  const unmappedRecords = [];
  const errorEvents = [];

  for (const a of assessments) {
    if (a.questions.length > 0) {
      for (const q of a.questions) {
        const topic = (q.topic || a.topic || '').trim();
        const outcomeCode = (q.outcomeCode || a.outcomeCode || '').trim();
        const item = {
          date: a.date,
          topic,
          outcomeCode,
          difficulty: q.difficulty || a.difficulty || 'unknown',
          result: q.result || 'wrong',
          count: 1,
        };
        flatQuestions.push(item);
        if (!outcomeCode) {
          unmappedRecords.push({
            id: `${a.id}-${q.id || flatQuestions.length}`,
            source: 'assessment_question',
            assessmentId: a.id,
            title: a.title,
            date: a.date,
            topic: topic || 'Konu belirtilmemiş',
          });
        }
        if (item.result === 'wrong') {
          errorEvents.push({
            date: a.date,
            topic: topic || 'Konu belirtilmemiş',
            outcomeCode: outcomeCode || '',
            difficulty: item.difficulty,
            teacherReason: q.teacherErrorReason || 'unknown',
            studentReason: q.studentErrorReason || 'unknown',
          });
        }
      }
    } else if (a.source === 'assessment' && a.questionCount > 0) {
      const topic = (a.topic || '').trim();
      const outcomeCode = (a.outcomeCode || '').trim();
      if (a.correct > 0) {
        flatQuestions.push({ date: a.date, topic, outcomeCode, difficulty: a.difficulty, result: 'correct', count: a.correct });
      }
      if (a.wrong > 0) {
        flatQuestions.push({ date: a.date, topic, outcomeCode, difficulty: a.difficulty, result: 'wrong', count: a.wrong });
        errorEvents.push({
          date: a.date,
          topic: topic || 'Konu belirtilmemiş',
          outcomeCode: outcomeCode || '',
          difficulty: a.difficulty,
          teacherReason: 'unknown',
          studentReason: 'unknown',
          count: a.wrong,
        });
      }
      if (a.blank > 0) {
        flatQuestions.push({ date: a.date, topic, outcomeCode, difficulty: a.difficulty, result: 'blank', count: a.blank });
      }
      if (!outcomeCode) {
        unmappedRecords.push({
          id: a.id,
          source: 'assessment',
          assessmentId: a.id,
          title: a.title,
          date: a.date,
          topic: topic || 'Konu belirtilmemiş',
        });
      }
    }
  }

  // Bağımsız yanlış nedeni kayıtları
  for (const er of errorRecords) {
    errorEvents.push({
      date: er.date || '',
      topic: er.topic || 'Konu belirtilmemiş',
      outcomeCode: er.outcomeCode || '',
      difficulty: er.difficulty || 'unknown',
      teacherReason: er.teacherReason || 'unknown',
      studentReason: er.studentReason || 'unknown',
      count: 1,
    });
  }

  // --- C) ZORLUK AĞIRLIKLI ANALİZ (ZBP) ---
  const difficultyMetrics = computeDifficultyMetrics(flatQuestions);

  // --- D) KONU VE KAZANIM ANALİZİ ---
  const topicMap = new Map();
  for (const q of flatQuestions) {
    const tName = q.topic || 'Konu Belirtilmemiş';
    if (!topicMap.has(tName)) {
      topicMap.set(tName, {
        topic: tName,
        questions: [],
        dates: new Set(),
        outcomes: new Map(),
      });
    }
    const entry = topicMap.get(tName);
    entry.questions.push(q);
    if (q.date) entry.dates.add(q.date);

    const oKey = q.outcomeCode || 'Kazanım Bilgisi Eksik';
    if (!entry.outcomes.has(oKey)) {
      entry.outcomes.set(oKey, { outcomeCode: oKey, questions: [], dates: new Set() });
    }
    const oEntry = entry.outcomes.get(oKey);
    oEntry.questions.push(q);
    if (q.date) oEntry.dates.add(q.date);
  }

  const topicAnalyses = [];
  for (const [tName, entry] of topicMap.entries()) {
    const dm = computeDifficultyMetrics(entry.questions);
    const total = dm.totalQuestions;
    const correct = entry.questions.filter((q) => q.result === 'correct').reduce((a, q) => a + q.count, 0);
    const wrong = entry.questions.filter((q) => q.result === 'wrong').reduce((a, q) => a + q.count, 0);
    const blank = entry.questions.filter((q) => q.result === 'blank').reduce((a, q) => a + q.count, 0);
    const successRate = dm.rawRate;

    // Tarihe göre önceki vs güncel başarı
    const sortedDates = Array.from(entry.dates).sort(
      (d1, d2) => (parseSafeDate(d1)?.getTime() || 0) - (parseSafeDate(d2)?.getTime() || 0)
    );
    let prevRate = null;
    let currentRate = successRate;
    let deltaPoints = null;
    if (sortedDates.length >= 2) {
      const lastDate = sortedDates[sortedDates.length - 1];
      const earlierQs = entry.questions.filter((q) => q.date && q.date !== lastDate);
      const latestQs = entry.questions.filter((q) => q.date === lastDate);
      const eDm = computeDifficultyMetrics(earlierQs);
      const lDm = computeDifficultyMetrics(latestQs);
      prevRate = eDm.rawRate;
      currentRate = lDm.rawRate;
      if (prevRate !== null && currentRate !== null) {
        deltaPoints = round1(currentRate - prevRate);
      }
    }

    const topicErrors = errorEvents.filter((e) => e.topic === tName);
    const repeatErrorRate =
      total > 0 && topicErrors.length > 0
        ? clamp100(round1((topicErrors.reduce((a, e) => a + (e.count || 1), 0) / total) * 100))
        : null;

    const customW = topicWeightsMap[tName] || {};
    const priority = computeStudyPriority({
      successRate,
      foundationWeight:
        customW.foundation !== undefined ? customW.foundation : ANALYSIS_CONFIG.defaultTopicWeights.foundation,
      examWeight: customW.exam !== undefined ? customW.exam : ANALYSIS_CONFIG.defaultTopicWeights.exam,
      repeatErrorRate,
    });

    const outcomes = Array.from(entry.outcomes.values()).map((o) => {
      const odm = computeDifficultyMetrics(o.questions);
      return {
        outcomeCode: o.outcomeCode,
        isMissingOutcome: o.outcomeCode === 'Kazanım Bilgisi Eksik',
        total: odm.totalQuestions,
        correct: o.questions.filter((q) => q.result === 'correct').reduce((a, q) => a + q.count, 0),
        wrong: o.questions.filter((q) => q.result === 'wrong').reduce((a, q) => a + q.count, 0),
        blank: o.questions.filter((q) => q.result === 'blank').reduce((a, q) => a + q.count, 0),
        successRate: odm.rawRate,
        zbp: odm.zbp,
        confidence: evaluateConfidence(odm.totalQuestions, o.dates.size),
      };
    });

    topicAnalyses.push({
      topic: tName,
      total,
      correct,
      wrong,
      blank,
      successRate,
      zbp: dm.zbp,
      lastStudyDate: sortedDates[sortedDates.length - 1] || null,
      prevRate,
      currentRate,
      deltaPoints,
      confidence: evaluateConfidence(total, sortedDates.length),
      priority,
      outcomes,
    });
  }

  // Çalışma önceliğine göre azalan sırala
  topicAnalyses.sort((a, b) => (b.priority.score ?? -1) - (a.priority.score ?? -1));

  // Konu ve kazanım başarısı (K)
  const validTopicsForK = topicAnalyses.filter((t) => t.successRate !== null);
  const topicMasteryScore =
    validTopicsForK.length > 0
      ? round1(
          validTopicsForK.reduce((acc, t) => acc + t.successRate * t.total, 0) /
            validTopicsForK.reduce((acc, t) => acc + t.total, 0)
        )
      : null;

  // --- E) ÖDEV PERFORMANSI (O: Tamamlanma + Zamanında + Doğruluk Ayrı) ---
  let homeworkScore = null;
  let hwCompletionRate = null;
  let hwOnTimeRate = null;
  let hwAccuracyRate = null;
  if (homeworks.length > 0) {
    const completed = homeworks.filter((h) => h.status === 'Tamamlandı');
    hwCompletionRate = round1((completed.length / homeworks.length) * 100);

    const onTimeTagged = completed.filter((h) => typeof h.onTime === 'boolean');
    hwOnTimeRate =
      onTimeTagged.length > 0
        ? round1((onTimeTagged.filter((h) => h.onTime).length / onTimeTagged.length) * 100)
        : null;

    const accuracyTagged = completed.filter(
      (h) => h.accuracy !== undefined && h.accuracy !== null && !Number.isNaN(Number(h.accuracy))
    );
    hwAccuracyRate =
      accuracyTagged.length > 0
        ? round1(accuracyTagged.reduce((a, h) => a + clamp100(Number(h.accuracy)), 0) / accuracyTagged.length)
        : null;

    // Ağırlık: Tamamlanma %50, Doğruluk %35, Zamanında %15 (eksikse normalize)
    const parts = [
      { v: hwCompletionRate, w: 0.50 },
      { v: hwAccuracyRate, w: 0.35 },
      { v: hwOnTimeRate, w: 0.15 },
    ].filter((p) => p.v !== null);
    const wTotal = parts.reduce((a, p) => a + p.w, 0);
    homeworkScore = round1(parts.reduce((a, p) => a + p.v * (p.w / wTotal), 0));
  }

  // --- F) DERS KATILIMI (D) ---
  const attScores = lessonLogs
    .map((l) => attendanceToScore(l.attendanceScore ?? l.attendance))
    .filter((v) => v !== null);
  const attendanceScore =
    attScores.length > 0 ? round1(attScores.reduce((a, b) => a + b, 0) / attScores.length) : null;

  // --- G) GELİŞİM PERFORMANSI (G) & TREND (Son 3 karşılaştırılabilir ölçüm) ---
  let growthScore = null;
  let growthDeltaPoints = null;
  let trendSignal = 'insufficient'; // 'rising' | 'falling' | 'stable' | 'insufficient'
  let trendMessage = 'Gelişim eğilimi için en az 3 karşılaştırılabilir ölçüm gereklidir.';

  if (assessments.length >= 2) {
    const first = assessments[0].scorePct;
    const last = assessments[assessments.length - 1].scorePct;
    growthDeltaPoints = round1(last - first);
    // 0–100 ölçeğine dönüştür: 0 değişim = 70 puan, +15 yüzde puan = 100, -35 yüzde puan = 0
    growthScore = clamp100(round1(70 + growthDeltaPoints * 2));
  }

  if (assessments.length >= 3) {
    const last3 = assessments.slice(-3);
    const sameGroup = new Set(last3.map((x) => x.comparableGroup)).size === 1;
    const d1 = last3[1].scorePct - last3[0].scorePct;
    const d2 = last3[2].scorePct - last3[1].scorePct;
    const net3 = round1(last3[2].scorePct - last3[0].scorePct);
    if (d1 > 0 && d2 > 0) {
      trendSignal = 'rising';
      trendMessage = `Son 3 ölçümde ardışık yükseliş (+${net3} yüzde puan)${sameGroup ? '' : ' — farklı sınav türleri içerir'}.`;
    } else if (d1 < 0 && d2 < 0) {
      trendSignal = 'falling';
      trendMessage = `Son 3 ölçümde ardışık düşüş (${net3} yüzde puan)${sameGroup ? '' : ' — farklı sınav türleri içerir'}.`;
    } else {
      trendSignal = 'stable';
      trendMessage = `Son 3 ölçümde dalgalı/dengeli seyir (${net3 >= 0 ? '+' : ''}${net3} yüzde puan).`;
    }
  }

  // --- H) AKADEMİK BAŞARI ENDEKSİ (HBE = 0.35S + 0.25K + 0.20O + 0.10D + 0.10G) ---
  const hbeComponents = [
    { key: 'S', label: 'Sınav Performansı', value: examScore, baseWeight: ANALYSIS_CONFIG.hbeWeights.S },
    { key: 'K', label: 'Konu & Kazanım Başarısı', value: topicMasteryScore, baseWeight: ANALYSIS_CONFIG.hbeWeights.K },
    { key: 'O', label: 'Ödev Performansı', value: homeworkScore, baseWeight: ANALYSIS_CONFIG.hbeWeights.O },
    { key: 'D', label: 'Ders Katılımı', value: attendanceScore, baseWeight: ANALYSIS_CONFIG.hbeWeights.D },
    { key: 'G', label: 'Gelişim Performansı', value: growthScore, baseWeight: ANALYSIS_CONFIG.hbeWeights.G },
  ];

  const activeHbeParts = hbeComponents.filter((c) => c.value !== null);
  const missingHbeParts = hbeComponents.filter((c) => c.value === null).map((c) => c.label);
  const coverageRatio = round1(activeHbeParts.reduce((a, c) => a + c.baseWeight, 0) * 100);

  let hbe = null;
  if (activeHbeParts.length > 0) {
    const wSum = activeHbeParts.reduce((a, c) => a + c.baseWeight, 0);
    hbe = clamp100(round1(activeHbeParts.reduce((acc, c) => acc + c.value * (c.baseWeight / wSum), 0)));
  }

  const hbeLowConfidence = hbe !== null && (coverageRatio < 60 || activeHbeParts.length <= 2);
  const successLevel = getSuccessLevel(hbe);

  // --- I) YANLIŞ NEDENİ ANALİZİ ---
  const teacherReasonCounts = {};
  const studentReasonCounts = {};
  const topicErrorBreakdown = {};
  let totalErrorCount = 0;
  let last30ErrorCount = 0;
  let prev30ErrorCount = 0;

  for (const ev of errorEvents) {
    const c = ev.count || 1;
    totalErrorCount += c;
    const tKey = ERROR_REASON_LABELS[ev.teacherReason] ? ev.teacherReason : 'unknown';
    const sKey = ERROR_REASON_LABELS[ev.studentReason] ? ev.studentReason : 'unknown';
    teacherReasonCounts[tKey] = (teacherReasonCounts[tKey] || 0) + c;
    studentReasonCounts[sKey] = (studentReasonCounts[sKey] || 0) + c;

    if (!topicErrorBreakdown[ev.topic]) topicErrorBreakdown[ev.topic] = {};
    topicErrorBreakdown[ev.topic][tKey] = (topicErrorBreakdown[ev.topic][tKey] || 0) + c;

    const dObj = parseSafeDate(ev.date);
    if (dObj) {
      const days = (now.getTime() - dObj.getTime()) / (1000 * 60 * 60 * 24);
      if (days <= 30 && days >= -1) last30ErrorCount += c;
      else if (days > 30 && days <= 60) prev30ErrorCount += c;
    }
  }

  const errorDistribution = ERROR_REASONS.map((r) => ({
    id: r.id,
    label: r.label,
    teacherCount: teacherReasonCounts[r.id] || 0,
    studentCount: studentReasonCounts[r.id] || 0,
    teacherPct: totalErrorCount > 0 ? round1(((teacherReasonCounts[r.id] || 0) / totalErrorCount) * 100) : 0,
  })).filter((r) => r.teacherCount > 0 || r.studentCount > 0);

  const sortedTeacherErrors = [...errorDistribution].sort((a, b) => b.teacherCount - a.teacherCount);
  const topErrorReason = sortedTeacherErrors.find((e) => e.id !== 'unknown') || sortedTeacherErrors[0] || null;

  // --- J) ERKEN UYARI SİSTEMİ (Veri Dayanaklı & Tekilleştirilmiş) ---
  const alerts = [];
  const pushAlert = (alertKey, severity, title, evidence) => {
    alerts.push({
      id: `${student.code}:${alertKey}`,
      studentCode: student.code,
      studentName: student.name,
      alertKey,
      severity, // critical | high | medium | info
      title,
      evidence,
    });
  };

  if (trendSignal === 'falling') {
    pushAlert('consecutive_drop_3', 'critical', 'Son 3 ölçümde ardışık başarı düşüşü', trendMessage);
  }
  if (difficultyMetrics.easyVsHardGap.detected) {
    pushAlert('easy_vs_hard_gap', 'high', 'Zor sorularda belirgin başarı düşüşü', difficultyMetrics.easyVsHardGap.message);
  }
  if (hwCompletionRate !== null && hwCompletionRate < 60 && homeworks.length >= 2) {
    pushAlert(
      'low_homework_completion',
      'high',
      'Ödev tamamlama oranı düşük',
      `${homeworks.length} ödevin yalnızca ${formatPctWithSuffix(hwCompletionRate)} tamamlandı.`
    );
  }

  // Aynı konuda tekrar eden işlem hatası
  for (const [tName, counts] of Object.entries(topicErrorBreakdown)) {
    if ((counts.calculation_error || 0) >= 3) {
      pushAlert(
        `calc_err_${tName}`,
        'medium',
        `"${tName}" konusunda tekrarlanan işlem hatası`,
        `Bu konuda ${counts.calculation_error} kez işlem hatası kaydedildi.`
      );
    }
  }

  // Uzun süredir sınav veya ders kaydı yoksa
  const latestAssessmentDate = assessments.length > 0 ? assessments[assessments.length - 1].dateObj : null;
  if (latestAssessmentDate) {
    const daysSinceExam = Math.floor((now.getTime() - latestAssessmentDate.getTime()) / (1000 * 60 * 60 * 24));
    if (daysSinceExam > ANALYSIS_CONFIG.inactivityDays.examWarning) {
      pushAlert(
        'stale_exam_record',
        'medium',
        'Uzun süredir sınav kaydı girilmedi',
        `Son sınav kaydının üzerinden ${daysSinceExam} gün geçti.`
      );
    }
  }
  const sortedLogs = [...lessonLogs].sort(
    (a, b) => (parseSafeDate(b.date)?.getTime() || 0) - (parseSafeDate(a.date)?.getTime() || 0)
  );
  const latestLogDate = sortedLogs.length > 0 ? parseSafeDate(sortedLogs[0].date) : null;
  if (latestLogDate) {
    const daysSinceLesson = Math.floor((now.getTime() - latestLogDate.getTime()) / (1000 * 60 * 60 * 24));
    if (daysSinceLesson > ANALYSIS_CONFIG.inactivityDays.lessonWarning) {
      pushAlert(
        'stale_lesson_record',
        'medium',
        'Uzun süredir ders kaydı bulunmuyor',
        `Son ders kaydının üzerinden ${daysSinceLesson} gün geçti.`
      );
    }
  }

  const severityRank = { critical: 0, high: 1, medium: 2, info: 3 };
  alerts.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);

  // Güçlü ve destek gereken konular (yalnızca gerçek verisi olanlar!)
  const strongTopics = topicAnalyses.filter((t) => t.successRate !== null && t.successRate >= 80);
  const weakTopics = topicAnalyses.filter((t) => t.successRate !== null && t.successRate < 70);

  // Önbellek parmak izi (yeni veri eklendiğinde AI rapor güncelliğini kontrol eder)
  const dataFingerprint = [
    student.code,
    assessments.length,
    assessments.map((a) => `${a.id}:${a.scorePct}`).join(','),
    homeworks.length,
    hwCompletionRate ?? 'na',
    lessonLogs.length,
    totalErrorCount,
  ].join('|');

  // Genel analiz güven düzeyi: soru verisi + sınav sayısı + ödev + ders kaydı birlikte değerlendirilir
  const distinctExamDates = new Set(assessments.map((a) => a.date).filter(Boolean)).size;
  let overallConfidence;
  if (difficultyMetrics.totalQuestions > 0) {
    overallConfidence = evaluateConfidence(difficultyMetrics.totalQuestions, distinctExamDates);
  } else if (assessments.length > 0 || homeworks.length > 0 || lessonLogs.length > 0) {
    const examScorePts = Math.min(50, assessments.length * 14);
    const hwPts = Math.min(25, homeworks.length * 8);
    const logPts = Math.min(25, lessonLogs.length * 8);
    const pct = Math.min(100, examScorePts + hwPts + logPts);
    if (assessments.length >= 3 || pct >= 70) {
      overallConfidence = {
        level: 'higher',
        label: `Yüksek güven (%${pct})`,
        warning: `${assessments.length} sınav, ${homeworks.length} ödev ve ${lessonLogs.length} ders kaydına dayalı güvenilir profil.`,
        isLow: false,
      };
    } else if (assessments.length >= 1 || pct >= 40) {
      overallConfidence = {
        level: 'medium',
        label: `Orta güven (%${pct})`,
        warning: `${assessments.length} sınav, ${homeworks.length} ödev ve ${lessonLogs.length} ders kaydı mevcut; soru bazlı detay eklendikçe kesinlik artar.`,
        isLow: false,
      };
    } else {
      overallConfidence = {
        level: 'low',
        label: `Düşük güven (%${pct})`,
        warning: 'Henüz sınav kaydı bulunmuyor; yalnızca ödev/ders kayıtları üzerinden ön değerlendirme yapıldı.',
        isLow: true,
      };
    }
  } else {
    overallConfidence = evaluateConfidence(0, 0);
  }

  // Son işlenen gerçek konu (ders planı ve ödev önerisinde jenerik metin yerine kullanılır)
  const latestRealTopic =
    topicAnalyses.find((t) => t.topic !== 'Konu Belirtilmemiş')?.topic ||
    sortedLogs[0]?.topicSummary ||
    (student.topics || []).find((t) => t.title)?.title ||
    '';

  return {
    studentCode: student.code,
    studentName: student.name,
    grade: normalizeGradeLabel(student.grade || ''),
    parentName: student.parentName || '',
    parentTitle: student.parentTitle || '',
    parentPhone: student.parentPhone || '',
    latestRealTopic,
    hbe,
    hbeLowConfidence,
    coverageRatio,
    hbeComponents,
    missingHbeParts,
    successLevel,
    overallConfidence,
    examScore,
    topicMasteryScore,
    homework: {
      score: homeworkScore,
      total: homeworks.length,
      completionRate: hwCompletionRate,
      onTimeRate: hwOnTimeRate,
      accuracyRate: hwAccuracyRate,
    },
    attendanceScore,
    growth: {
      score: growthScore,
      deltaPoints: growthDeltaPoints,
      trendSignal,
      trendMessage,
      hasComparabilityCaveat,
    },
    difficultyMetrics,
    topicAnalyses,
    strongTopics,
    weakTopics,
    unmappedRecords,
    assessments,
    errorAnalysis: {
      totalErrorCount,
      last30ErrorCount,
      prev30ErrorCount,
      distribution: errorDistribution,
      topErrorReason,
      topicErrorBreakdown,
    },
    alerts,
    dataFingerprint,
    hasAnyData: activeHbeParts.length > 0 || difficultyMetrics.totalQuestions > 0 || totalErrorCount > 0,
  };
}

/* ============================================================================
 * 6) GENEL ANALİZ DASHBOARD ÖZETİ (TÜM ÖĞRENCİLER)
 * ============================================================================ */
export function analyzeCohort(students = [], options = {}) {
  const activeList = (students || []).filter((s) => !s.archived);
  const profiles = activeList.map((s) => analyzeStudent(s, options)).filter(Boolean);

  const withHbe = profiles.filter((p) => p.hbe !== null);
  const withExams = profiles.filter((p) => p.assessments.length > 0);
  const avgHbe =
    withHbe.length > 0 ? round1(withHbe.reduce((a, p) => a + p.hbe, 0) / withHbe.length) : null;

  const risingCount = profiles.filter((p) => p.growth.trendSignal === 'rising').length;

  // Destek gereken ve öncelikli takip edilen öğrenciler birebir aynı kritere bağlıdır
  const needsSupportProfiles = profiles.filter(
    (p) => (p.hbe !== null && p.hbe < 65) || p.growth.trendSignal === 'falling' || p.alerts.length > 0
  );
  const supportNeededCount = needsSupportProfiles.length;

  const withHw = profiles.filter((p) => p.homework.completionRate !== null);
  const avgHwCompletion =
    withHw.length > 0
      ? round1(withHw.reduce((a, p) => a + p.homework.completionRate, 0) / withHw.length)
      : null;

  const withDelta = profiles.filter((p) => p.growth.deltaPoints !== null);
  const avgDeltaPoints =
    withDelta.length > 0
      ? round1(withDelta.reduce((a, p) => a + p.growth.deltaPoints, 0) / withDelta.length)
      : null;

  // Konu bazlı genel özet
  const globalTopics = new Map();
  for (const p of profiles) {
    for (const t of p.topicAnalyses) {
      if (t.topic === 'Konu Belirtilmemiş') continue;
      if (!globalTopics.has(t.topic)) {
        globalTopics.set(t.topic, { topic: t.topic, correct: 0, total: 0, students: 0 });
      }
      const g = globalTopics.get(t.topic);
      g.correct += t.correct;
      g.total += t.total;
      g.students += 1;
    }
  }
  const topicLeaderboard = Array.from(globalTopics.values())
    .filter((g) => g.total > 0)
    .map((g) => ({
      ...g,
      successRate: round1((g.correct / g.total) * 100),
      confidence: evaluateConfidence(g.total, g.students),
    }));

  const hardestTopics = [...topicLeaderboard].sort((a, b) => a.successRate - b.successRate).slice(0, 5);
  const strongestTopics = [...topicLeaderboard].sort((a, b) => b.successRate - a.successRate).slice(0, 5);

  // Tüm erken uyarılar
  const allAlerts = profiles.flatMap((p) => p.alerts);
  const severityRank = { critical: 0, high: 1, medium: 2, info: 3 };
  allAlerts.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);

  // Öncelikli takip edilmesi gereken öğrenciler (Destek Gereken KPI ile %100 tutarlı)
  const priorityStudents = [...needsSupportProfiles]
    .sort((a, b) => {
      const aCrit = a.alerts.some((al) => al.severity === 'critical') ? 1 : 0;
      const bCrit = b.alerts.some((al) => al.severity === 'critical') ? 1 : 0;
      if (bCrit !== aCrit) return bCrit - aCrit;
      return (a.hbe ?? 999) - (b.hbe ?? 999);
    })
    .slice(0, 8);

  return {
    totalStudents: activeList.length,
    measuredStudents: withExams.length,
    avgHbe,
    risingCount,
    supportNeededCount,
    avgHwCompletion,
    avgDeltaPoints,
    profiles,
    hardestTopics,
    strongestTopics,
    allAlerts,
    priorityStudents,
  };
}

/**
 * Gemini'ye gönderilecek kimliksizleştirilmiş (PII içermeyen) akademik özet.
 */
export function buildAnonymizedAiPayload(profile) {
  if (!profile) return null;
  return {
    grade: profile.grade || 'Belirtilmemiş',
    hbe: profile.hbe,
    hbeLowConfidence: profile.hbeLowConfidence,
    coverageRatioPct: profile.coverageRatio,
    successLevel: profile.successLevel.teacherLabel,
    overallConfidence: profile.overallConfidence.label,
    examScore: profile.examScore,
    topicMasteryScore: profile.topicMasteryScore,
    homework: profile.homework,
    attendanceScore: profile.attendanceScore,
    growth: profile.growth,
    difficulty: {
      rawRate: profile.difficultyMetrics.rawRate,
      zbp: profile.difficultyMetrics.zbp,
      unknownCount: profile.difficultyMetrics.unknownCount,
      easyVsHardGap: profile.difficultyMetrics.easyVsHardGap.detected
        ? profile.difficultyMetrics.easyVsHardGap.message
        : null,
    },
    topPriorityTopics: profile.topicAnalyses.slice(0, 5).map((t) => ({
      topic: t.topic,
      solved: t.total,
      successRate: t.successRate,
      zbp: t.zbp,
      priorityScore: t.priority.score,
      confidence: t.confidence.label,
    })),
    strongTopics: profile.strongTopics.slice(0, 5).map((t) => ({
      topic: t.topic,
      solved: t.total,
      successRate: t.successRate,
    })),
    errorReasons: profile.errorAnalysis.distribution.map((e) => ({
      reason: e.label,
      teacherCount: e.teacherCount,
      studentCount: e.studentCount,
      pct: e.teacherPct,
    })),
    alerts: profile.alerts.map((a) => ({ severity: a.severity, title: a.title, evidence: a.evidence })),
  };
}

/* ============================================================================
 * 7) ANASAYFA HIZLI ANALİZ & KİŞİYE ÖZEL SİHİRBAZ MOTORU (ORTAK ÇEKİRDEK)
 * ============================================================================ */
export const ANALYSIS_TYPES = [
  { id: 'student_success', label: 'Öğrenci Başarı Analizi' },
  { id: 'topic_gap', label: 'Konu Bazlı Eksiklik Analizi' },
  { id: 'outcome_analysis', label: 'Kazanım Analizi' },
  { id: 'exam_analysis', label: 'Sınav ve Deneme Analizi' },
  { id: 'dyb_analysis', label: 'Doğru-Yanlış-Boş Analizi' },
  { id: 'difficulty_analysis', label: 'Soru Zorluk Seviyesi Analizi' },
  { id: 'error_reason_analysis', label: 'Yanlış Nedeni Analizi' },
  { id: 'growth_analysis', label: 'Zaman İçerisindeki Gelişim Analizi' },
  { id: 'lgs_readiness', label: 'LGS Hazırlık Durum Analizi' },
];

export const WIZARD_SCOPES = [
  { id: 'general_math', label: 'Genel Matematik Analizi' },
  { id: 'unit', label: 'Belirli Bir Ünite Analizi' },
  { id: 'topic', label: 'Belirli Bir Konu Analizi' },
  { id: 'outcome', label: 'Kazanım Bazlı Analiz' },
  { id: 'last_exam', label: 'Son Sınav Analizi' },
  { id: 'lgs_general', label: 'LGS Genel Hazırlık Analizi' },
  { id: 'date_range', label: 'Belirli Tarih Aralığında Gelişim Analizi' },
];

/**
 * Hızlı Analiz: Öğretmenin veya kullanıcının girdiği somut soru/zorluk/önceki ölçüm
 * verilerinden deterministik sonuç üretir. Veri yoksa tahmin yapmaz.
 */
export function runQuickAnalysis({
  analysisType = 'student_success',
  grade = '8. Sınıf',
  topic = '',
  outcomeCode = '',
  questionCount = 0,
  correct = 0,
  wrong = 0,
  blank = 0,
  difficultyBreakdown = null, // { easy: { total, correct }, medium: ..., hard: ..., very_hard: ... }
  prevScorePct = null,
  errorReason = 'unknown',
  studentProfile = null,
} = {}) {
  const total = Number(questionCount || 0);
  const c = Number(correct || 0);
  const w = Number(wrong || 0);
  const b = Number(blank || 0);

  if (total <= 0) {
    return {
      valid: false,
      error: 'Soru sayısı en az 1 olmalıdır.',
    };
  }
  if (c + w + b !== total) {
    return {
      valid: false,
      error: `Doğru (${c}) + Yanlış (${w}) + Boş (${b}) = ${c + w + b}, soru sayısı (${total}) ile uyuşmuyor.`,
    };
  }

  const successPct = round1((c / total) * 100);
  const wrongPct = round1((w / total) * 100);
  const blankPct = round1((b / total) * 100);
  // LGS/TYT 3 yanlış 1 doğru götürür neti (bilgi amaçlı, ham başarı ayrıca gösterilir)
  const net3to1 = round2(c - w / 3);

  // Zorluk kırılımı (girilmişse ZBP hesapla, girilmemişse zorluk bilinmiyor de)
  const flatQ = [];
  let diffSumTotal = 0;
  if (difficultyBreakdown && typeof difficultyBreakdown === 'object') {
    for (const lvl of ['easy', 'medium', 'hard', 'very_hard']) {
      const row = difficultyBreakdown[lvl];
      const dt = Number(row?.total || 0);
      const dc = Math.min(dt, Number(row?.correct || 0));
      if (dt > 0) {
        diffSumTotal += dt;
        if (dc > 0) flatQ.push({ difficulty: lvl, result: 'correct', count: dc });
        if (dt - dc > 0) flatQ.push({ difficulty: lvl, result: 'wrong', count: dt - dc });
      }
    }
  }
  if (diffSumTotal < total) {
    const remTotal = total - diffSumTotal;
    const remCorrect = Math.max(0, Math.min(remTotal, c - flatQ.filter((q) => q.result === 'correct').reduce((a, q) => a + q.count, 0)));
    if (remCorrect > 0) flatQ.push({ difficulty: 'unknown', result: 'correct', count: remCorrect });
    if (remTotal - remCorrect > 0) flatQ.push({ difficulty: 'unknown', result: 'wrong', count: remTotal - remCorrect });
  }

  const difficultyMetrics = computeDifficultyMetrics(flatQ);
  const confidence = evaluateConfidence(total, 1);
  const level = getSuccessLevel(successPct);

  // Önceki ölçüm karşılaştırması
  const hasPrev = prevScorePct !== null && prevScorePct !== '' && !Number.isNaN(Number(prevScorePct));
  const comparison = hasPrev
    ? compareTwoResults(
        { label: 'Önceki Ölçüm', pct: Number(prevScorePct) },
        { label: 'Güncel Ölçüm', pct: successPct }
      )
    : null;

  // Güçlü yönler, eksiklikler, öncelikli çalışma alanları ve öğretmen önerileri (yalnızca gerçek veriden!)
  const strengths = [];
  const weaknesses = [];
  const priorityAreas = [];
  const teacherRecommendations = [];

  if (successPct >= 80) {
    strengths.push(`${topic || 'Genel ölçüm'} alanında %${successPct} başarı (${c}/${total} doğru).`);
  } else if (successPct < 70) {
    weaknesses.push(`${topic || 'Ölçülen alan'} başarısı %${successPct} (${w} yanlış, ${b} boş).`);
    priorityAreas.push(topic ? `${topic}${outcomeCode ? ` (${outcomeCode})` : ''}` : 'Konu eşleştirmesi yapılmalı');
  }

  if (blankPct >= 20) {
    weaknesses.push(`Boş bırakma oranı yüksek (%${blankPct} — ${b} soru).`);
    teacherRecommendations.push('Boş bırakılan soruların bilgi eksikliği mi yoksa zaman/çekince kaynaklı mı olduğu derste incelenmeli.');
  }
  if (difficultyMetrics.easyVsHardGap.detected) {
    weaknesses.push(difficultyMetrics.easyVsHardGap.message);
    teacherRecommendations.push('Temel kavrama mevcut; yeni nesil ve çok adımlı zor soru çözüm stratejilerine geçiş yapılmalı.');
  }
  if (errorReason && errorReason !== 'unknown' && w > 0) {
    const rLabel = ERROR_REASON_LABELS[errorReason] || errorReason;
    weaknesses.push(`Belirtilen baskın hata nedeni: ${rLabel}.`);
    teacherRecommendations.push(`${rLabel} kaynaklı yanlışları azaltmak için hedefe yönelik 10 dakikalık hata analizi çalışması eklenmeli.`);
  }
  if (comparison) {
    if (comparison.deltaPoints > 0) {
      strengths.push(`Önceki ölçüme göre +${comparison.deltaPoints} yüzde puan artış.`);
    } else if (comparison.deltaPoints < 0) {
      weaknesses.push(`Önceki ölçüme göre ${comparison.deltaPoints} yüzde puan gerileme.`);
      teacherRecommendations.push('Gerileme görülen kazanımlarda kısa teşhis sorusuyla temel kavram kontrolü yapılmalı.');
    }
  }
  if (confidence.isLow) {
    teacherRecommendations.push(confidence.warning);
  }
  if (studentProfile?.topicAnalyses?.length > 0 && priorityAreas.length === 0) {
    const topWeak = studentProfile.topicAnalyses.filter((t) => t.successRate < 75).slice(0, 3);
    topWeak.forEach((t) => priorityAreas.push(`${t.topic} (ÖP: ${t.priority.score ?? '-'}/100)`));
  }

  return {
    valid: true,
    analysisType,
    grade,
    topic: topic.trim() || 'Belirtilmemiş',
    outcomeCode: outcomeCode.trim() || '',
    questionCount: total,
    correct: c,
    wrong: w,
    blank: b,
    successPct,
    wrongPct,
    blankPct,
    net3to1,
    difficultyMetrics,
    confidence,
    level,
    comparison,
    errorReason: ERROR_REASON_LABELS[errorReason] || 'Nedeni bilinmiyor',
    strengths,
    weaknesses,
    priorityAreas,
    teacherRecommendations,
  };
}

/**
 * İki ölçüm veya iki konu arasındaki yüzde puan farkını hesaplar.
 */
export function compareTwoResults(first, second) {
  if (!first || !second) return null;
  const p1 = Number(first.pct);
  const p2 = Number(second.pct);
  if (Number.isNaN(p1) || Number.isNaN(p2)) return null;
  const deltaPoints = round1(p2 - p1);
  const direction = deltaPoints > 0 ? 'up' : deltaPoints < 0 ? 'down' : 'flat';
  const summary =
    deltaPoints > 0
      ? `${first.label} (%${p1}) → ${second.label} (%${p2}): +${deltaPoints} yüzde puanlık gelişim.`
      : deltaPoints < 0
        ? `${first.label} (%${p1}) → ${second.label} (%${p2}): ${deltaPoints} yüzde puanlık gerileme.`
        : `${first.label} (%${p1}) → ${second.label} (%${p2}): Değişim yok (0 yüzde puan).`;
  return {
    firstLabel: first.label,
    firstPct: round1(p1),
    secondLabel: second.label,
    secondPct: round1(p2),
    deltaPoints,
    direction,
    summary,
  };
}

/**
 * Kişiye Özel Analiz Sihirbazı Adım 4: Otomatik Veri Kontrolü.
 */
export function runDataReadinessCheck(student, profile, now = new Date()) {
  const assessments = profile?.assessments || [];
  const totalQ = profile?.difficultyMetrics?.totalQuestions || 0;
  const hasTopicMapping = (profile?.topicAnalyses || []).some((t) => t.topic !== 'Konu Belirtilmemiş');
  const hasOutcomeInfo = (profile?.topicAnalyses || []).some((t) =>
    (t.outcomes || []).some((o) => !o.isMissingOutcome)
  );
  const hasPrevMeasurement = assessments.length >= 2;
  const latestDate = assessments.length > 0 ? assessments[assessments.length - 1].dateObj : null;
  const isRecent = latestDate
    ? (now.getTime() - latestDate.getTime()) / (1000 * 60 * 60 * 24) <= 21
    : false;

  const checks = [
    { id: 'exams', label: 'Sınav / ölçüm kaydı bulunuyor mu?', ok: assessments.length > 0, detail: assessments.length > 0 ? `${assessments.length} kayıt mevcut` : 'Sınav kaydı yok' },
    { id: 'questions', label: 'Yeterli soru verisi var mı? (≥10 soru)', ok: totalQ >= 10, detail: `${totalQ} soru kayıtlı` },
    { id: 'topics', label: 'Konu eşleştirmesi yapılmış mı?', ok: hasTopicMapping, detail: hasTopicMapping ? `${profile.topicAnalyses.length} konu eşli` : 'Konu bilgisi eksik' },
    { id: 'outcomes', label: 'Kazanım bilgileri mevcut mu?', ok: hasOutcomeInfo, detail: hasOutcomeInfo ? 'Kazanım kodları mevcut' : 'Kazanım bilgisi eksik' },
    { id: 'prev', label: 'Önceki ölçüm (karşılaştırma) bulunuyor mu?', ok: hasPrevMeasurement, detail: hasPrevMeasurement ? 'Karşılaştırma yapılabilir' : 'En az 2 ölçüm gerekli' },
    { id: 'recent', label: 'Veriler güncel mi? (Son 21 gün)', ok: isRecent, detail: isRecent ? 'Güncel' : 'Son 21 günde yeni ölçüm yok' },
  ];

  const unavailableAnalyses = [];
  if (assessments.length === 0) unavailableAnalyses.push('Sınav ve gelişim trend analizi');
  if (!hasTopicMapping) unavailableAnalyses.push('Konu bazlı öncelik sıralaması');
  if (!hasOutcomeInfo) unavailableAnalyses.push('Kazanım bazlı alt kırılım');
  if (!profile?.difficultyMetrics?.hasDifficultyData) unavailableAnalyses.push('Zorluk ağırlıklı puan (ZBP)');
  if ((profile?.errorAnalysis?.totalErrorCount || 0) === 0) unavailableAnalyses.push('Tekrarlayan yanlış nedeni dağılımı');

  const readyScore = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100);
  return {
    checks,
    readyScore,
    isLimited: readyScore < 50,
    unavailableAnalyses,
  };
}

/**
 * Kişiye Özel Çalışma Programı (Öğrencinin planlı ders günleriyle çakışmaz).
 */
export function buildPersonalizedStudyPlan(profile, student, options = {}) {
  const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
  // Öğrencinin planlı ders günlerini tespit et ki çalışma planı o günlere ağır yük bindirmesin
  const busyDays = new Set();
  for (const ls of student?.plannedLessons || []) {
    const d = parseSafeDate(ls.date);
    if (d) {
      const idx = (d.getDay() + 6) % 7;
      busyDays.add(days[idx]);
    }
  }

  const weakOrPriority = (profile?.topicAnalyses || []).filter((t) => t.topic !== 'Konu Belirtilmemiş').slice(0, 4);
  const selectedTopics = Array.isArray(options.selectedTopics) && options.selectedTopics.length > 0
    ? options.selectedTopics
    : weakOrPriority.map((t) => t.topic);

  const isStarterPlan = !profile?.hasAnyData || selectedTopics.length === 0;
  const hbe = profile?.hbe;

  // Gerçek seviyeye göre günlük soru ve zorluk dağılımı
  const dailyMinutes = isStarterPlan ? 35 : hbe !== null && hbe < 65 ? 45 : hbe !== null && hbe >= 85 ? 50 : 40;
  const dailyQuestions = isStarterPlan ? 15 : hbe !== null && hbe < 65 ? 18 : hbe !== null && hbe >= 85 ? 25 : 20;
  const difficultyMix =
    isStarterPlan || (hbe !== null && hbe < 65)
      ? { easy: 50, medium: 35, hard: 15 }
      : hbe !== null && hbe >= 85
        ? { easy: 15, medium: 40, hard: 45 }
        : { easy: 30, medium: 45, hard: 25 };

  const targetOutcomes = [];
  for (const t of weakOrPriority) {
    for (const o of t.outcomes || []) {
      if (!o.isMissingOutcome && (o.successRate === null || o.successRate < 80)) {
        targetOutcomes.push(`${t.topic} (${o.outcomeCode})`);
      }
    }
  }

  const retestDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const scheduleDays = days.map((day, i) => {
    const isLessonDay = busyDays.has(day);
    const topicPick = selectedTopics[i % Math.max(1, selectedTopics.length)] || 'Temel Matematik Tekrarı';
    if (day === 'Pazar') {
      return {
        day,
        isLessonDay,
        focus: 'Haftalık Mini Değerlendirme & Hata Defteri Tekrarı',
        minutes: 30,
        questions: 12,
      };
    }
    if (isLessonDay) {
      return {
        day,
        isLessonDay: true,
        focus: `Özel Ders Günü — 15 dk Ders Öncesi Hazırlık (${topicPick})`,
        minutes: 15,
        questions: 5,
      };
    }
    return {
      day,
      isLessonDay: false,
      focus: i % 2 === 0 ? `${topicPick} — Konu Tekrarı + Temel/Orta Soru` : `${topicPick} — Pekiştirme & Yeni Nesil Soru`,
      minutes: dailyMinutes,
      questions: dailyQuestions,
    };
  });

  return {
    isStarterPlan,
    starterNotice: isStarterPlan
      ? 'Yeterli ölçüm verisi bulunmadığı için kesin yük yerine öğretmenin düzenleyebileceği başlangıç planı oluşturuldu.'
      : '',
    priorityTopics: selectedTopics.length > 0 ? selectedTopics : ['Ön değerlendirme ile belirlenecek'],
    targetOutcomes: targetOutcomes.slice(0, 6),
    dailyMinutes,
    dailyQuestions,
    difficultyMix,
    retestDate,
    scheduleDays,
  };
}

/**
 * Öğrencinin gerçek eksiklerine göre dinamik 45 dakikalık ders planı.
 */
export function buildAutoLessonPlan45Min(profile, overrideTopic = '') {
  const topTopic =
    overrideTopic ||
    profile?.topicAnalyses?.find((t) => t.topic !== 'Konu Belirtilmemiş')?.topic ||
    profile?.latestRealTopic ||
    (profile?.grade ? `${profile.grade} Matematik` : 'Hedef Konu');
  const hasCalcErr = profile?.errorAnalysis?.topErrorReason?.id === 'calculation_error';
  const hasHardGap = profile?.difficultyMetrics?.easyVsHardGap?.detected;

  if (hasHardGap) {
    return [
      { minutes: 5, phase: 'Önceki Konu Kontrolü', activity: `${topTopic} temel kuralları üzerinden 2 hızlı kontrol sorusu.` },
      { minutes: 10, phase: 'Problem Okuma & Strateji', activity: 'Yeni nesil sorularda verilen-istenen ayırma ve model kurma.' },
      { minutes: 20, phase: 'Kademeli Zor Soru Çözümü', activity: `${topTopic} konusunda orta → zor geçişli 6 hedefli soru.` },
      { minutes: 5, phase: 'Hata & Tuzak İncelemesi', activity: 'Yanlış yapılan adımların sesli mantık kontrolü.' },
      { minutes: 5, phase: 'Mini Değerlendirme', activity: '1 özgün çıkış sorusu ile kalıcılık ölçümü.' },
    ];
  }
  if (hasCalcErr) {
    return [
      { minutes: 5, phase: 'Hızlı Isınma', activity: 'İşlem önceliği ve işaret kontrolü üzerine 4 kısa soru.' },
      { minutes: 10, phase: 'Eksik Kazanım Tekrarı', activity: `${topTopic} temel kavramlarının adım adım yazarak anlatımı.` },
      { minutes: 20, phase: 'Kontrollü Soru Çözümü', activity: 'Her adımda sağlama yapılarak 8 orta düzey soru çözümü.' },
      { minutes: 5, phase: 'Hata Avı', activity: 'Önceki yanlışların öğrenci tarafından tekrar çözülmesi.' },
      { minutes: 5, phase: 'Mini Değerlendirme', activity: 'Süreli 2 kontrol sorusu ve ödev hedefinin belirlenmesi.' },
    ];
  }
  return [
    { minutes: 5, phase: 'Önceki Konu Kontrolü', activity: 'Ödev ve son ders kazanımının kısa kontrolü.' },
    { minutes: 12, phase: 'Eksik Kazanım Anlatımı', activity: `${topTopic} konusunda görsel ve mantık temelli konu anlatımı.` },
    { minutes: 18, phase: 'Hedefli Soru Çözümü', activity: `${topTopic} kazanımına yönelik kolaydan zora 8 soru.` },
    { minutes: 5, phase: 'Yeni Nesil Soru', activity: '1 günlük hayat bağlamlı LGS/TYMM tarzı soru.' },
    { minutes: 5, phase: 'Mini Değerlendirme', activity: 'Kapanış kontrolü ve akşam veliye sorulacak sorunun belirlenmesi.' },
  ];
}

/**
 * Öğrencinin eksik kazanımına göre otomatik ödev önerisi (öğretmen onayıyla ödev sistemine aktarılır).
 */
export function buildAutoHomeworkSuggestion(profile, overrideTopic = '') {
  const top = profile?.topicAnalyses?.find((t) => t.topic !== 'Konu Belirtilmemiş');
  const topic =
    overrideTopic ||
    top?.topic ||
    profile?.latestRealTopic ||
    (profile?.grade ? `${profile.grade} Matematik Pekiştirme` : 'Konu Pekiştirme');
  const weakOutcome = (top?.outcomes || []).find((o) => !o.isMissingOutcome && (o.successRate ?? 100) < 80);
  const outcomeCode = weakOutcome?.outcomeCode || '';
  const hbe = profile?.hbe;
  const questionCount = hbe !== null && hbe < 65 ? 15 : hbe !== null && hbe >= 85 ? 25 : 20;
  const difficulty = hbe !== null && hbe < 65 ? 'Kolay – Orta' : hbe !== null && hbe >= 85 ? 'Orta – Zor (Yeni Nesil)' : 'Orta Düzey';
  const targetRate = hbe !== null ? Math.min(95, Math.max(70, Math.round(hbe + 10))) : 80;
  const dueDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  return {
    topic,
    outcomeCode,
    questionCount,
    difficulty,
    dueDate,
    targetRate,
    title: `${topic}${outcomeCode ? ` (${outcomeCode})` : ''} — ${questionCount} Soru (${difficulty})`,
  };
}

/**
 * Gemini API erişilemezse veya anahtar tanımlı değilse mevcut gerçek öğrenci
 * metriklerinden yapılandırılmış, eksiksiz deterministik öğretmen/veli raporu üretir.
 */
export function buildDeterministicAcademicReport(profile, reportPeriod = 'monthly') {
  if (!profile) return null;
  const periodLabel = reportPeriod === 'weekly' ? 'haftalık' : 'aylık';
  const lessonPlan45Min = buildAutoLessonPlan45Min(profile);
  const hw = buildAutoHomeworkSuggestion(profile);

  const strengths = [];
  if (profile.examScore !== null && profile.examScore >= 75) {
    strengths.push(`Son sınav ağırlıklı ortalaması %${profile.examScore} ile güçlü seyrediyor.`);
  }
  if (profile.homework.completionRate !== null && profile.homework.completionRate >= 75) {
    strengths.push(`Ödev tamamlama oranı %${profile.homework.completionRate} ile düzenli çalışma alışkanlığını gösteriyor.`);
  }
  if (profile.attendanceScore !== null && profile.attendanceScore >= 85) {
    strengths.push(`Ders katılım performansı (${profile.attendanceScore}/100) yüksek.`);
  }
  profile.strongTopics.slice(0, 3).forEach((t) => {
    strengths.push(`${t.topic} konusunda %${t.successRate} başarı (${t.total} soru).`);
  });
  if (strengths.length === 0) {
    strengths.push('Öğrencinin ders düzeni ve yeni ölçüm kayıtlarıyla güçlü yönleri netleştirilmektedir.');
  }

  const improvementAreas = [];
  profile.weakTopics.slice(0, 3).forEach((t) => {
    improvementAreas.push(`${t.topic} konusunda %${t.successRate} başarı — öncelikli tekrar önerilir.`);
  });
  if (profile.homework.completionRate !== null && profile.homework.completionRate < 65) {
    improvementAreas.push(`Ödev tamamlama oranı (%${profile.homework.completionRate}) hedeflenen bandın altında.`);
  }
  if (profile.errorAnalysis.topErrorReason && profile.errorAnalysis.topErrorReason.id !== 'unknown') {
    improvementAreas.push(`En sık görülen hata türü: ${profile.errorAnalysis.topErrorReason.label}.`);
  }
  if (profile.alerts.length > 0) {
    improvementAreas.push(profile.alerts[0].title + ': ' + profile.alerts[0].evidence);
  }
  if (improvementAreas.length === 0) {
    improvementAreas.push('Belirgin bir risk sinyali yok; yeni nesil soru çeşitliliği artırılarak pekiştirme sürdürülebilir.');
  }

  const teacherRecommendations = [
    `Bir sonraki derste "${hw.topic}" konusuna odaklanıp kademeli soru çözümü uygulayın.`,
    profile.growth.trendSignal === 'falling'
      ? 'Son ölçümlerdeki düşüşü tersine çevirmek için ders başında 5 dakikalık kısa teşhis sorusu yapın.'
      : 'Mevcut ivmeyi korumak için her ders sonunda 1 adet yeni nesil kontrol sorusu ekleyin.',
    'Soru bazlı zorluk ve hata nedeni etiketleri girildikçe ZBP ve kazanım analizi daha da derinleşecektir.',
  ];

  const generalEvaluation =
    profile.hbe !== null
      ? `${profile.grade || 'Öğrenci'} için ${periodLabel} değerlendirmede Akademik Başarı Endeksi ${profile.hbe}/100 (${profile.successLevel.teacherLabel}) olarak hesaplandı. ${profile.assessments.length} sınav ve ${profile.homework.total} ödev kaydı üzerinden analiz edildi.${profile.growth.deltaPoints !== null ? ` Ölçümler arası değişim ${profile.growth.deltaPoints >= 0 ? '+' : ''}${profile.growth.deltaPoints} yüzde puan.` : ''}`
      : `Henüz yeterli ölçüm verisi bulunmuyor; ilk sınav ve ödev kayıtları girildiğinde kapsamlı değerlendirme otomatik güncellenecektir.`;

  const parentReport = `${profile.studentName} için ${periodLabel} matematik değerlendirmemizde ${profile.successLevel.parentLabel.toLowerCase()}. ${
    profile.assessments.length > 0
      ? `Son dönemde ${profile.assessments.length} ölçüm kaydı incelendi${profile.growth.deltaPoints !== null ? ` ve ${profile.growth.deltaPoints >= 0 ? '+' : ''}${profile.growth.deltaPoints} yüzde puanlık değişim gözlendi` : ''}. `
      : ''
  }Önümüzdeki süreçte "${hw.topic}" konusuna ağırlık vererek düzenli pratikle kalıcı ilerleme hedefliyoruz.`;

  return {
    generalEvaluation,
    strengths,
    improvementAreas,
    teacherRecommendations,
    lessonPlan45Min,
    homeworkSuggestion: `${hw.title} (Teslim: ${hw.dueDate}, Hedef Başarı: %${hw.targetRate})`,
    parentReport,
    dataSufficiencyNote: `${profile.overallConfidence.label} — ${profile.overallConfidence.warning}`,
  };
}



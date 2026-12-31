/**
 * Seviye Testi Puanlama, Taslak (Kaldığın Yerden Devam Et) ve Rapor Motoru
 */

const DRAFT_PREFIX = 'hh_diag_draft_v2_';

export function readDiagnosticDraft(grade, year = '2025-2026') {
  try {
    const raw = localStorage.getItem(`${DRAFT_PREFIX}${year}_g${grade}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function saveDiagnosticDraft(grade, year, draft) {
  try {
    localStorage.setItem(
      `${DRAFT_PREFIX}${year}_g${grade}`,
      JSON.stringify({ ...draft, updatedAt: new Date().toISOString() })
    );
  } catch {
    // ignore storage quota errors
  }
}

export function clearDiagnosticDraft(grade, year = '2025-2026') {
  try {
    localStorage.removeItem(`${DRAFT_PREFIX}${year}_g${grade}`);
  } catch {
    // ignore
  }
}

/**
 * Yanıt haritası: { [questionId]: number | 'unknown' }
 * - Kazanım bazında:
 *   - 3/3 doğru -> 'Tam'
 *   - 2/3 doğru -> 'Geliştirilmeli'
 *   - 0/3 veya 1/3 doğru -> 'Eksik'
 * - Tema bazında başarı yüzdeleri
 * - Öncelikli çalışılacak 5 kazanım (en düşük doğru sayısından başlayarak)
 */
export function evaluateDiagnosticTest(gradeData, answersMap = {}) {
  const questions = gradeData?.questions || [];
  const themesMeta = gradeData?.themes || [];

  let totalCorrect = 0;
  let totalUnknown = 0;
  let totalAnswered = 0;

  const outcomeMap = new Map();
  const themeMap = new Map();

  for (const th of themesMeta) {
    themeMap.set(th.themeId, {
      themeId: th.themeId,
      themeTitle: th.themeTitle,
      total: 0,
      correct: 0,
      unknown: 0,
      percent: 0,
    });
  }

  for (const q of questions) {
    const ans = answersMap[q.id];
    const isAnswered = ans !== undefined && ans !== null;
    const isUnknown = ans === 'unknown';
    const isCorrect = typeof ans === 'number' && ans === q.correctIndex;

    if (isAnswered) totalAnswered += 1;
    if (isUnknown) totalUnknown += 1;
    if (isCorrect) totalCorrect += 1;

    if (!themeMap.has(q.themeId)) {
      themeMap.set(q.themeId, {
        themeId: q.themeId,
        themeTitle: q.themeTitle,
        total: 0,
        correct: 0,
        unknown: 0,
        percent: 0,
      });
    }
    const thStats = themeMap.get(q.themeId);
    thStats.total += 1;
    if (isCorrect) thStats.correct += 1;
    if (isUnknown) thStats.unknown += 1;

    if (!outcomeMap.has(q.outcomeCode)) {
      outcomeMap.set(q.outcomeCode, {
        outcomeCode: q.outcomeCode,
        outcomeText: q.outcomeText,
        themeId: q.themeId,
        themeTitle: q.themeTitle,
        total: 0,
        correct: 0,
        unknown: 0,
        status: 'Eksik',
      });
    }
    const oc = outcomeMap.get(q.outcomeCode);
    oc.total += 1;
    if (isCorrect) oc.correct += 1;
    if (isUnknown) oc.unknown += 1;
  }

  const themeResults = Array.from(themeMap.values()).map((t) => ({
    ...t,
    percent: t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0,
  }));

  const outcomeResults = Array.from(outcomeMap.values()).map((oc) => {
    let status = 'Eksik';
    if (oc.correct >= oc.total && oc.total > 0) status = 'Tam';
    else if (oc.correct === oc.total - 1 && oc.total >= 2) status = 'Geliştirilmeli';
    else status = 'Eksik';
    return {
      ...oc,
      status,
      percent: oc.total > 0 ? Math.round((oc.correct / oc.total) * 100) : 0,
    };
  });

  // Öncelikli çalışılacak 5 kazanım: önce Eksik (en az doğru, en çok Bilmiyorum), sonra Geliştirilmeli
  const priorityOutcomes = outcomeResults
    .filter((o) => o.status !== 'Tam')
    .sort((a, b) => {
      if (a.correct !== b.correct) return a.correct - b.correct;
      return b.unknown - a.unknown;
    })
    .slice(0, 5);

  const total = questions.length;
  const scorePercent = total > 0 ? Math.round((totalCorrect / total) * 100) : 0;
  const level = scorePercent >= 80 ? 'İleri' : scorePercent >= 50 ? 'Orta' : 'Temel';

  const weakTopics = priorityOutcomes.map((o) => `${o.outcomeCode} ${o.themeTitle}`);
  const strongTopics = themeResults.filter((t) => t.percent >= 80).map((t) => t.themeTitle);

  return {
    grade: `${gradeData.grade}. Sınıf`,
    gradeNumber: gradeData.grade,
    curriculum: gradeData.curriculum,
    correct: totalCorrect,
    unknown: totalUnknown,
    answered: totalAnswered,
    total,
    scorePercent,
    level,
    themeResults,
    outcomeResults,
    priorityOutcomes,
    weakTopics,
    strongTopics,
    completedAt: new Date().toISOString(),
  };
}

export function buildDiagnosticWhatsAppText(result, teacherName = 'Halil') {
  const themeLines = (result.themeResults || [])
    .map((t) => `• ${t.themeTitle}: %${t.percent} (${t.correct}/${t.total})`)
    .join('\n');

  const priorityLines = (result.priorityOutcomes || [])
    .map((o, idx) => `${idx + 1}. [${o.outcomeCode}] ${o.outcomeText} (${o.status})`)
    .join('\n');

  return [
    `Merhaba ${teacherName} Hocam, sitedeki Ücretsiz Seviye Testini tamamladım.`,
    `Seçilen Sınıf (Bitirilen): ${result.grade}`,
    `Genel Başarı: %${result.scorePercent} (${result.correct}/${result.total} doğru, ${result.unknown} bilmiyorum) — Seviye: ${result.level}`,
    '',
    'Tema Yüzdeleri:',
    themeLines || '• Genel',
    '',
    'Öncelikli Çalışılacak 5 Kazanım:',
    priorityLines || '• Tüm kazanımlar tam!',
    '',
    'Kişisel çalışma planım hakkında bilgi almak istiyorum.',
  ].join('\n');
}

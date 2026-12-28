/**
 * MEB 2026-2027 Ortaokul ve Lise (5–12. Sınıflar) Matematik Müfredatı Motoru
 * Kaynak: /data/meb_matematik_mufredat_5_12_2026_2027.json
 * - 5, 6, 7, 9, 10, 11. Sınıflar: Türkiye Yüzyılı Maarif Modeli (TYMM - 2026-2027 Aktif)
 * - 8 ve 12. Sınıflar: 2018 MEB Öğretim Programı (2026-2027 Aktif LGS & YKS/AYT) + 2027-2028 TYMM
 */

let cachedCurriculumData = null;
let inflightCurriculumPromise = null;

function buildTrackKey(gradeObj) {
  const g = Number(gradeObj.grade);
  const is2018 = String(gradeObj.curriculum || '').includes('2018');
  return `${g}_${is2018 ? 'MEB2018' : 'TYMM'}`;
}

function buildTrackBadge(gradeObj) {
  const g = Number(gradeObj.grade);
  const is2018 = String(gradeObj.curriculum || '').includes('2018');
  if (is2018 && g === 8) return '2026-2027 Aktif LGS Müfredatı';
  if (is2018 && g === 12) return '2026-2027 Aktif YKS / AYT Müfredatı';
  if (gradeObj.active_in_2026_2027) return '2026-2027 Aktif Maarif Modeli (TYMM)';
  return '2027-2028 Yeni Maarif Modeli (TYMM)';
}

function buildTrackLabel(gradeObj) {
  const g = Number(gradeObj.grade);
  const badge = buildTrackBadge(gradeObj);
  return `${g}. Sınıf Matematik — ${badge}`;
}

export function normalizeCurriculumJson(raw) {
  if (!raw || !Array.isArray(raw.grades)) {
    return { metadata: {}, tracks: [] };
  }

  const tracks = raw.grades.map((gObj) => {
    const trackKey = buildTrackKey(gObj);
    const themes = (gObj.themes || []).map((th, idx) => {
      const order = th.order ?? idx + 1;
      const code = String(th.theme_code || `TEMA-${order}`);
      const themeKey = `${trackKey}::${order}::${code}`;
      const outcomes = (th.outcomes || []).map((oc, oIdx) => {
        const ocCode = String(oc.code || `${code}.${oIdx + 1}`);
        return {
          outcomeKey: `${themeKey}::${ocCode}`,
          code: ocCode,
          title: String(oc.title || ''),
          subOutcomes: Array.isArray(oc.sub_outcomes) ? oc.sub_outcomes : [],
        };
      });

      return {
        themeKey,
        order,
        unit: th.unit || null,
        code,
        name: String(th.theme_name || ''),
        hours: typeof th.hours === 'number' ? th.hours : null,
        percentage: typeof th.percentage === 'number' ? th.percentage : null,
        topics: Array.isArray(th.topics) ? th.topics : [],
        outcomes,
      };
    });

    return {
      trackKey,
      grade: Number(gObj.grade),
      level: gObj.level || (Number(gObj.grade) <= 8 ? 'Ortaokul' : 'Lise'),
      curriculum: gObj.curriculum || '',
      activeIn2026: Boolean(gObj.active_in_2026_2027),
      shortBadge: buildTrackBadge(gObj),
      label: buildTrackLabel(gObj),
      themes,
    };
  });

  return {
    metadata: raw.metadata || {},
    tracks,
  };
}

export async function loadMebCurriculum() {
  if (cachedCurriculumData) return cachedCurriculumData;
  if (inflightCurriculumPromise) return inflightCurriculumPromise;

  inflightCurriculumPromise = fetch('/data/meb_matematik_mufredat_5_12_2026_2027.json')
    .then(async (res) => {
      if (!res.ok) throw new Error('Müfredat verisi yüklenemedi.');
      const raw = await res.json();
      cachedCurriculumData = normalizeCurriculumJson(raw);
      return cachedCurriculumData;
    })
    .finally(() => {
      inflightCurriculumPromise = null;
    });

  return inflightCurriculumPromise;
}

export function extractGradeNumber(gradeText) {
  const match = String(gradeText || '').match(/(\d{1,2})/);
  if (!match) return null;
  const num = Number(match[1]);
  return Number.isFinite(num) ? num : null;
}

export function resolveStudentCurriculumTrack(student, tracks = []) {
  if (!Array.isArray(tracks) || tracks.length === 0) return null;

  const gradeNum = extractGradeNumber(student?.grade);

  if (student?.curriculumTrack) {
    const explicit = tracks.find((t) => t.trackKey === student.curriculumTrack);
    if (explicit && (!gradeNum || explicit.grade === gradeNum)) {
      return explicit;
    }
  }

  if (gradeNum) {
    const activeMatch = tracks.find((t) => t.grade === gradeNum && t.activeIn2026);
    if (activeMatch) return activeMatch;
    const anyMatch = tracks.find((t) => t.grade === gradeNum);
    if (anyMatch) return anyMatch;
  }

  return null;
}

export function computeTrackProgress(track, curriculumProgress) {
  if (!track || !Array.isArray(track.themes) || track.themes.length === 0) {
    return {
      overallPercent: 0,
      completedThemesCount: 0,
      inProgressThemesCount: 0,
      notStartedThemesCount: 0,
      totalThemesCount: 0,
      completedOutcomesCount: 0,
      totalOutcomesCount: 0,
      completedHours: 0,
      totalHours: 0,
      hasHours: false,
      nextUpTheme: null,
      themeItems: [],
    };
  }

  const themesMap = curriculumProgress?.themes || {};
  const outcomesMap = curriculumProgress?.outcomes || {};

  let completedThemesCount = 0;
  let inProgressThemesCount = 0;
  let notStartedThemesCount = 0;
  let completedOutcomesCount = 0;
  let totalOutcomesCount = 0;
  let completedHours = 0;
  let totalHours = 0;
  let hasHours = false;

  let weightedEarned = 0;
  let weightedTotal = 0;

  const themeItems = track.themes.map((th) => {
    const explicitStatus = themesMap[th.themeKey] || 'not_started';
    const totalOc = th.outcomes.length;
    const checkedOc = th.outcomes.filter((o) => Boolean(outcomesMap[o.outcomeKey])).length;

    let effectiveStatus = 'not_started';
    let effectiveCompletedOc = checkedOc;
    let ratio = 0;

    if (explicitStatus === 'completed' || (totalOc > 0 && checkedOc === totalOc)) {
      effectiveStatus = 'completed';
      effectiveCompletedOc = totalOc;
      ratio = 1;
    } else if (checkedOc > 0) {
      effectiveStatus = 'in_progress';
      effectiveCompletedOc = checkedOc;
      ratio = totalOc > 0 ? checkedOc / totalOc : 0.4;
    } else if (explicitStatus === 'in_progress') {
      effectiveStatus = 'in_progress';
      effectiveCompletedOc = 0;
      ratio = 0.4;
    }

    if (effectiveStatus === 'completed') completedThemesCount += 1;
    else if (effectiveStatus === 'in_progress') inProgressThemesCount += 1;
    else notStartedThemesCount += 1;

    totalOutcomesCount += totalOc;
    completedOutcomesCount += effectiveCompletedOc;

    if (typeof th.hours === 'number' && th.hours > 0) {
      hasHours = true;
      totalHours += th.hours;
      completedHours += Math.round(th.hours * ratio);
    }

    const weight =
      typeof th.hours === 'number' && th.hours > 0
        ? th.hours
        : totalOc > 0
          ? totalOc
          : 1;
    weightedTotal += weight;
    weightedEarned += weight * ratio;

    return {
      ...th,
      explicitStatus,
      effectiveStatus,
      checkedOutcomesCount: effectiveCompletedOc,
      totalOutcomesCount: totalOc,
      themePercent: Math.round(ratio * 100),
    };
  });

  const overallPercent =
    weightedTotal > 0 ? Math.min(100, Math.round((weightedEarned / weightedTotal) * 100)) : 0;

  const nextUpTheme =
    themeItems.find((t) => t.effectiveStatus === 'in_progress') ||
    themeItems.find((t) => t.effectiveStatus === 'not_started') ||
    null;

  return {
    overallPercent,
    completedThemesCount,
    inProgressThemesCount,
    notStartedThemesCount,
    totalThemesCount: themeItems.length,
    completedOutcomesCount,
    totalOutcomesCount,
    completedHours,
    totalHours,
    hasHours,
    nextUpTheme,
    themeItems,
  };
}

export function parseGradeNumber(gradeInput) {
  const raw = String(gradeInput || '');
  const m = raw.match(/\b(1[0-2]|[3-9])\b/);
  if (m) return Number(m[1]);
  if (raw.toLowerCase().includes('lgs')) return 8;
  if (raw.toLowerCase().includes('yks') || raw.toLowerCase().includes('mezun')) return 12;
  return 8;
}

export function createDifficultyState(initialLevel = 1) {
  return {
    level: Math.min(3, Math.max(1, Number(initialLevel || 1))),
    consecutiveCorrect: 0,
    consecutiveWrong: 0,
  };
}

/**
 * Ortak zorluk kuralı:
 * - 3 zorluk seviyesi (1, 2, 3)
 * - Art arda 3 doğruda yükselir
 * - Art arda 2 yanlışta iner
 */
export function stepDifficulty(state, isCorrect) {
  const current = createDifficultyState(state?.level);
  if (isCorrect) {
    const streak = (state?.consecutiveCorrect || 0) + 1;
    if (streak >= 3 && current.level < 3) {
      return {
        level: current.level + 1,
        consecutiveCorrect: 0,
        consecutiveWrong: 0,
        levelChanged: 'up',
      };
    }
    return {
      level: current.level,
      consecutiveCorrect: streak,
      consecutiveWrong: 0,
      levelChanged: null,
    };
  }

  const wrongStreak = (state?.consecutiveWrong || 0) + 1;
  if (wrongStreak >= 2 && current.level > 1) {
    return {
      level: current.level - 1,
      consecutiveCorrect: 0,
      consecutiveWrong: 0,
      levelChanged: 'down',
    };
  }
  return {
    level: current.level,
    consecutiveCorrect: 0,
    consecutiveWrong: wrongStreak,
    levelChanged: null,
  };
}

export function shuffleArray(arr, rng = Math.random) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ensureUniqueChoices(correctStr, candidateList, fallbackFn, rng = Math.random) {
  const seen = new Set([String(correctStr)]);
  const distractors = [];
  for (const c of candidateList) {
    const s = String(c);
    if (!seen.has(s)) {
      seen.add(s);
      distractors.push(s);
      if (distractors.length === 3) break;
    }
  }
  let guard = 0;
  while (distractors.length < 3 && guard < 40) {
    guard += 1;
    const fb = String(fallbackFn(guard));
    if (!seen.has(fb)) {
      seen.add(fb);
      distractors.push(fb);
    }
  }
  const all = shuffleArray([String(correctStr), ...distractors.slice(0, 3)], rng);
  return {
    options: all,
    correctIndex: all.indexOf(String(correctStr)),
  };
}

export function formatTrNumber(num, maxDecimals = 2) {
  if (Number.isInteger(num)) return String(num);
  return Number(num.toFixed(maxDecimals)).toString().replace('.', ',');
}

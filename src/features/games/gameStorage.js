const STORAGE_PREFIX = 'hh_oyun_atolye_v1:';

function getTodayKey() {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Istanbul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function keyFor(studentCode) {
  return `${STORAGE_PREFIX}${String(studentCode || 'misafir').trim().toUpperCase()}`;
}

export function getDefaultGameProgress() {
  return {
    date: getTodayKey(),
    points: 0,
    dailyPoints: 0,
    stars: 0,
    bestScore: 0,
    totalPlayed: 0,
    difficultyByGame: {},
    mistakes: [], // [{ id, gameId, grade, level, prompt, wrongAnswer, correctAnswer, why, payload, createdAt }]
  };
}

export function readGameProgress(studentCode) {
  const today = getTodayKey();
  const base = getDefaultGameProgress();
  try {
    if (typeof localStorage === 'undefined') return base;
    const raw = localStorage.getItem(keyFor(studentCode));
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return base;
    return {
      date: today,
      points: Number(parsed.points || 0),
      dailyPoints: parsed.date === today ? Number(parsed.dailyPoints || 0) : 0,
      stars: Number(parsed.stars || 0),
      bestScore: Number(parsed.bestScore || 0),
      totalPlayed: Number(parsed.totalPlayed || 0),
      difficultyByGame:
        parsed.difficultyByGame && typeof parsed.difficultyByGame === 'object'
          ? parsed.difficultyByGame
          : {},
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes.slice(0, 40) : [],
    };
  } catch {
    return base;
  }
}

export function saveGameProgress(studentCode, nextProgress) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(keyFor(studentCode), JSON.stringify(nextProgress));
  } catch {
    // Depolama kotası aşılırsa sessizce geç
  }
}

export function recordRoundResult(studentCode, { gameId, roundPoints, earnedStars, finalLevel }) {
  const prev = readGameProgress(studentCode);
  const next = {
    ...prev,
    date: getTodayKey(),
    points: prev.points + Math.max(0, Number(roundPoints || 0)),
    dailyPoints: prev.dailyPoints + Math.max(0, Number(roundPoints || 0)),
    stars: prev.stars + Math.max(0, Number(earnedStars || 0)),
    bestScore: Math.max(prev.bestScore, Math.max(0, Number(roundPoints || 0))),
    totalPlayed: prev.totalPlayed + 1,
    difficultyByGame: {
      ...prev.difficultyByGame,
      [gameId]: Math.min(3, Math.max(1, Number(finalLevel || 1))),
    },
  };
  saveGameProgress(studentCode, next);
  return next;
}

export function addGameMistake(studentCode, mistake) {
  if (!mistake || !mistake.prompt) return readGameProgress(studentCode);
  const prev = readGameProgress(studentCode);
  const deduped = prev.mistakes.filter(
    (m) => !(m.gameId === mistake.gameId && m.prompt === mistake.prompt)
  );
  const entry = {
    id: `gm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ...mistake,
    createdAt: new Date().toISOString(),
  };
  const next = {
    ...prev,
    mistakes: [entry, ...deduped].slice(0, 40),
  };
  saveGameProgress(studentCode, next);
  return next;
}

export function removeGameMistake(studentCode, mistakeId) {
  const prev = readGameProgress(studentCode);
  const next = {
    ...prev,
    mistakes: prev.mistakes.filter((m) => m.id !== mistakeId),
  };
  saveGameProgress(studentCode, next);
  return next;
}

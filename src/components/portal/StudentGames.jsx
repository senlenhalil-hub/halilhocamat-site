import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Clock, Flame, Gamepad2, Play, RotateCcw, Star, Trophy, XCircle } from 'lucide-react';
import { syncStudentPortalProgressApi } from '../../lib/portalProgressApi';

const DAILY_XP_LIMIT = 60;

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getGradeTier(gradeText) {
  const match = String(gradeText || '').match(/(\d{1,2})/);
  const g = match ? Number(match[1]) : 8;
  if (g <= 4) return '3-4';
  if (g <= 7) return '5-7';
  if (g === 8) return '8';
  if (g <= 10) return '9-10';
  return '11-12';
}

export const GRADE_THEMES = {
  '3-4': {
    title: 'Matematik Adası',
    badge: '🏝️ 3–4. Sınıf',
    gradient: 'from-amber-500 via-orange-500 to-rose-500',
    accent: 'text-amber-700 bg-amber-50 border-amber-200',
    games: [
      { id: 'mult', name: 'Çarpım Yarışı', desc: '60 saniyede hızlı çarpma soruları', icon: '⚡' },
      { id: 'match', name: 'Sayı Eşleştirme', desc: 'Doğru işlem sonucunu yakala', icon: '⭐' },
    ],
  },
  '5-7': {
    title: 'Görev Haritası',
    badge: '🧭 5–7. Sınıf',
    gradient: 'from-emerald-600 via-teal-600 to-cyan-700',
    accent: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    games: [
      { id: 'frac', name: 'Kesir & Tam Sayı', desc: 'Kesirleri ve tam sayıları eşleştir', icon: '🧩' },
      { id: 'fast', name: 'Hızlı İşlem Turu', desc: 'İşlem önceliği ve 4 işlem hızı', icon: '🚀' },
    ],
  },
  '8': {
    title: 'LGS Kokpiti',
    badge: '🎯 8. Sınıf LGS',
    gradient: 'from-[#0b1230] via-indigo-800 to-blue-700',
    accent: 'text-indigo-700 bg-indigo-50 border-indigo-200',
    games: [
      { id: 'lgs-daily', name: 'Yeni Nesil Mini Tur', desc: 'Üslü, köklü ve özdeşlik soruları', icon: '🧠' },
      { id: 'lgs-sprint', name: '10 Soruluk LGS Turu', desc: 'Süreli 10 soruluk hız antrenmanı', icon: '⏱️' },
    ],
  },
  '9-10': {
    title: 'Temel Atölyesi',
    badge: '⚙️ 9–10. Sınıf',
    gradient: 'from-violet-700 via-purple-700 to-indigo-800',
    accent: 'text-violet-700 bg-violet-50 border-violet-200',
    games: [
      { id: 'eq', name: 'Denklem Çözme Turu', desc: '1. ve 2. derece denklem kökleri', icon: '📐' },
      { id: 'graph', name: 'Grafik & Fonksiyon', desc: 'Doğrusal ve parabol yorumlama', icon: '📈' },
    ],
  },
  '11-12': {
    title: 'YKS Rotası',
    badge: '🎓 11–12. Sınıf YKS',
    gradient: 'from-slate-900 via-blue-900 to-indigo-950',
    accent: 'text-blue-700 bg-blue-50 border-blue-200',
    games: [
      { id: 'tyt-fast', name: 'TYT Hız Turu', desc: '10 soruda pratik TYT matematiği', icon: '⚡' },
      { id: 'formula-card', name: 'Formül Kartları', desc: 'Trigonometri, logaritma & türev', icon: '🃏' },
    ],
  },
};

function readGameStats(studentCode) {
  const key = `hh_game_stats_v1:${String(studentCode || 'default').toUpperCase()}`;
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : {};
    const dailyXp = parsed.date === today ? Number(parsed.dailyXp || 0) : 0;
    return {
      date: today,
      dailyXp,
      bestScore: Number(parsed.bestScore || 0),
      stars: Number(parsed.stars || 0),
      totalPlayed: Number(parsed.totalPlayed || 0),
    };
  } catch {
    return { date: today, dailyXp: 0, bestScore: 0, stars: 0, totalPlayed: 0 };
  }
}

function saveGameStats(studentCode, stats) {
  const key = `hh_game_stats_v1:${String(studentCode || 'default').toUpperCase()}`;
  try {
    localStorage.setItem(key, JSON.stringify(stats));
  } catch {
    // ignore storage quota errors
  }
}

function makeChoices(correctVal, spread = 4) {
  const set = new Set([correctVal]);
  while (set.size < 4) {
    const delta = Math.floor(Math.random() * (spread * 2 + 1)) - spread;
    const candidate = correctVal + (delta === 0 ? 1 : delta);
    if (candidate !== correctVal) set.add(candidate);
  }
  return Array.from(set).sort(() => Math.random() - 0.5).map((v) => String(v));
}

function generateQuestionForGame(tier, gameId) {
  if (tier === '3-4') {
    if (gameId === 'mult') {
      const a = 2 + Math.floor(Math.random() * 8);
      const b = 2 + Math.floor(Math.random() * 8);
      const ans = a * b;
      const options = makeChoices(ans, 6);
      return { prompt: `${a} × ${b} = ?`, options, correctIndex: options.indexOf(String(ans)) };
    }
    const a = 12 + Math.floor(Math.random() * 35);
    const b = 5 + Math.floor(Math.random() * 25);
    const isAdd = Math.random() > 0.4;
    const ans = isAdd ? a + b : a - b;
    const options = makeChoices(ans, 5);
    return {
      prompt: `${a} ${isAdd ? '+' : '-'} ${b} işleminin sonucu hangisi?`,
      options,
      correctIndex: options.indexOf(String(ans)),
    };
  }

  if (tier === '5-7') {
    if (gameId === 'frac') {
      const bank = [
        { prompt: '1/2 + 1/4 toplamı kaçtır?', options: ['2/6', '3/4', '2/4', '1/3'], correctIndex: 1 },
        { prompt: '(-8) + (+5) işleminin sonucu kaçtır?', options: ['-13', '-3', '+3', '+13'], correctIndex: 1 },
        { prompt: '3/5 kesrinin ondalık gösterimi nedir?', options: ['0,3', '0,5', '0,6', '0,8'], correctIndex: 2 },
        { prompt: '(-4) × (-6) sonucu kaçtır?', options: ['-24', '-10', '+10', '+24'], correctIndex: 3 },
        { prompt: '80 sayısının %25’i kaçtır?', options: ['15', '20', '25', '40'], correctIndex: 1 },
      ];
      return bank[Math.floor(Math.random() * bank.length)];
    }
    const a = -10 + Math.floor(Math.random() * 20);
    const b = 2 + Math.floor(Math.random() * 9);
    const c = 1 + Math.floor(Math.random() * 8);
    const ans = a + b * c;
    const options = makeChoices(ans, 6);
    return { prompt: `${a} + ${b} × ${c} = ?`, options, correctIndex: options.indexOf(String(ans)) };
  }

  if (tier === '8') {
    const bank = [
      { prompt: '2⁸ ÷ 2³ ifadesinin değeri kaçtır?', options: ['2⁵', '2¹¹', '2⁴', '1⁵'], correctIndex: 0 },
      { prompt: '√50 sayısı aşağıdakilerden hangisine eşittir?', options: ['2√5', '5√2', '10√5', '25√2'], correctIndex: 1 },
      { prompt: '(x + 3)² açılımında ortadaki terim nedir?', options: ['3x', '6x', '9x', '2x'], correctIndex: 1 },
      { prompt: 'EBOB(24, 36) değeri kaçtır?', options: ['6', '8', '12', '72'], correctIndex: 2 },
      { prompt: 'Dik kenarları 5 cm ve 12 cm olan üçgenin hipotenüsü?', options: ['13 cm', '15 cm', '17 cm', '10 cm'], correctIndex: 0 },
      { prompt: 'Bir zar atıldığında asal sayı gelme olasılığı?', options: ['1/6', '1/3', '1/2', '2/3'], correctIndex: 2 },
    ];
    return bank[Math.floor(Math.random() * bank.length)];
  }

  if (tier === '9-10') {
    if (gameId === 'eq') {
      const r1 = 1 + Math.floor(Math.random() * 6);
      const ans = 2 * r1 + 3;
      const options = makeChoices(r1, 3);
      return { prompt: `2x + 3 = ${ans} ise x kaçtır?`, options, correctIndex: options.indexOf(String(r1)) };
    }
    const bank = [
      { prompt: 'f(x) = 2x - 4 fonksiyonunda f(5) kaçtır?', options: ['4', '6', '8', '10'], correctIndex: 1 },
      { prompt: 'x² - 9 = 0 denkleminin pozitif kökü kaçtır?', options: ['2', '3', '4', '9'], correctIndex: 1 },
      { prompt: 'y = 3x + 2 doğrusunun eğimi kaçtır?', options: ['2', '3', '5', '1/3'], correctIndex: 1 },
      { prompt: 'Δ = b² - 4ac < 0 ise denklemin kaç reel kökü vardır?', options: ['0', '1', '2', 'Sonsuz'], correctIndex: 0 },
    ];
    return bank[Math.floor(Math.random() * bank.length)];
  }

  // 11-12 YKS Rotası
  if (gameId === 'formula-card') {
    const bank = [
      { prompt: 'sin²x + cos²x toplamının değeri nedir?', options: ['0', '1', '2', 'sin(2x)'], correctIndex: 1 },
      { prompt: 'log₂(16) değeri kaçtır?', options: ['2', '3', '4', '8'], correctIndex: 2 },
      { prompt: 'f(x) = x³ fonksiyonunun türevi f′(x) nedir?', options: ['x²', '3x', '3x²', 'x⁴/4'], correctIndex: 2 },
      { prompt: 'sin(30°) değeri kaçtır?', options: ['1/2', '√2/2', '√3/2', '1'], correctIndex: 0 },
    ];
    return bank[Math.floor(Math.random() * bank.length)];
  }
  const bank = [
    { prompt: 'Ardışık 5 tam sayının toplamı 65 ise en küçüğü kaçtır?', options: ['10', '11', '12', '13'], correctIndex: 1 },
    { prompt: 'x + y = 9 ve x - y = 5 ise x² - y² kaçtır?', options: ['14', '40', '45', '54'], correctIndex: 2 },
    { prompt: '3ˣ = 27 ise x + 2 değeri kaçtır?', options: ['3', '4', '5', '6'], correctIndex: 2 },
    { prompt: '%30 kârla 260 TL’ye satılan ürünün maliyeti?', options: ['180 TL', '200 TL', '210 TL', '220 TL'], correctIndex: 1 },
  ];
  return bank[Math.floor(Math.random() * bank.length)];
}

export default function StudentGames({ student, portalSession, onStudentsUpdated }) {
  const tier = useMemo(() => getGradeTier(student?.grade), [student?.grade]);
  const theme = GRADE_THEMES[tier];
  const resolveStats = () => {
    const today = getTodayKey();
    const srv = student?.gameStats;
    if (srv && typeof srv === 'object') {
      return {
        date: today,
        dailyXp: srv.date === today ? Number(srv.dailyXp || 0) : 0,
        bestScore: Number(srv.bestScore || 0),
        stars: Number(srv.stars || 0),
        totalPlayed: Number(srv.totalPlayed || 0),
      };
    }
    return readGameStats(student?.code);
  };
  const [stats, setStats] = useState(resolveStats);
  const [activeGame, setActiveGame] = useState(null);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [currentQ, setCurrentQ] = useState(null);
  const [feedback, setFeedback] = useState(null); // 'correct' | 'wrong' | null
  const [timeLeft, setTimeLeft] = useState(90);
  const [finished, setFinished] = useState(false);

  const totalQuestions = activeGame?.id === 'lgs-sprint' || activeGame?.id === 'tyt-fast' ? 10 : 6;
  const remainingDailyXp = Math.max(0, DAILY_XP_LIMIT - stats.dailyXp);

  useEffect(() => {
    setStats(resolveStats());
  }, [student?.code, student?.gameStats]);

  useEffect(() => {
    if (!activeGame || finished) return undefined;
    const t = setInterval(() => {
      setTimeLeft((sec) => {
        if (sec <= 1) {
          setFinished(true);
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [activeGame, finished]);

  const startGame = (game) => {
    setActiveGame(game);
    setQuestionIdx(0);
    setScore(0);
    setFeedback(null);
    setTimeLeft(game.id === 'lgs-sprint' || game.id === 'tyt-fast' ? 150 : 90);
    setFinished(false);
    setCurrentQ(generateQuestionForGame(tier, game.id));
  };

  const finishRound = (finalScore) => {
    setFinished(true);
    const earnedXp = Math.min(remainingDailyXp, finalScore * 5);
    const earnedStars = finalScore >= 4 ? 2 : finalScore >= 2 ? 1 : 0;
    const nextStats = {
      date: getTodayKey(),
      dailyXp: stats.dailyXp + earnedXp,
      bestScore: Math.max(stats.bestScore, finalScore * 10),
      stars: stats.stars + earnedStars,
      totalPlayed: stats.totalPlayed + 1,
    };
    setStats(nextStats);
    saveGameStats(student?.code, nextStats);
    if (portalSession?.token) {
      syncStudentPortalProgressApi(portalSession.token, { gameStats: nextStats }).then((res) => {
        if (res?.ok && Array.isArray(res.students)) {
          onStudentsUpdated?.(res.students);
        }
      });
    }
  };

  const handleAnswer = (idx) => {
    if (feedback || finished || !currentQ) return;
    const right = idx === currentQ.correctIndex;
    const nextScore = right ? score + 1 : score;
    setScore(nextScore);
    setFeedback(right ? 'correct' : 'wrong');

    setTimeout(() => {
      setFeedback(null);
      if (questionIdx + 1 >= totalQuestions) {
        finishRound(nextScore);
      } else {
        setQuestionIdx((q) => q + 1);
        setCurrentQ(generateQuestionForGame(tier, activeGame.id));
      }
    }, 650);
  };

  if (activeGame) {
    return (
      <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-black text-indigo-700">{activeGame.icon} {activeGame.name}</div>
            <div className="text-[11px] font-bold text-slate-500">
              Soru {Math.min(questionIdx + 1, totalQuestions)} / {totalQuestions}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-extrabold text-amber-700">
              <Clock className="w-3.5 h-3.5" />
              {timeLeft}s
            </span>
            <button
              type="button"
              onClick={() => setActiveGame(null)}
              className="rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-extrabold text-slate-700"
            >
              Çık
            </button>
          </div>
        </div>

        {finished ? (
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 text-center space-y-3">
            <Trophy className="w-10 h-10 text-amber-500 mx-auto" />
            <div className="text-lg font-black text-slate-900">
              Tur Tamamlandı! {score} / {totalQuestions} Doğru
            </div>
            <p className="text-xs text-slate-600">
              Bugünkü oyun XP kotan: <strong>{stats.dailyXp} / {DAILY_XP_LIMIT} XP</strong>
            </p>
            <div className="flex justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => startGame(activeGame)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 text-white px-4 py-2 text-xs font-extrabold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Tekrar Oyna</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveGame(null)}
                className="rounded-xl bg-slate-200 text-slate-800 px-4 py-2 text-xs font-extrabold"
              >
                Oyunlara Dön
              </button>
            </div>
          </div>
        ) : (
          currentQ && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-base font-black text-slate-900 text-center">
                {currentQ.prompt}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {currentQ.options.map((opt, idx) => {
                  const isRight = idx === currentQ.correctIndex;
                  let cls = 'bg-white border-slate-200 text-slate-800 hover:border-indigo-400';
                  if (feedback) {
                    cls = isRight
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                      : 'bg-slate-50 border-slate-200 text-slate-400';
                  }
                  return (
                    <button
                      key={`${opt}-${idx}`}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => handleAnswer(idx)}
                      className={`rounded-2xl border-2 px-3 py-3.5 text-sm font-black active:scale-[0.97] transition flex items-center justify-center gap-1.5 ${cls}`}
                    >
                      <span>{opt}</span>
                      {feedback && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className={`rounded-3xl bg-gradient-to-br ${theme.gradient} text-white p-5 shadow-lg space-y-2`}>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-extrabold">
            {theme.badge}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-extrabold">
            <Flame className="w-3.5 h-3.5 text-amber-300" />
            Günlük Limit: {stats.dailyXp}/{DAILY_XP_LIMIT} XP
          </span>
        </div>
        <h3 className="text-xl font-black">{theme.title}</h3>
        <p className="text-xs text-white/85">
          Kısa 2–5 dakikalık pratik oyunlarla kendi rekorunu geliştir. (Diğer öğrencilerle sıralama yoktur.)
        </p>
      </div>

      {/* Kişisel Rekor & Yıldız Albümü */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl bg-white border border-slate-200 p-3 text-center shadow-sm">
          <div className="text-lg font-black text-indigo-700">{stats.bestScore}</div>
          <div className="text-[10.5px] font-bold text-slate-500">En İyi Puanım</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-3 text-center shadow-sm">
          <div className="text-lg font-black text-amber-500">{stats.stars} ⭐</div>
          <div className="text-[10.5px] font-bold text-slate-500">
            {tier === '3-4' ? 'Yıldız Albümü' : 'Kazanılan Yıldız'}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-3 text-center shadow-sm">
          <div className="text-lg font-black text-emerald-600">{stats.totalPlayed}</div>
          <div className="text-[10.5px] font-bold text-slate-500">Oynanan Tur</div>
        </div>
      </div>

      {/* Sınıfa Özel 2 Kısa Oyun */}
      <div className="grid sm:grid-cols-2 gap-3">
        {theme.games.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => startGame(g)}
            className="rounded-3xl bg-white hover:border-indigo-400 border border-slate-200 p-4 text-left shadow-sm flex items-center justify-between gap-3 active:scale-[0.98] transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-2xl shrink-0">
                {g.icon}
              </span>
              <div className="min-w-0">
                <div className="text-sm font-black text-slate-900">{g.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">{g.desc}</div>
              </div>
            </div>
            <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Play className="w-4 h-4 fill-white" />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

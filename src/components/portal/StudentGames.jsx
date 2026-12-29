import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Gamepad2,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Timer,
  Trash2,
  Trophy,
} from 'lucide-react';
import {
  createDifficultyState,
  parseGradeNumber,
  stepDifficulty,
} from '../../features/games/difficultyEngine';
import {
  addGameMistake,
  readGameProgress,
  recordRoundResult,
  removeGameMistake,
} from '../../features/games/gameStorage';
import { generateArithmeticMasterQuestion } from '../../features/games/generators/arithmeticMasterGenerator';
import { generateNumberLineQuestion } from '../../features/games/generators/numberLineGenerator';
import { generateTargetNumberQuestion } from '../../features/games/generators/targetNumberGenerator';
import { generateErrorHunterQuestion } from '../../features/games/generators/errorHunterGenerator';
import { generateGraphShooterQuestion } from '../../features/games/generators/graphShooterGenerator';
import ArithmeticMasterGame from '../../features/games/components/ArithmeticMasterGame';
import NumberLineGame from '../../features/games/components/NumberLineGame';
import TargetNumberGame from '../../features/games/components/TargetNumberGame';
import ErrorHunterGame from '../../features/games/components/ErrorHunterGame';
import GraphShooterGame from '../../features/games/components/GraphShooterGame';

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
      { id: 'arithmetic-master', name: 'Çarpım & İşlem Ustası', desc: 'Çarpım tablosu, toplama ve çıkarma', icon: '⚡' },
      { id: 'number-line', name: 'Sayı Doğrusu Nişancısı', desc: 'Doğal sayıları doğru yere yerleştir', icon: '🎯' },
      { id: 'target-number', name: 'Hedef Sayı', desc: 'Sayı kartlarıyla hedefe ulaş', icon: '🧩' },
    ],
  },
  '5-7': {
    title: 'Görev Haritası',
    badge: '🧭 5–7. Sınıf',
    gradient: 'from-emerald-600 via-teal-600 to-cyan-700',
    accent: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    games: [
      { id: 'number-line', name: 'Sayı Doğrusu Nişancısı', desc: 'Kesir, ondalık ve tam sayılar', icon: '🎯' },
      { id: 'target-number', name: 'Hedef Sayı', desc: 'Kartlar ve işlemlerle hedefi vur', icon: '🧩' },
      { id: 'error-hunter', name: 'Hata Avcısı', desc: 'Çözümdeki hatalı adımı yakala', icon: '🔍' },
    ],
  },
  '8': {
    title: 'LGS Kokpiti',
    badge: '🎯 8. Sınıf LGS',
    gradient: 'from-[#0b1230] via-indigo-800 to-blue-700',
    accent: 'text-indigo-700 bg-indigo-50 border-indigo-200',
    games: [
      { id: 'number-line', name: 'Sayı Doğrusu Nişancısı', desc: 'Kareköklü ve üslü tahmin', icon: '🎯' },
      { id: 'error-hunter', name: 'Hata Avcısı', desc: 'Özdeşlik ve köklü sayı tuzakları', icon: '🔍' },
      { id: 'graph-shooter', name: 'Grafik Nişancısı', desc: 'Eğim ve sabit terimle doğruyu kur', icon: '📈' },
    ],
  },
  '9-10': {
    title: 'Temel Atölyesi',
    badge: '⚙️ 9–10. Sınıf',
    gradient: 'from-violet-700 via-purple-700 to-indigo-800',
    accent: 'text-violet-700 bg-violet-50 border-violet-200',
    games: [
      { id: 'number-line', name: 'Sayı Doğrusu Nişancısı', desc: 'Köklü ve mutlak değer aralığı', icon: '🎯' },
      { id: 'error-hunter', name: 'Hata Avcısı', desc: 'Denklem ve kök işareti hataları', icon: '🔍' },
      { id: 'graph-shooter', name: 'Grafik Nişancısı', desc: 'Doğru ve parabol nişancılığı', icon: '📈' },
    ],
  },
  '11-12': {
    title: 'YKS Rotası',
    badge: '🎓 11–12. Sınıf YKS',
    gradient: 'from-slate-900 via-blue-900 to-indigo-950',
    accent: 'text-blue-700 bg-blue-50 border-blue-200',
    games: [
      { id: 'number-line', name: 'Sayı Doğrusu Nişancısı', desc: 'Logaritma ve köklü tahmin', icon: '🎯' },
      { id: 'error-hunter', name: 'Hata Avcısı', desc: 'Logaritma ve denklem adımları', icon: '🔍' },
      { id: 'graph-shooter', name: 'Grafik Nişancısı', desc: 'Parabol ve doğrusal fonksiyonlar', icon: '📈' },
    ],
  },
};

function generateQuestionById(gameId, gradeNum, level, usedPrompts) {
  const fnMap = {
    'arithmetic-master': generateArithmeticMasterQuestion,
    'number-line': generateNumberLineQuestion,
    'target-number': generateTargetNumberQuestion,
    'error-hunter': generateErrorHunterQuestion,
    'graph-shooter': generateGraphShooterQuestion,
  };
  const gen = fnMap[gameId] || generateNumberLineQuestion;
  for (let i = 0; i < 20; i += 1) {
    const q = gen(gradeNum, level);
    const key = `${q.prompt}|${q.label || ''}|${q.target || ''}`;
    if (!usedPrompts.has(key)) {
      usedPrompts.add(key);
      return q;
    }
  }
  return gen(gradeNum, level);
}

const QUESTIONS_PER_ROUND = 6;

export default function StudentGames({ student }) {
  const gradeNum = useMemo(() => parseGradeNumber(student?.grade), [student?.grade]);
  const tier = useMemo(() => getGradeTier(student?.grade), [student?.grade]);
  const theme = GRADE_THEMES[tier];

  const [progress, setProgress] = useState(() => readGameProgress(student?.code));
  const [timedMode, setTimedMode] = useState(false); // Varsayılan KAPALI
  const [activeGame, setActiveGame] = useState(null);
  const [replayMistake, setReplayMistake] = useState(null);

  const [difficulty, setDifficulty] = useState(() => createDifficultyState(1));
  const [questionIdx, setQuestionIdx] = useState(0);
  const [roundPoints, setRoundPoints] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [currentQ, setCurrentQ] = useState(null);
  const [usedPrompts] = useState(() => new Set());
  const [timeLeft, setTimeLeft] = useState(120);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setProgress(readGameProgress(student?.code));
  }, [student?.code]);

  // Süreli mod açıkken geri sayım; süre bitince tur sonucu kaydedilir
  useEffect(() => {
    if (!activeGame || !timedMode || finished || replayMistake) return undefined;
    const t = setInterval(() => {
      setTimeLeft((sec) => {
        if (sec <= 1) {
          const earnedStars = correctCount >= 4 ? 2 : correctCount >= 2 ? 1 : 0;
          const updated = recordRoundResult(student?.code, {
            gameId: activeGame.id,
            roundPoints,
            earnedStars,
            finalLevel: difficulty.level,
          });
          setProgress(updated);
          setFinished(true);
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [activeGame, timedMode, finished, replayMistake, correctCount, roundPoints, difficulty.level, student?.code]);

  const startGame = (game) => {
    usedPrompts.clear();
    const savedLv = progress.difficultyByGame?.[game.id] || 1;
    const initDiff = createDifficultyState(savedLv);
    setActiveGame(game);
    setReplayMistake(null);
    setDifficulty(initDiff);
    setQuestionIdx(0);
    setRoundPoints(0);
    setCorrectCount(0);
    setTimeLeft(120);
    setFinished(false);
    setCurrentQ(generateQuestionById(game.id, gradeNum, initDiff.level, usedPrompts));
  };

  const startMistakeReplay = (mistake) => {
    const gameMeta = theme.games.find((g) => g.id === mistake.gameId) || {
      id: mistake.gameId,
      name: 'Hata Tekrarı',
      icon: '🔁',
    };
    setActiveGame(gameMeta);
    setReplayMistake(mistake);
    setFinished(false);
    setCurrentQ(mistake.payload);
  };

  const handleAnswer = (isCorrect, userAnswerText, customPoints = null) => {
    if (replayMistake) {
      if (isCorrect) {
        const updated = removeGameMistake(student?.code, replayMistake.id);
        setProgress(updated);
      }
      return;
    }

    const nextDiff = stepDifficulty(difficulty, isCorrect);
    setDifficulty(nextDiff);

    if (isCorrect) {
      const pts = customPoints !== null ? customPoints : 10 + difficulty.level * 5;
      setRoundPoints((p) => p + pts);
      setCorrectCount((c) => c + 1);
    } else if (currentQ) {
      const updated = addGameMistake(student?.code, {
        gameId: activeGame.id,
        grade: gradeNum,
        level: difficulty.level,
        prompt: currentQ.prompt,
        wrongAnswer: String(userAnswerText || ''),
        correctAnswer: String(currentQ.correctAnswer || currentQ.label || currentQ.sampleSolution || ''),
        why: currentQ.why || '',
        payload: currentQ,
      });
      setProgress(updated);
    }
  };

  const handleContinue = () => {
    if (replayMistake) {
      setActiveGame(null);
      setReplayMistake(null);
      setCurrentQ(null);
      return;
    }

    if (questionIdx + 1 >= QUESTIONS_PER_ROUND) {
      const earnedStars = correctCount >= 4 ? 2 : correctCount >= 2 ? 1 : 0;
      const updated = recordRoundResult(student?.code, {
        gameId: activeGame.id,
        roundPoints,
        earnedStars,
        finalLevel: difficulty.level,
      });
      setProgress(updated);
      setFinished(true);
      return;
    }

    setQuestionIdx((i) => i + 1);
    setCurrentQ(generateQuestionById(activeGame.id, gradeNum, difficulty.level, usedPrompts));
  };

  const renderGameBody = () => {
    if (!currentQ) return null;
    const isLast = replayMistake ? true : questionIdx + 1 >= QUESTIONS_PER_ROUND;
    const commonProps = {
      question: currentQ,
      onAnswer: handleAnswer,
      onContinue: handleContinue,
      isLast,
    };
    if (currentQ.gameId === 'arithmetic-master') return <ArithmeticMasterGame {...commonProps} />;
    if (currentQ.gameId === 'number-line') return <NumberLineGame {...commonProps} />;
    if (currentQ.gameId === 'target-number') return <TargetNumberGame {...commonProps} />;
    if (currentQ.gameId === 'error-hunter') return <ErrorHunterGame {...commonProps} />;
    if (currentQ.gameId === 'graph-shooter') return <GraphShooterGame {...commonProps} />;
    return null;
  };

  return (
    <div className="space-y-4">
      {/* Üst Özet Kartı (Yalnızca Puan & Yıldız — Sıralama yok) */}
      <div className={`rounded-3xl bg-gradient-to-br ${theme.gradient} text-white p-5 shadow-xl space-y-3`}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-white/15 px-2.5 py-1 rounded-full">
              <span>{theme.badge}</span>
              <span>• {gradeNum}. Sınıf</span>
            </div>
            <h2 className="text-xl font-black mt-2">{theme.title}</h2>
            <p className="text-xs text-white/85">Ezberleme, mantığını öğren!</p>
          </div>
          <Gamepad2 className="w-9 h-9 text-white/85 shrink-0" />
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="rounded-2xl bg-white/12 border border-white/15 p-2.5 text-center">
            <div className="text-[10.5px] font-bold text-white/80">Toplam Puan</div>
            <div className="text-base font-black mt-0.5">{progress.points}</div>
          </div>
          <div className="rounded-2xl bg-white/12 border border-white/15 p-2.5 text-center">
            <div className="text-[10.5px] font-bold text-white/80">Yıldızlarım</div>
            <div className="text-base font-black mt-0.5 flex items-center justify-center gap-1">
              <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
              <span>{progress.stars}</span>
            </div>
          </div>
          <div className="rounded-2xl bg-white/12 border border-white/15 p-2.5 text-center">
            <div className="text-[10.5px] font-bold text-white/80">En İyi Tur</div>
            <div className="text-base font-black mt-0.5">{progress.bestScore}</div>
          </div>
        </div>
      </div>

      {/* Aktif Oyun Ekranı */}
      {activeGame ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-black text-slate-900 text-sm flex items-center gap-2">
              <span>{activeGame.icon}</span>
              <span>{replayMistake ? 'Hata Tekrarı' : activeGame.name}</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-extrabold">
              {!replayMistake && !finished && (
                <span className="rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 px-2.5 py-1">
                  Seviye {difficulty.level}/3
                </span>
              )}
              {timedMode && !replayMistake && !finished && (
                <span className="inline-flex items-center gap-1 rounded-xl bg-amber-50 border border-amber-200 px-2.5 py-1 text-amber-800">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{timeLeft} sn</span>
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  setActiveGame(null);
                  setReplayMistake(null);
                  setCurrentQ(null);
                }}
                className="rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-slate-700"
              >
                Çık
              </button>
            </div>
          </div>

          {finished ? (
            <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-indigo-50 border border-emerald-200 p-5 text-center space-y-3">
              <Trophy className="w-10 h-10 text-amber-500 mx-auto" />
              <div className="text-lg font-black text-slate-900">Tur Tamamlandı!</div>
              <div className="text-sm font-bold text-slate-700">
                {correctCount} / {QUESTIONS_PER_ROUND} doğru •{' '}
                <span className="text-emerald-700">+{roundPoints} Puan</span>
              </div>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => startGame(activeGame)}
                  className="min-h-[44px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-extrabold inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Tekrar Oyna</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveGame(null)}
                  className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-extrabold text-slate-700"
                >
                  Oyun Listesi
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {!replayMistake && (
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>
                    Soru {questionIdx + 1} / {QUESTIONS_PER_ROUND}
                  </span>
                  <span className="text-emerald-700">Tur Puanı: {roundPoints}</span>
                </div>
              )}
              {renderGameBody()}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* İsteğe Bağlı Süreli Mod Anahtarı (Varsayılan KAPALI) */}
          <div className="rounded-2xl bg-white border border-slate-200 px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Timer className="w-4 h-4 text-indigo-600" />
              <div>
                <div>Süreli Mod (İsteğe Bağlı)</div>
                <div className="text-[11px] font-normal text-slate-500">
                  Kapalıyken rahatça düşünerek çözebilirsin.
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={timedMode}
              onClick={() => setTimedMode((v) => !v)}
              className={`min-w-[54px] min-h-[32px] rounded-full px-1 transition flex items-center ${
                timedMode ? 'bg-indigo-600 justify-end' : 'bg-slate-200 justify-start'
              }`}
            >
              <span className="w-6 h-6 rounded-full bg-white shadow-sm" />
            </button>
          </div>

          {/* Oyun Kartları */}
          <div className="grid sm:grid-cols-2 gap-3">
            {theme.games.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => startGame(g)}
                className="rounded-3xl bg-white border border-slate-200 hover:border-indigo-400 p-4 text-left shadow-sm flex items-center justify-between gap-3 active:scale-[0.98] transition min-h-[72px]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-2xl shrink-0">
                    {g.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-black text-slate-900 truncate">{g.name}</div>
                    <div className="text-xs text-slate-500 line-clamp-1">{g.desc}</div>
                  </div>
                </div>
                <span className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Play className="w-4 h-4 fill-white" />
                </span>
              </button>
            ))}
          </div>

          {/* Hatalarımı Tekrar Oyna */}
          <div className="rounded-3xl bg-white border border-slate-200 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-black text-slate-900">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Hatalarımı Tekrar Oyna ({progress.mistakes.length})</span>
              </div>
            </div>

            {progress.mistakes.length === 0 ? (
              <p className="text-xs text-slate-500">
                Yanlış çözdüğün sorular burada toplanır; tekrar çözüp doğru yaptığında listeden temizlenir.
              </p>
            ) : (
              <div className="space-y-2">
                {progress.mistakes.slice(0, 6).map((m) => (
                  <div
                    key={m.id}
                    className="rounded-2xl bg-amber-50/70 border border-amber-200 px-3 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-slate-900 truncate">{m.prompt}</div>
                      <div className="text-[11px] text-amber-900 truncate">Doğrusu: {m.correctAnswer}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startMistakeReplay(m)}
                        className="min-h-[38px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-3 text-[11px] font-extrabold"
                      >
                        Tekrar Çöz
                      </button>
                      <button
                        type="button"
                        onClick={() => setProgress(removeGameMistake(student?.code, m.id))}
                        aria-label="Listeden kaldır"
                        className="min-w-[36px] min-h-[36px] rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-rose-600 flex items-center justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

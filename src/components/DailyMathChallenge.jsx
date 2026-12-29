import React, { useMemo, useState } from 'react';
import { CheckCircle2, Flame, Lightbulb, RefreshCw, Trophy, XCircle } from 'lucide-react';

const MATH_CHALLENGES = [
  {
    id: 'q1',
    level: 'LGS Tarzı',
    topic: 'Üslü İfadeler',
    question: '2¹⁰ sayısının yarısı aşağıdakilerden hangisidir?',
    options: ['2⁵', '2⁹', '1¹⁰', '2⁸'],
    correctIndex: 1,
    hint: 'Bir sayıyı 2’ye bölmek üssünü 1 azaltır: 2¹⁰ ÷ 2¹ = 2¹⁰⁻¹ = 2⁹.',
  },
  {
    id: 'q2',
    level: 'Geometri',
    topic: 'Dik Üçgen',
    question: 'Dik kenarları 6 cm ve 8 cm olan bir dik üçgenin hipotenüsü kaç cm’dir?',
    options: ['10 cm', '12 cm', '14 cm', '9 cm'],
    correctIndex: 0,
    hint: '3-4-5 özel dik üçgeninin 2 katıdır: 6-8-10 (6² + 8² = 36 + 64 = 100 = 10²).',
  },
  {
    id: 'q3',
    level: 'TYT Tarzı',
    topic: 'Özdeşlikler',
    question: 'x + y = 7 ve x - y = 3 olduğuna göre x² - y² değeri kaçtır?',
    options: ['10', '40', '21', '58'],
    correctIndex: 2,
    hint: 'İki kare farkı özdeşliği: x² - y² = (x - y)(x + y) = 3 · 7 = 21.',
  },
  {
    id: 'q4',
    level: 'LGS Tarzı',
    topic: 'Köklü Sayılar',
    question: '√72 sayısı aşağıdakilerden hangisine eşittir?',
    options: ['4√3', '6√2', '8√2', '3√6'],
    correctIndex: 1,
    hint: '72 = 36 · 2 olduğundan √72 = √(36 · 2) = 6√2 bulunur.',
  },
  {
    id: 'q5',
    level: 'TYT Tarzı',
    topic: 'Temel Kavramlar',
    question: 'Ardışık 3 tek tam sayının toplamı 57 ise en büyük sayı kaçtır?',
    options: ['17', '19', '21', '23'],
    correctIndex: 2,
    hint: 'Ortadaki sayı 57 ÷ 3 = 19 olur. Ardışık tek sayılar 17, 19, 21 olduğundan en büyüğü 21’dir.',
  },
  {
    id: 'q6',
    level: 'Geometri',
    topic: 'Çember & Daire',
    question: 'Yarıçapı 4 cm olan dairenin alanı kaç π cm²’dir?',
    options: ['8π', '12π', '16π', '32π'],
    correctIndex: 2,
    hint: 'Dairenin alanı A = π · r² formülüyle bulunur: π · 4² = 16π.',
  },
  {
    id: 'q7',
    level: 'LGS Tarzı',
    topic: 'Yüzdeler',
    question: '200 TL’lik bir ürüne önce %20 indirim yapılırsa yeni fiyatı kaç TL olur?',
    options: ['180 TL', '160 TL', '150 TL', '140 TL'],
    correctIndex: 1,
    hint: '200’ün %20’si 40 TL’dir. 200 - 40 = 160 TL.',
  },
  {
    id: 'q8',
    level: 'TYT Tarzı',
    topic: 'Fonksiyonlar',
    question: 'f(x) = 3x - 5 ise f(4) değeri kaçtır?',
    options: ['7', '12', '9', '5'],
    correctIndex: 0,
    hint: 'x yerine 4 yazılır: f(4) = 3 · 4 - 5 = 12 - 5 = 7.',
  },
  {
    id: 'q9',
    level: 'Geometri',
    topic: 'Üçgende Açılar',
    question: 'Bir ikizkenar üçgenin tepe açısı 40° ise taban açılarından biri kaç derecedir?',
    options: ['50°', '60°', '70°', '80°'],
    correctIndex: 2,
    hint: '(180° - 40°) ÷ 2 = 140° ÷ 2 = 70°.',
  },
  {
    id: 'q10',
    level: 'AYT Tarzı',
    topic: 'Logaritma',
    question: 'log₂(32) ifadesinin değeri kaçtır?',
    options: ['4', '5', '6', '16'],
    correctIndex: 1,
    hint: '32 = 2⁵ olduğundan log₂(2⁵) = 5 bulunur.',
  },
];

const STORAGE_KEY = 'hh_daily_quiz_v1';

function readQuizStats() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        solvedIds: Array.isArray(parsed.solvedIds) ? parsed.solvedIds : [],
        streak: Number(parsed.streak) || 0,
      };
    }
  } catch {
    // ignore storage errors
  }
  return { solvedIds: [], streak: 0 };
}

function saveQuizStats(stats) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage errors
  }
}

export default function DailyMathChallenge({ onSaveMistake } = {}) {
  const initialDayIdx = useMemo(() => {
    const dayNumber = Math.floor(Date.now() / 86400000);
    return dayNumber % MATH_CHALLENGES.length;
  }, []);

  const [questionIdx, setQuestionIdx] = useState(initialDayIdx);
  const [selectedOption, setSelectedOption] = useState(null);
  const [stats, setStats] = useState(() => readQuizStats());

  const current = MATH_CHALLENGES[questionIdx % MATH_CHALLENGES.length];
  const answered = selectedOption !== null;
  const isCorrect = selectedOption === current.correctIndex;

  const handleSelect = (idx) => {
    if (answered) return;
    setSelectedOption(idx);
    const right = idx === current.correctIndex;
    const nextSolved = right && !stats.solvedIds.includes(current.id)
      ? [...stats.solvedIds, current.id]
      : stats.solvedIds;
    const nextStats = {
      solvedIds: nextSolved,
      streak: right ? stats.streak + 1 : 0,
    };
    setStats(nextStats);
    saveQuizStats(nextStats);
  };

  const handleNext = () => {
    setSelectedOption(null);
    setQuestionIdx((i) => (i + 1) % MATH_CHALLENGES.length);
  };

  return (
    <section className="relative overflow-hidden rounded-3xl bg-white border-2 border-indigo-200/80 p-4 sm:p-5 shadow-md space-y-3.5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 -right-4 font-serif font-black text-7xl hh-watermark-symbols select-none"
      >
        ∑
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0b1230] via-indigo-700 to-blue-600 text-white flex items-center justify-center font-serif font-black text-base shadow-sm">
            π
          </span>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs sm:text-sm font-black text-slate-900">
                Günün Matematik Sorusu
              </span>
              <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-extrabold text-indigo-700">
                {current.level}
              </span>
            </div>
            <div className="text-[11px] font-semibold text-slate-500">
              Konu: {current.topic}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {stats.solvedIds.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-1 text-[10.5px] font-extrabold text-emerald-700">
              <Trophy className="w-3 h-3" />
              {stats.solvedIds.length}
            </span>
          )}
          {stats.streak > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-1 text-[10.5px] font-extrabold text-amber-700">
              <Flame className="w-3 h-3 text-amber-500" />
              {stats.streak} Seri
            </span>
          )}
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1.5 text-[11px] font-extrabold active:scale-[0.96] transition"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Başka Soru</span>
          </button>
        </div>
      </div>

      <div className="relative z-10 rounded-2xl bg-slate-50 border border-slate-200/80 px-3.5 py-3">
        <p className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
          {current.question}
        </p>
      </div>

      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2">
        {current.options.map((opt, idx) => {
          const letter = ['A', 'B', 'C', 'D'][idx];
          const isThisCorrect = idx === current.correctIndex;
          const isThisSelected = idx === selectedOption;

          let btnClass =
            'bg-slate-50 hover:bg-indigo-50 border-slate-200 text-slate-800 hover:border-indigo-300';
          if (answered) {
            if (isThisCorrect) {
              btnClass = 'bg-emerald-50 border-emerald-400 text-emerald-800 ring-1 ring-emerald-400/50';
            } else if (isThisSelected) {
              btnClass = 'bg-rose-50 border-rose-400 text-rose-800';
            } else {
              btnClass = 'bg-slate-50/70 border-slate-200 text-slate-400 opacity-75';
            }
          }

          return (
            <button
              key={opt}
              type="button"
              disabled={answered}
              onClick={() => handleSelect(idx)}
              className={`rounded-2xl border px-3 py-2.5 text-left text-xs sm:text-sm font-extrabold flex items-center justify-between gap-2 active:scale-[0.97] transition ${btnClass}`}
            >
              <span className="truncate">
                <span className="opacity-65 mr-1.5">{letter})</span>
                {opt}
              </span>
              {answered && isThisCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
              {answered && isThisSelected && !isThisCorrect && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
            </button>
          );
        })}
      </div>

      {answered && (
        <div
          className={`relative z-10 hh-accordion-anim rounded-2xl border p-3 text-xs flex items-start gap-2.5 ${
            isCorrect
              ? 'bg-emerald-50 border-emerald-200 dark:border-emerald-400/50 text-emerald-950 dark:text-emerald-200'
              : 'bg-amber-50 border-amber-200 dark:border-amber-400/50 text-amber-950 dark:text-amber-200'
          }`}
        >
          <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-amber-500 dark:text-amber-300" />
          <div className="space-y-1.5 flex-1">
            <div className={`font-black ${isCorrect ? 'text-emerald-900 dark:text-emerald-300' : 'text-amber-900 dark:text-amber-300'}`}>
              {isCorrect ? 'Harika! Doğru cevap 🎉' : 'Yaklaştın! Doğru çözüm:'}
            </div>
            <div className={`font-semibold leading-relaxed ${isCorrect ? 'text-emerald-900 dark:text-emerald-100' : 'text-amber-900 dark:text-amber-100'}`}>
              {current.hint}
            </div>
            {!isCorrect && typeof onSaveMistake === 'function' && (
              <button
                type="button"
                onClick={() => onSaveMistake(current)}
                className="mt-1 inline-flex items-center gap-1 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-3 py-1.5 text-[11px] font-black"
              >
                + Hata Defterime Ekle
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

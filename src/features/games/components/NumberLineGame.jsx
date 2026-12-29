import React, { useMemo, useState } from 'react';
import GameFeedbackCard from './GameFeedbackCard';
import { formatTrNumber } from '../difficultyEngine';

export default function NumberLineGame({ question, onAnswer, onContinue, isLast }) {
  const mid = Number(((question.min + question.max) / 2).toFixed(2));
  const [guess, setGuess] = useState(mid);
  const [submitted, setSubmitted] = useState(false);

  const span = Math.max(1, question.max - question.min);
  const guessPct = Math.min(100, Math.max(0, ((guess - question.min) / span) * 100));
  const targetPct = Math.min(100, Math.max(0, ((question.targetValue - question.min) / span) * 100));
  const errorRatio = Math.abs(guess - question.targetValue) / span;
  const isClose = errorRatio <= 0.08;
  const proximityPoints = isClose ? (errorRatio <= 0.03 ? 15 : 10) : 0;

  const ticks = useMemo(() => {
    const count = 4;
    return Array.from({ length: count + 1 }, (_, i) => {
      const val = question.min + (span * i) / count;
      return { pct: (i / count) * 100, label: formatTrNumber(Number(val.toFixed(2))) };
    });
  }, [question.min, span]);

  const handleSubmit = () => {
    if (submitted) return;
    setSubmitted(true);
    onAnswer?.(isClose, formatTrNumber(guess), proximityPoints);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-center space-y-1.5">
        <div className="text-[11px] font-extrabold text-indigo-600 uppercase tracking-wide">
          Sayı Doğrusu Nişancısı • {question.grade}. Sınıf
        </div>
        <div className="text-base sm:text-lg font-black text-slate-900">
          {question.prompt}
        </div>
        <div className="inline-block rounded-xl bg-indigo-600 text-white px-4 py-1.5 text-lg font-black mt-1">
          {question.label}
        </div>
      </div>

      {/* İnteraktif SVG Sayı Doğrusu */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        <svg viewBox="0 0 360 90" className="w-full h-24 overflow-visible" aria-label="Sayı doğrusu">
          <line x1="20" y1="45" x2="340" y2="45" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          {ticks.map((tk) => {
            const x = 20 + (320 * tk.pct) / 100;
            return (
              <g key={tk.label}>
                <line x1={x} y1="37" x2={x} y2="53" stroke="#64748b" strokeWidth="2" />
                <text x={x} y="72" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">
                  {tk.label}
                </text>
              </g>
            );
          })}

          {/* Doğru yer animasyonlu işaretçisi (gönderilince görünür) */}
          {submitted && (
            <g className="transition-all duration-500">
              <circle
                cx={20 + (320 * targetPct) / 100}
                cy="45"
                r="9"
                fill="#10b981"
                stroke="#ffffff"
                strokeWidth="2.5"
              />
              <text
                x={20 + (320 * targetPct) / 100}
                y="22"
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill="#047857"
              >
                Doğru: {formatTrNumber(question.targetValue)}
              </text>
            </g>
          )}

          {/* Öğrencinin tahmini */}
          <circle
            cx={20 + (320 * guessPct) / 100}
            cy="45"
            r="7"
            fill={submitted ? (isClose ? '#10b981' : '#e11d48') : '#4f46e5'}
            stroke="#ffffff"
            strokeWidth="2"
          />
        </svg>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600">
            <span>Seçimin:</span>
            <span className="text-indigo-700 font-black text-sm">{formatTrNumber(guess)}</span>
          </div>
          <input
            type="range"
            min={question.min}
            max={question.max}
            step={question.step || 0.1}
            disabled={submitted}
            value={guess}
            onChange={(e) => setGuess(Number(e.target.value))}
            className="w-full h-11 accent-indigo-600 cursor-pointer"
          />
        </div>

        {!submitted && (
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full min-h-[46px] rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm active:scale-[0.98] transition"
          >
            Nişan Al & Onayla
          </button>
        )}
      </div>

      {submitted && (
        <GameFeedbackCard
          isCorrect={isClose}
          correctAnswer={`${question.label} ≈ ${formatTrNumber(question.targetValue)}`}
          why={question.why}
          extraBadge={isClose ? `+${proximityPoints} Puan` : '0 Puan'}
          onContinue={() => {
            setSubmitted(false);
            setGuess(mid);
            onContinue?.();
          }}
          isLast={isLast}
        />
      )}
    </div>
  );
}

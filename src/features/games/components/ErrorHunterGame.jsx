import React, { useState } from 'react';
import GameFeedbackCard from './GameFeedbackCard';

export default function ErrorHunterGame({ question, onAnswer, onContinue, isLast }) {
  const [selectedIdx, setSelectedIdx] = useState(null);
  const answered = selectedIdx !== null;
  const isCorrect = selectedIdx === question.correctIndex;

  const handlePick = (idx) => {
    if (answered) return;
    setSelectedIdx(idx);
    onAnswer?.(idx === question.correctIndex, question.options[idx]);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
        <div className="text-[11px] font-extrabold text-indigo-600 uppercase tracking-wide">
          Hata Avcısı • {question.grade}. Sınıf
        </div>
        <div className="text-sm font-black text-slate-900">{question.prompt}</div>

        <div className="space-y-1.5 pt-1">
          {question.lines.map((line, i) => {
            const isWrongLine = answered && i === question.wrongStepIndex;
            return (
              <div
                key={`${line}-${i}`}
                className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-mono font-bold border ${
                  isWrongLine
                    ? 'bg-rose-50 border-rose-300 text-rose-900'
                    : i === 0
                      ? 'bg-indigo-50/70 border-indigo-200 text-indigo-950'
                      : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                {line}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {question.options.map((opt, idx) => {
          const isPicked = selectedIdx === idx;
          const isRight = idx === question.correctIndex;
          let cls = 'bg-white border-slate-200 text-slate-900 hover:border-indigo-400';
          if (answered) {
            if (isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
            else if (isPicked) cls = 'bg-rose-50 border-rose-400 text-rose-900';
            else cls = 'bg-slate-50 border-slate-200 text-slate-400';
          }
          return (
            <button
              key={opt}
              type="button"
              disabled={answered}
              onClick={() => handlePick(idx)}
              className={`min-h-[48px] rounded-2xl border-2 px-2 py-2.5 text-xs sm:text-sm font-black transition active:scale-[0.97] ${cls}`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {answered && (
        <GameFeedbackCard
          isCorrect={isCorrect}
          correctAnswer={`${question.correctAnswer} (${question.mistakeName})`}
          why={`${question.correctStep}. ${question.why}`}
          onContinue={() => {
            setSelectedIdx(null);
            onContinue?.();
          }}
          isLast={isLast}
        />
      )}
    </div>
  );
}

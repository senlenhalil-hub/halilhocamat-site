import React, { useState } from 'react';
import GameFeedbackCard from './GameFeedbackCard';

export default function ArithmeticMasterGame({ question, onAnswer, onContinue, isLast }) {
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
      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 text-center space-y-1.5">
        <div className="text-[11px] font-extrabold text-indigo-600 uppercase tracking-wide">
          {question.grade}. Sınıf • Seviye {question.level}
        </div>
        <div className="text-lg sm:text-xl font-black text-slate-900 leading-snug">
          {question.prompt}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {question.options.map((opt, idx) => {
          const isPicked = selectedIdx === idx;
          const isRight = idx === question.correctIndex;
          let cls = 'bg-white border-slate-200 text-slate-900 hover:border-indigo-400 hover:bg-indigo-50/50';
          if (answered) {
            if (isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
            else if (isPicked) cls = 'bg-rose-50 border-rose-400 text-rose-900';
            else cls = 'bg-slate-50 border-slate-200 text-slate-400';
          }
          return (
            <button
              key={`${opt}-${idx}`}
              type="button"
              disabled={answered}
              onClick={() => handlePick(idx)}
              className={`min-h-[54px] rounded-2xl border-2 px-3 py-3 text-base font-black transition active:scale-[0.98] ${cls}`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {answered && (
        <GameFeedbackCard
          isCorrect={isCorrect}
          correctAnswer={question.correctAnswer}
          why={question.why}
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

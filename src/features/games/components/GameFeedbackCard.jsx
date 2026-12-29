import React from 'react';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';

export default function GameFeedbackCard({
  isCorrect,
  correctAnswer,
  why,
  extraBadge,
  onContinue,
  isLast = false,
}) {
  return (
    <div
      className={`rounded-2xl border p-4 space-y-2.5 ${
        isCorrect
          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
          : 'bg-rose-50 border-rose-200 text-rose-900'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-sm font-black">
          {isCorrect ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Harika! Doğru Cevap</span>
            </>
          ) : (
            <>
              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Doğru Cevap: {correctAnswer}</span>
            </>
          )}
        </div>
        {extraBadge && (
          <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-extrabold">
            {extraBadge}
          </span>
        )}
      </div>

      {why && (
        <div className="rounded-xl bg-white/85 border border-black/5 px-3 py-2 text-xs leading-relaxed text-slate-800">
          <strong className="text-indigo-700">Neden? </strong>
          {why}
        </div>
      )}

      <button
        type="button"
        onClick={onContinue}
        className="w-full min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
      >
        <span>{isLast ? 'Turu Tamamla' : 'Devam'}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}

import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import Formula3DVisual from './Formula3DVisual';
import { KatexBlock, KatexText } from './KatexMath';

export default function FormulaDetailModal({ card, onClose }) {
  if (!card) return null;

  return (
    <div className="fixed inset-0 z-[80] bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col">
        <div className="bg-gradient-to-r from-[#0B1120] via-indigo-900 to-blue-900 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold text-emerald-300 uppercase">
              {card.grade}. Sınıf • {card.unit}
            </div>
            <h3 className="text-base sm:text-lg font-black truncate">{card.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <Formula3DVisual visualType={card.visualType} visualConfig={card.visualConfig} />

          <div className="rounded-2xl bg-[#0B1120] text-white p-4 border border-indigo-400/30 text-center">
            <div className="text-base sm:text-lg font-bold">
              <KatexBlock latex={card.formulaLatex} />
            </div>
          </div>

          <div className="space-y-2 text-xs sm:text-sm">
            <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 p-3 text-slate-800 dark:text-slate-100">
              <strong className="text-indigo-800 dark:text-indigo-300">Halil Hoca Mantığı: </strong>
              <KatexText text={card.halilHocaNote} />
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 p-3 text-slate-800 dark:text-slate-100">
              <strong className="text-emerald-800 dark:text-emerald-300">10 Saniyelik Örnek: </strong>
              <KatexText text={card.example} />
            </div>
            <div className="rounded-xl bg-amber-50 dark:bg-rose-950/35 border border-amber-200 dark:border-rose-800/60 p-3 text-slate-800 dark:text-slate-100 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-amber-900 dark:text-rose-300">Sınav Tuzağı: </strong>
                <KatexText text={card.examTrap} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

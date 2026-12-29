import React from 'react';
import { BookOpen, X } from 'lucide-react';
import FormulaBoxSection from '../formula-box/FormulaBoxSection';

export default function FormulaSheetModal({
  open,
  onClose,
  studentGrade = '8. Sınıf (LGS)',
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-5xl rounded-t-3xl sm:rounded-3xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[94dvh] flex flex-col">
        <div className="bg-gradient-to-r from-[#0B1120] via-indigo-950 to-slate-900 text-white px-5 py-3.5 flex items-center justify-between gap-3 border-b border-indigo-400/20">
          <div className="inline-flex items-center gap-2 text-sm font-black">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <span>3B Formül Kutusu • 5–8. Sınıf Tam Müfredat</span>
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

        <div className="p-4 sm:p-5 overflow-y-auto">
          <FormulaBoxSection initialGrade={studentGrade} />
        </div>
      </div>
    </div>
  );
}

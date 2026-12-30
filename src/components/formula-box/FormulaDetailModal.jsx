import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Calculator, X } from 'lucide-react';
import Formula3DVisual from './Formula3DVisual';
import { KatexBlock, KatexText } from './KatexMath';

function formatSubscripts(text) {
  return String(text || '').split(/(h_y|A_taban|h_a|A_dilim|a_n)/g).map((part, idx) => {
    if (part === 'h_y') return <span key={idx}>h<sub>y</sub></span>;
    if (part === 'A_taban') return <span key={idx}>A<sub>taban</sub></span>;
    if (part === 'h_a') return <span key={idx}>h<sub>a</sub></span>;
    if (part === 'A_dilim') return <span key={idx}>A<sub>dilim</sub></span>;
    if (part === 'a_n') return <span key={idx}>a<sub>n</sub></span>;
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function FormulaDetailModal({ card, onClose }) {
  const [algebra, setAlgebra] = useState(null);

  const handleAlgebraChange = useCallback((data) => {
    setAlgebra(data);
  }, []);

  // Escape ile kapatma + arka plan scroll kilidi
  useEffect(() => {
    if (!card) return undefined;
    setAlgebra(null);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [card, onClose]);

  if (!card) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="formula-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[80] bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-5xl rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden max-h-[94dvh] flex flex-col"
      >
        {/* Başlık */}
        <div className="bg-gradient-to-r from-[#0B1120] via-indigo-900 to-blue-900 text-white px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold text-emerald-300 uppercase">
              {card.grade}. Sınıf • {card.unit} {card.is3D ? '• 3B WebGL Laboratuvarı' : '• Etkileşimli Laboratuvar'}
            </div>
            <h3 id="formula-modal-title" className="text-base sm:text-lg font-black truncate">
              {card.title}
            </h3>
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

        {/* İçerik: Masaüstünde 2 sütun (Sol: Sahne, Sağ: Canlı Cebir + Formül + Notlar), Mobilde alt alta */}
        <div className="p-4 sm:p-5 overflow-y-auto grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <Formula3DVisual
              visualType={card.visualType}
              visualConfig={card.visualConfig}
              is3D={card.is3D}
              useWebGL={Boolean(card.is3D)}
              onAlgebraChange={handleAlgebraChange}
            />
          </div>

          <div className="lg:col-span-5 space-y-3">
            {/* GeoGebra Canlı Cebir & Adım Adım Hesaplama Paneli */}
            {algebra && (
              <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-[#101942] to-slate-950 text-white p-3.5 border border-sky-400/35 space-y-2 shadow-lg">
                <div className="flex items-center gap-1.5 text-[11px] font-black text-sky-300 uppercase tracking-wide">
                  <Calculator className="w-3.5 h-3.5" />
                  <span>Canlı Cebir & Hesaplama Paneli</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-1.5">
                    <span className="text-[10px] text-slate-400 block font-bold">1. Sembolik Formül</span>
                    <span className="font-extrabold text-slate-100">{formatSubscripts(algebra.symbolic)}</span>
                  </div>
                  <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-1.5">
                    <span className="text-[10px] text-slate-400 block font-bold">2. Değerleri Yerine Koyma</span>
                    <span className="font-extrabold text-amber-200">{formatSubscripts(algebra.substitution)}</span>
                  </div>
                  <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-3 py-2">
                    <span className="text-[10px] text-emerald-200 block font-bold">3. Canlı Sonuç</span>
                    <span className="text-sm font-black text-emerald-300">{formatSubscripts(algebra.result)}</span>
                  </div>
                  {Array.isArray(algebra.extras) && algebra.extras.length > 0 && (
                    <div className="pt-1 flex flex-wrap gap-1.5">
                      {algebra.extras.map((ex, idx) => (
                        <span key={idx} className="rounded-lg bg-white/10 px-2 py-0.5 text-[10.5px] font-bold text-sky-200">
                          {formatSubscripts(ex)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* KaTeX Formül Kutusu */}
            <div className="rounded-2xl bg-[#0B1120] text-white p-3.5 border border-indigo-400/30 text-center">
              <div className="text-sm sm:text-base font-bold">
                <KatexBlock latex={card.formulaLatex} />
              </div>
            </div>

            {/* Notlar */}
            <div className="space-y-2 text-xs">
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
    </div>
  );
}

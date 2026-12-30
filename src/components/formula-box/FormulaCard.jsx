import React, { useState } from 'react';
import { AlertTriangle, Check, Eye, Flame, RotateCcw, Star } from 'lucide-react';
import Formula3DVisual from './Formula3DVisual';
import { KatexBlock, KatexText } from './KatexMath';

export default function FormulaCard({
  card,
  isFavorite,
  onToggleFavorite,
  memorizeMode,
  studyResult, // 'known' | 'review' | undefined
  onMarkStudy,
  onOpenDetail,
}) {
  const [revealed, setRevealed] = useState(false);
  const isBlurred = memorizeMode && !revealed;

  return (
    <article className="rounded-3xl bg-white/95 dark:bg-slate-900/75 backdrop-blur-md border border-slate-200 dark:border-slate-700/60 p-4 shadow-md space-y-3 flex flex-col justify-between">
      <div className="space-y-3">
        {/* 1. Üst Rozet Satırı */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="rounded-full bg-indigo-600 text-white px-2.5 py-0.5 text-[10.5px] font-black">
              {card.grade}. Sınıf
            </span>
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-2.5 py-0.5 text-[10.5px] font-bold truncate max-w-[150px]">
              {card.unit}
            </span>
            {card.isHighPriority && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-500/20 border border-amber-300 dark:border-amber-400/40 text-amber-800 dark:text-amber-300 px-2 py-0.5 text-[10px] font-extrabold">
                <Flame className="w-3 h-3" />
                <span>Sınavda Çok Çıkar</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite?.(card.id)}
            aria-label={isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
            className={`min-w-[36px] min-h-[36px] rounded-xl border flex items-center justify-center transition ${
              isFavorite
                ? 'bg-amber-400 border-amber-400 text-slate-950'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300'
            }`}
          >
            <Star className={`w-4 h-4 ${isFavorite ? 'fill-slate-950' : ''}`} />
          </button>
        </div>

        <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-snug">
          {card.title}
        </h3>

        {/* 2. Etkileşimli Görsel Sahnesi */}
        <Formula3DVisual
          visualType={card.visualType}
          visualConfig={card.visualConfig}
          is3D={card.is3D}
          compact
          onOpenFullScreen={() => onOpenDetail?.(card)}
        />

        {/* 3. Formül / Kural Kutusu (Ezber modunda blur) */}
        <div
          onClick={() => {
            if (isBlurred) setRevealed(true);
          }}
          className={`relative rounded-2xl bg-gradient-to-r from-[#0B1120] via-[#101942] to-[#1E1B4B] text-white px-3.5 py-3 border border-indigo-400/30 ${
            isBlurred ? 'cursor-pointer' : ''
          }`}
        >
          <div className={`text-sm sm:text-base font-bold transition ${isBlurred ? 'blur-md select-none' : ''}`}>
            <KatexBlock latex={card.formulaLatex} />
          </div>
          {isBlurred && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/35 backdrop-blur-sm rounded-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 border border-white/25 px-3 py-1.5 text-xs font-extrabold text-white">
                <Eye className="w-3.5 h-3.5" />
                <span>Görmek için dokun</span>
              </span>
            </div>
          )}
        </div>

        {/* 4. Halil Hoca'nın Mantığı */}
        <div className="rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 px-3 py-2 text-xs text-slate-800 dark:text-slate-100 leading-relaxed">
          <strong className="text-indigo-800 dark:text-indigo-300">Ezberleme, Anla: </strong>
          <KatexText text={card.halilHocaNote} />
        </div>

        {/* 5. 10 Saniyelik Mini Örnek (Ezber modunda blur) */}
        <div
          onClick={() => {
            if (isBlurred) setRevealed(true);
          }}
          className={`relative rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 px-3 py-2 text-xs text-slate-800 dark:text-slate-100 leading-relaxed ${
            isBlurred ? 'cursor-pointer' : ''
          }`}
        >
          <div className={isBlurred ? 'blur-md select-none' : ''}>
            <strong className="text-emerald-800 dark:text-emerald-300">10 sn Örnek: </strong>
            <KatexText text={card.example} />
          </div>
        </div>

        {/* 6. Sınav Tuzağı */}
        <div className="rounded-xl bg-amber-50/90 dark:bg-rose-950/35 border border-amber-200 dark:border-rose-800/60 px-3 py-2 text-xs text-slate-800 dark:text-slate-100 flex items-start gap-1.5 leading-relaxed">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-amber-900 dark:text-rose-300">Sınav Tuzağı: </strong>
            <KatexText text={card.examTrap} />
          </div>
        </div>
      </div>

      {/* Ezber Modu Butonları */}
      {memorizeMode && revealed && (
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => onMarkStudy?.(card.id, 'known')}
            className={`min-h-[40px] rounded-xl text-xs font-black inline-flex items-center justify-center gap-1 border transition ${
              studyResult === 'known'
                ? 'bg-emerald-500 border-emerald-500 text-slate-950'
                : 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>Bildim ✅</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onMarkStudy?.(card.id, 'review');
              setRevealed(false);
            }}
            className={`min-h-[40px] rounded-xl text-xs font-black inline-flex items-center justify-center gap-1 border transition ${
              studyResult === 'review'
                ? 'bg-amber-400 border-amber-400 text-slate-950'
                : 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Tekrar Bakayım 🔁</span>
          </button>
        </div>
      )}
    </article>
  );
}

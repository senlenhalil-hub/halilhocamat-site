import React, { useState } from 'react';

export function SquareAreaInteractive() {
  const [a, setA] = useState(4);
  const [b, setB] = useState(2);
  const total = a + b;
  const size = 160;
  const aPx = Math.round((a / total) * size);
  const bPx = size - aPx;

  return (
    <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 space-y-2.5">
      <div className="text-[11px] font-extrabold text-indigo-700 dark:text-indigo-300">
        Etkileşimli Alan Modeli: ({a} + {b})² = {a * a} + 2·({a * b}) + {b * b} = {total * total}
      </div>
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <svg viewBox="0 0 180 180" className="w-36 h-36 shrink-0">
          <g transform="translate(10,10)">
            <rect x="0" y="0" width={aPx} height={aPx} fill="#6366f1" fillOpacity="0.25" stroke="#4f46e5" strokeWidth="1.5" />
            <text x={aPx / 2} y={aPx / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#312e81">
              a²={a * a}
            </text>

            <rect x={aPx} y="0" width={bPx} height={aPx} fill="#10b981" fillOpacity="0.25" stroke="#059669" strokeWidth="1.5" />
            <text x={aPx + bPx / 2} y={aPx / 2 + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill="#065f46">
              ab={a * b}
            </text>

            <rect x="0" y={aPx} width={aPx} height={bPx} fill="#10b981" fillOpacity="0.25" stroke="#059669" strokeWidth="1.5" />
            <text x={aPx / 2} y={aPx + bPx / 2 + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill="#065f46">
              ab={a * b}
            </text>

            <rect x={aPx} y={aPx} width={bPx} height={bPx} fill="#f59e0b" fillOpacity="0.3" stroke="#d97706" strokeWidth="1.5" />
            <text x={aPx + bPx / 2} y={aPx + bPx / 2 + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill="#92400e">
              b²={b * b}
            </text>
          </g>
        </svg>

        <div className="flex-1 w-full space-y-2 text-xs">
          <div>
            <div className="flex justify-between font-bold text-slate-700 dark:text-slate-200">
              <span>a kenarı</span>
              <span>{a}</span>
            </div>
            <input
              type="range"
              min="2"
              max="6"
              value={a}
              onChange={(e) => setA(Number(e.target.value))}
              className="w-full h-9 accent-indigo-600"
            />
          </div>
          <div>
            <div className="flex justify-between font-bold text-slate-700 dark:text-slate-200">
              <span>b kenarı</span>
              <span>{b}</span>
            </div>
            <input
              type="range"
              min="1"
              max="4"
              value={b}
              onChange={(e) => setB(Number(e.target.value))}
              className="w-full h-9 accent-emerald-600"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PythagorasInteractive() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const cSq = a * a + b * b;
  const c = Number(Math.sqrt(cSq).toFixed(2));
  const scale = 10;
  const w = b * scale;
  const h = a * scale;

  return (
    <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 space-y-2.5">
      <div className="text-[11px] font-extrabold text-indigo-700 dark:text-indigo-300">
        Etkileşimli Pisagor Kareleri: {a}² + {b}² = {a * a} + {b * b} = {cSq} ⇒ c = {c}
      </div>
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <svg viewBox="0 0 210 170" className="w-44 h-36 shrink-0">
          <g transform="translate(65,25)">
            {/* Dik üçgen */}
            <polygon points={`0,0 0,${h} ${w},${h}`} fill="#e0e7ff" stroke="#312e81" strokeWidth="2" />
            {/* a² karesi (sol) */}
            <rect x={-h} y="0" width={h} height={h} fill="#6366f1" fillOpacity="0.22" stroke="#4f46e5" strokeWidth="1.5" />
            <text x={-h / 2} y={h / 2 + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill="#312e81">
              a²={a * a}
            </text>
            {/* b² karesi (alt) */}
            <rect x="0" y={h} width={w} height={w} fill="#10b981" fillOpacity="0.22" stroke="#059669" strokeWidth="1.5" />
            <text x={w / 2} y={h + w / 2 + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill="#065f46">
              b²={b * b}
            </text>
            {/* Hipotenüs etiketi */}
            <text x={w / 2 + 12} y={h / 2 - 4} fontSize="10" fontWeight="800" fill="#be123c">
              c≈{c}
            </text>
          </g>
        </svg>

        <div className="flex-1 w-full space-y-2 text-xs">
          <div>
            <div className="flex justify-between font-bold text-slate-700 dark:text-slate-200">
              <span>a dik kenarı</span>
              <span>{a}</span>
            </div>
            <input type="range" min="2" max="6" value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full h-9 accent-indigo-600" />
          </div>
          <div>
            <div className="flex justify-between font-bold text-slate-700 dark:text-slate-200">
              <span>b dik kenarı</span>
              <span>{b}</span>
            </div>
            <input type="range" min="2" max="6" value={b} onChange={(e) => setB(Number(e.target.value))} className="w-full h-9 accent-emerald-600" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CircleSliceInteractive() {
  const [slices, setSlices] = useState(8);
  const [unfolded, setUnfolded] = useState(true);

  return (
    <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[11px] font-extrabold text-indigo-700 dark:text-indigo-300">
          Daire → Dikdörtgen Dönüşümü ({slices} dilim): Taban = πr, Yükseklik = r
        </div>
        <button
          type="button"
          onClick={() => setUnfolded((v) => !v)}
          className="rounded-lg bg-indigo-600 text-white px-2.5 py-1 text-[10.5px] font-extrabold"
        >
          {unfolded ? 'Daireye Dön' : 'Dikdörtgene Aç'}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-3">
        <svg viewBox="0 0 240 90" className="w-56 h-24 shrink-0">
          {!unfolded ? (
            <g transform="translate(120,45)">
              <circle r="36" fill="#e0e7ff" stroke="#4f46e5" strokeWidth="2" />
              {Array.from({ length: slices }, (_, i) => {
                const ang = (i * 2 * Math.PI) / slices;
                return (
                  <line
                    key={i}
                    x1="0"
                    y1="0"
                    x2={36 * Math.cos(ang)}
                    y2={36 * Math.sin(ang)}
                    stroke="#4f46e5"
                    strokeWidth="1.2"
                  />
                );
              })}
            </g>
          ) : (
            <g transform="translate(20,18)">
              {Array.from({ length: slices }, (_, i) => {
                const w = 180 / slices;
                const x = i * w;
                const up = i % 2 === 0;
                return (
                  <polygon
                    key={i}
                    points={
                      up
                        ? `${x},44 ${x + w / 2},4 ${x + w},44`
                        : `${x},4 ${x + w / 2},44 ${x + w},4`
                    }
                    fill={up ? '#818cf8' : '#34d399'}
                    fillOpacity="0.65"
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                );
              })}
              <text x="90" y="60" textAnchor="middle" fontSize="10" fontWeight="800" fill="#312e81">
                Taban ≈ πr  ×  Yükseklik ≈ r  =  πr²
              </text>
            </g>
          )}
        </svg>

        <div className="flex-1 w-full text-xs">
          <div className="flex justify-between font-bold text-slate-700 dark:text-slate-200">
            <span>Dilim Sayısı</span>
            <span>{slices}</span>
          </div>
          <input
            type="range"
            min="4"
            max="16"
            step="2"
            value={slices}
            onChange={(e) => setSlices(Number(e.target.value))}
            className="w-full h-9 accent-indigo-600"
          />
        </div>
      </div>
    </div>
  );
}

export default function FormulaInteractiveSvg({ interactiveType, svgType, title }) {
  if (interactiveType === 'square-area') return <SquareAreaInteractive />;
  if (interactiveType === 'pythagoras') return <PythagorasInteractive />;
  if (interactiveType === 'circle-slice') return <CircleSliceInteractive />;

  // Temel, telifsiz, net SVG diyagramı
  return (
    <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-2.5 flex items-center justify-center">
      <svg viewBox="0 0 260 72" className="w-full max-w-[260px] h-16" aria-label={title}>
        <rect x="4" y="4" width="252" height="64" rx="12" fill="#ffffff" stroke="#e2e8f0" />
        <circle cx="36" cy="36" r="18" fill="#e0e7ff" stroke="#4f46e5" strokeWidth="2" />
        <text x="36" y="41" textAnchor="middle" fontSize="14" fontWeight="900" fill="#312e81">
          {svgType === 'sqrt'
            ? '√'
            : svgType === 'slope'
              ? 'm'
              : svgType === 'integral'
                ? '∫'
                : svgType === 'percent'
                  ? '%'
                  : 'π'}
        </text>
        <line x1="68" y1="24" x2="236" y2="24" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
        <line x1="68" y1="42" x2="195" y2="42" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
        <circle cx="222" cy="42" r="5" fill="#10b981" />
      </svg>
    </div>
  );
}

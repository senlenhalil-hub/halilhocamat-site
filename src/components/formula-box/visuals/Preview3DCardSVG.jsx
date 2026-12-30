import React, { useState } from 'react';

/**
 * 98 kartlık ızgarada WebGL context limitini korumak için 3B cisimlerin
 * yüksek kaliteli, sürgülerle canlı ölçeklenen izometrik SVG önizlemeleri.
 * "3B İncele" tıklandığında tam kapsamlı Three.js WebGL laboratuvarı açılır.
 */
export default function Preview3DCardSVG({ visualType, config = {} }) {
  const [a, setA] = useState(Number(config.a || 4));
  const [b, setB] = useState(Number(config.b || 5));
  const [c, setC] = useState(Number(config.c || config.h || 3));
  const [r, setR] = useState(Number(config.r || 3));
  const [h, setH] = useState(Number(config.h || 5));

  if (visualType === 'cube_3d') {
    const s = 32 + a * 7;
    const dx = s * 0.42;
    const dy = s * 0.28;
    const x0 = 130 - s / 2 - dx / 2;
    const y0 = 148 - s;
    return (
      <div className="space-y-2">
        <svg viewBox="0 0 260 165" className="w-full h-40">
          <polygon points={`${x0},${y0} ${x0 + dx},${y0 - dy} ${x0 + s + dx},${y0 - dy} ${x0 + s},${y0}`} fill="rgba(129,140,248,0.45)" stroke="#c7d2fe" strokeWidth="1.6" />
          <rect x={x0} y={y0} width={s} height={s} fill="rgba(56,189,248,0.38)" stroke="#7dd3fc" strokeWidth="1.6" />
          <polygon points={`${x0 + s},${y0} ${x0 + s + dx},${y0 - dy} ${x0 + s + dx},${y0 + s - dy} ${x0 + s},${y0 + s}`} fill="rgba(16,185,129,0.42)" stroke="#6ee7b7" strokeWidth="1.6" />
          <text x={x0 + s / 2} y={y0 + s + 13} textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="800">a = {a} cm</text>
          <text x="16" y="22" fill="#e2e8f0" fontSize="11" fontWeight="800">a² = {a * a} • a³ = {a ** 3}</text>
        </svg>
        <label className="block text-[11px] font-bold text-slate-200">
          <div className="flex justify-between"><span>Ayrıt (a)</span><span className="text-sky-300">{a} cm</span></div>
          <input type="range" min={2} max={6} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
      </div>
    );
  }

  if (visualType === 'rect_prism_3d') {
    const w = 36 + a * 9;
    const hh = 26 + c * 9;
    const dx = 14 + b * 4.5;
    const dy = 10 + b * 3;
    const x0 = 128 - w / 2 - dx / 2;
    const y0 = 146 - hh;
    return (
      <div className="space-y-2">
        <svg viewBox="0 0 260 165" className="w-full h-40">
          <polygon points={`${x0},${y0} ${x0 + dx},${y0 - dy} ${x0 + w + dx},${y0 - dy} ${x0 + w},${y0}`} fill="rgba(129,140,248,0.45)" stroke="#c7d2fe" strokeWidth="1.5" />
          <rect x={x0} y={y0} width={w} height={hh} fill="rgba(56,189,248,0.38)" stroke="#7dd3fc" strokeWidth="1.5" />
          <polygon points={`${x0 + w},${y0} ${x0 + w + dx},${y0 - dy} ${x0 + w + dx},${y0 + hh - dy} ${x0 + w},${y0 + hh}`} fill="rgba(16,185,129,0.42)" stroke="#6ee7b7" strokeWidth="1.5" />
          <text x={x0 + w / 2} y={y0 + hh + 13} textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontWeight="800">a={a}</text>
          <text x={x0 + w + dx + 8} y={y0 + hh / 2} fill="#fde68a" fontSize="10.5" fontWeight="800">c={c}</text>
          <text x="14" y="20" fill="#e2e8f0" fontSize="11" fontWeight="800">V = {a}·{b}·{c} = {a * b * c} cm³</text>
        </svg>
        <div className="grid grid-cols-3 gap-2 text-[10px] font-bold text-slate-200">
          <label><span>En (a): {a}</span><input type="range" min={2} max={7} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-sky-400" /></label>
          <label><span>Boy (b): {b}</span><input type="range" min={2} max={7} value={b} onChange={(e) => setB(Number(e.target.value))} className="w-full accent-emerald-400" /></label>
          <label><span>Yük. (c): {c}</span><input type="range" min={2} max={7} value={c} onChange={(e) => setC(Number(e.target.value))} className="w-full accent-amber-400" /></label>
        </div>
      </div>
    );
  }

  if (visualType === 'cylinder_3d') {
    const rx = 20 + r * 9;
    const ry = 8 + r * 2.5;
    const hh = 28 + h * 11;
    const topY = 142 - hh;
    return (
      <div className="space-y-2">
        <svg viewBox="0 0 260 165" className="w-full h-40">
          <path d={`M ${130 - rx} ${topY} L ${130 - rx} 142 A ${rx} ${ry} 0 0 0 ${130 + rx} 142 L ${130 + rx} ${topY} Z`} fill="rgba(56,189,248,0.34)" stroke="#7dd3fc" strokeWidth="1.5" />
          <ellipse cx="130" cy={topY} rx={rx} ry={ry} fill="rgba(52,211,153,0.45)" stroke="#6ee7b7" strokeWidth="1.6" />
          <ellipse cx="130" cy="142" rx={rx} ry={ry} fill="none" stroke="#6ee7b7" strokeDasharray="3 3" strokeWidth="1.2" />
          <line x1="130" y1={topY} x2="130" y2="142" stroke="#fbbf24" strokeDasharray="4 3" strokeWidth="2" />
          <line x1="130" y1="142" x2={130 + rx} y2="142" stroke="#34d399" strokeWidth="2" />
          <rect x="130" y="134" width="8" height="8" fill="none" stroke="#fbbf24" strokeWidth="1.4" />
          <text x={130 + rx / 2} y="138" textAnchor="middle" fill="#6ee7b7" fontSize="10.5" fontWeight="800">r={r}</text>
          <text x="122" y={(topY + 142) / 2} textAnchor="end" fill="#fde68a" fontSize="10.5" fontWeight="800">h={h}</text>
          <text x="14" y="20" fill="#e2e8f0" fontSize="11" fontWeight="800">V = 3·{r}²·{h} = {3 * r * r * h} cm³</text>
        </svg>
        <div className="grid grid-cols-2 gap-2 text-[10.5px] font-bold text-slate-200">
          <label><span>Yarıçap (r): {r} cm</span><input type="range" min={2} max={6} value={r} onChange={(e) => setR(Number(e.target.value))} className="w-full accent-emerald-400" /></label>
          <label><span>Yükseklik (h): {h} cm</span><input type="range" min={2} max={8} value={h} onChange={(e) => setH(Number(e.target.value))} className="w-full accent-amber-400" /></label>
        </div>
      </div>
    );
  }

  if (visualType === 'cone_3d') {
    const rx = 20 + r * 9;
    const ry = 8 + r * 2.3;
    const hh = 34 + h * 11;
    const apexY = Math.max(18, 142 - hh);
    const l = Math.hypot(r, h);
    return (
      <div className="space-y-2">
        <svg viewBox="0 0 260 165" className="w-full h-40">
          <path d={`M 130 ${apexY} L ${130 - rx} 140 A ${rx} ${ry} 0 0 0 ${130 + rx} 140 Z`} fill="rgba(168,85,247,0.34)" stroke="#e9d5ff" strokeWidth="1.5" />
          <ellipse cx="130" cy="140" rx={rx} ry={ry} fill="rgba(16,185,129,0.42)" stroke="#6ee7b7" strokeWidth="1.4" />
          <line x1="130" y1={apexY} x2="130" y2="140" stroke="#fbbf24" strokeDasharray="4 3" strokeWidth="2.2" />
          <line x1="130" y1="140" x2={130 + rx} y2="140" stroke="#34d399" strokeWidth="2.2" />
          <line x1="130" y1={apexY} x2={130 + rx} y2="140" stroke="#f472b6" strokeWidth="2.2" />
          <rect x="130" y="132" width="8" height="8" fill="none" stroke="#fbbf24" strokeWidth="1.4" />
          <text x={130 + rx / 2} y="155" textAnchor="middle" fill="#6ee7b7" fontSize="10.5" fontWeight="800">r={r}</text>
          <text x="122" y={(apexY + 140) / 2} textAnchor="end" fill="#fde68a" fontSize="10.5" fontWeight="800">h={h}</text>
          <text x={130 + rx * 0.62 + 8} y={(apexY + 140) / 2} fill="#f9a8d4" fontSize="10.5" fontWeight="800">l={l.toFixed(1)}</text>
          <text x="14" y="20" fill="#e2e8f0" fontSize="11" fontWeight="800">α = {Math.round((r / l) * 360)}°</text>
        </svg>
        <div className="grid grid-cols-2 gap-2 text-[10.5px] font-bold text-slate-200">
          <label><span>Yarıçap (r): {r} cm</span><input type="range" min={2} max={6} value={r} onChange={(e) => setR(Number(e.target.value))} className="w-full accent-emerald-400" /></label>
          <label><span>Yükseklik (h): {h} cm</span><input type="range" min={2} max={8} value={h} onChange={(e) => setH(Number(e.target.value))} className="w-full accent-amber-400" /></label>
        </div>
      </div>
    );
  }

  if (visualType === 'pyramid_3d') {
    const w = 36 + a * 8;
    const hh = 34 + h * 11;
    const apexY = Math.max(18, 138 - hh);
    const hy = Math.hypot(h, a / 2);
    return (
      <div className="space-y-2">
        <svg viewBox="0 0 260 165" className="w-full h-40">
          <polygon points={`${130 - w / 2},144 ${130 + w / 2},144 ${130 + w / 2 + 22},124 ${130 - w / 2 + 22},124`} fill="rgba(16,185,129,0.38)" stroke="#6ee7b7" strokeWidth="1.4" />
          <polygon points={`130,${apexY} ${130 - w / 2},144 ${130 + w / 2},144`} fill="rgba(245,158,11,0.36)" stroke="#fde68a" strokeWidth="1.5" />
          <polygon points={`130,${apexY} ${130 + w / 2},144 ${130 + w / 2 + 22},124`} fill="rgba(245,158,11,0.22)" stroke="#fde68a" strokeWidth="1.4" />
          <line x1="130" y1={apexY} x2="141" y2="134" stroke="#fbbf24" strokeDasharray="4 3" strokeWidth="2.2" />
          <line x1="141" y1="134" x2={130 + w / 2 + 11} y2="134" stroke="#34d399" strokeWidth="2.2" />
          <line x1="130" y1={apexY} x2={130 + w / 2 + 11} y2="134" stroke="#f43f5e" strokeWidth="2.2" />
          <text x="14" y="20" fill="#e2e8f0" fontSize="11" fontWeight="800">h={h}, a={a} → hᵧ={hy.toFixed(1)}</text>
        </svg>
        <div className="grid grid-cols-2 gap-2 text-[10.5px] font-bold text-slate-200">
          <label><span>Taban Kenarı (a): {a} cm</span><input type="range" min={3} max={10} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-emerald-400" /></label>
          <label><span>Yükseklik (h): {h} cm</span><input type="range" min={3} max={8} value={h} onChange={(e) => setH(Number(e.target.value))} className="w-full accent-amber-400" /></label>
        </div>
      </div>
    );
  }

  if (visualType === 'triangular_prism_3d') {
    const w = 40 + a * 8;
    const hh = 30 + h * 9;
    const y0 = Math.max(24, 144 - hh);
    const vol = ((a * b) / 2) * h;
    return (
      <div className="space-y-2">
        <svg viewBox="0 0 260 165" className="w-full h-40">
          <polygon points={`${120 - w / 2},${y0} ${120 + w / 2},${y0} ${120 - w / 2 + 28},${y0 - 20}`} fill="rgba(129,140,248,0.48)" stroke="#c7d2fe" strokeWidth="1.5" />
          <rect x={120 - w / 2} y={y0} width={w} height={hh} fill="rgba(56,189,248,0.34)" stroke="#7dd3fc" strokeWidth="1.5" />
          <polygon points={`${120 + w / 2},${y0} ${120 - w / 2 + 28},${y0 - 20} ${120 - w / 2 + 28},${y0 + hh - 20} ${120 + w / 2},${y0 + hh}`} fill="rgba(16,185,129,0.28)" stroke="#6ee7b7" strokeWidth="1.4" />
          <text x="14" y="20" fill="#e2e8f0" fontSize="11" fontWeight="800">V = {vol.toFixed(0)} cm³</text>
        </svg>
        <div className="grid grid-cols-3 gap-2 text-[10px] font-bold text-slate-200">
          <label><span>a: {a}</span><input type="range" min={3} max={8} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-emerald-400" /></label>
          <label><span>b: {b}</span><input type="range" min={3} max={8} value={b} onChange={(e) => setB(Number(e.target.value))} className="w-full accent-emerald-400" /></label>
          <label><span>h: {h}</span><input type="range" min={3} max={9} value={h} onChange={(e) => setH(Number(e.target.value))} className="w-full accent-amber-400" /></label>
        </div>
      </div>
    );
  }

  // unit_cubes_3d preview
  const isoCube = (x, y, z, color) => {
    const sx = 120 + (x - z) * 24;
    const sy = 126 + (x + z) * 12 - y * 24;
    return (
      <g key={`${x}-${y}-${z}`}>
        <polygon points={`${sx},${sy - 24} ${sx + 24},${sy - 12} ${sx},${sy} ${sx - 24},${sy - 12}`} fill={color} fillOpacity="0.85" stroke="#e0f2fe" strokeWidth="1" />
        <polygon points={`${sx - 24},${sy - 12} ${sx},${sy} ${sx},${sy + 24} ${sx - 24},${sy + 12}`} fill={color} fillOpacity="0.6" stroke="#e0f2fe" strokeWidth="1" />
        <polygon points={`${sx + 24},${sy - 12} ${sx},${sy} ${sx},${sy + 24} ${sx + 24},${sy + 12}`} fill={color} fillOpacity="0.4" stroke="#e0f2fe" strokeWidth="1" />
      </g>
    );
  };
  const sample = [
    [0, 0, 0, '#38bdf8'], [1, 0, 0, '#38bdf8'], [2, 0, 0, '#38bdf8'],
    [0, 0, 1, '#38bdf8'], [0, 1, 0, '#818cf8'], [0, 2, 0, '#34d399'],
  ];
  return (
    <svg viewBox="0 0 260 165" className="w-full h-40">
      {sample.map(([x, y, z, col]) => isoCube(x, y, z, col))}
      <text x="14" y="20" fill="#e2e8f0" fontSize="11" fontWeight="800">6 Birim Küp • 3B İncele ile Ön/Üst/Sağ Görünüm</text>
    </svg>
  );
}

import React, { useState } from 'react';

export function CoordinatePlane3DScene({ config = {}, rot }) {
  const [m, setM] = useState(Number(config.m ?? 2));
  const [n, setN] = useState(Number(config.n ?? 1));
  const [reflectAxis, setReflectAxis] = useState(config.reflect ? 'x' : 'none');

  const toX = (x) => 90 + x * 16;
  const toY = (y) => 65 - y * 10;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px] font-bold text-sky-200">
        <span>y = {m}x {n >= 0 ? `+ ${n}` : `− ${Math.abs(n)}`}</span>
        <button
          type="button"
          onClick={() => setReflectAxis((r) => (r === 'none' ? 'x' : r === 'x' ? 'y' : 'none'))}
          className="rounded-lg bg-indigo-500/40 border border-indigo-300/30 px-2 py-0.5 text-[10px] text-white font-extrabold"
        >
          Yansıma: {reflectAxis === 'none' ? 'Yok' : reflectAxis.toUpperCase()}
        </button>
      </div>
      <div className="h-28 flex items-center justify-center">
        <svg
          viewBox="0 0 180 130"
          className="w-44 h-28"
          style={{ transform: `perspective(500px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
        >
          <line x1="15" y1="65" x2="165" y2="65" stroke="#64748b" strokeWidth="1.5" />
          <line x1="90" y1="10" x2="90" y2="120" stroke="#64748b" strokeWidth="1.5" />
          <line
            x1={toX(-4)}
            y1={toY(m * -4 + n)}
            x2={toX(4)}
            y2={toY(m * 4 + n)}
            stroke="#38bdf8"
            strokeWidth="2.5"
          />
          <circle cx={toX(2)} cy={toY(3)} r="4" fill="#fde047" />
          {reflectAxis === 'x' && <circle cx={toX(2)} cy={toY(-3)} r="4" fill="#fb7185" />}
          {reflectAxis === 'y' && <circle cx={toX(-2)} cy={toY(3)} r="4" fill="#6ee7b7" />}
        </svg>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input type="range" min="-3" max="3" value={m} onChange={(e) => setM(Number(e.target.value))} className="accent-sky-400 h-6" aria-label="Eğim m" />
        <input type="range" min="-4" max="4" value={n} onChange={(e) => setN(Number(e.target.value))} className="accent-emerald-400 h-6" aria-label="Sabit n" />
      </div>
    </div>
  );
}

export function FractionBar3DScene({ config = {}, rot }) {
  const [den, setDen] = useState(Math.min(12, Math.max(2, Number(config.den || 4))));
  const [num, setNum] = useState(Math.min(den, Math.max(1, Number(config.num || 3))));
  const ratio = num / den;

  return (
    <div className="space-y-2">
      <div className="text-[11px] font-bold text-sky-200 flex justify-between">
        <span>{num}/{den}</span>
        <span>Ondalık: {ratio.toFixed(2).replace('.', ',')} • %{Math.round(ratio * 100)}</span>
      </div>
      <div className="h-24 flex items-center justify-center">
        <svg
          viewBox="0 0 220 70"
          className="w-52 h-20"
          style={{ transform: `perspective(500px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
        >
          {Array.from({ length: den }, (_, i) => {
            const w = 180 / den;
            const filled = i < num;
            return (
              <rect
                key={i}
                x={20 + i * w}
                y="18"
                width={Math.max(4, w - 2)}
                height="34"
                rx="4"
                fill={filled ? '#38bdf8' : '#1e293b'}
                fillOpacity={filled ? '0.8' : '0.7'}
                stroke="#7dd3fc"
                strokeWidth="1.2"
              />
            );
          })}
        </svg>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input
          type="range"
          min="1"
          max={den}
          value={num}
          onChange={(e) => setNum(Number(e.target.value))}
          className="accent-sky-400 h-6"
          aria-label="Pay"
        />
        <input
          type="range"
          min="2"
          max="12"
          value={den}
          onChange={(e) => {
            const nextDen = Number(e.target.value);
            setDen(nextDen);
            if (num > nextDen) setNum(nextDen);
          }}
          className="accent-emerald-400 h-6"
          aria-label="Payda"
        />
      </div>
    </div>
  );
}

export function NumberLine3DScene({ config = {}, rot }) {
  const min = Number(config.min ?? -10);
  const max = Number(config.max ?? 10);
  const [val, setVal] = useState(Number(config.val ?? 0));
  const [inclusive, setInclusive] = useState(true);
  const pct = Math.min(100, Math.max(0, ((val - min) / Math.max(1, max - min)) * 100));
  const cx = 20 + (180 * pct) / 100;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[11px] font-bold text-sky-200">
        <span>Değer: {val}</span>
        <button
          type="button"
          onClick={() => setInclusive((v) => !v)}
          className="rounded-lg bg-indigo-500/40 border border-indigo-300/30 px-2 py-0.5 text-[10px] font-extrabold text-white"
        >
          {inclusive ? '≤ Dolu Daire' : '< Boş Daire'}
        </button>
      </div>
      <div className="h-24 flex items-center justify-center">
        <svg
          viewBox="0 0 220 75"
          className="w-52 h-20"
          style={{ transform: `perspective(500px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
        >
          <line x1="20" y1="40" x2="200" y2="40" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
          <line x1={cx} y1="40" x2="200" y2="40" stroke="#10b981" strokeWidth="4" strokeOpacity="0.6" />
          <circle
            cx={cx}
            cy="40"
            r="7"
            fill={inclusive ? '#fde047' : '#0f172a'}
            stroke="#fde047"
            strokeWidth="2.5"
          />
          <text x="20" y="62" fontSize="10" fill="#cbd5e1">{min}</text>
          <text x="195" y="62" textAnchor="end" fontSize="10" fill="#cbd5e1">{max}</text>
        </svg>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={max - min <= 10 ? 0.5 : 1}
        value={val}
        onChange={(e) => setVal(Number(e.target.value))}
        className="w-full h-6 accent-amber-400"
        aria-label="Değer"
      />
    </div>
  );
}

export function AlgebraTiles3DScene({ config = {}, rot }) {
  const [mode, setMode] = useState(config.mode || 'sum_sq');
  return (
    <div className="space-y-2">
      <div className="flex justify-center gap-1">
        {[
          { id: 'sum_sq', label: '(a+b)²' },
          { id: 'diff_sq_full', label: '(a-b)²' },
          { id: 'two_sq', label: 'a²-b²' },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`rounded-lg px-2 py-0.5 text-[10px] font-extrabold border ${
              mode === m.id
                ? 'bg-emerald-400 border-emerald-400 text-slate-950'
                : 'bg-white/10 border-white/20 text-white'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="h-28 flex items-center justify-center">
        <svg
          viewBox="0 0 140 120"
          className="w-32 h-28"
          style={{ transform: `perspective(500px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
        >
          <g transform="translate(20,10)">
            <rect x="0" y="0" width="66" height="66" fill="#6366f1" fillOpacity="0.65" stroke="#a5b4fc" />
            <text x="33" y="37" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">a²</text>
            <rect x="66" y="0" width="34" height="66" fill={mode === 'diff_sq_full' ? '#fb7185' : '#10b981'} fillOpacity="0.55" stroke="#a7f3d0" />
            <text x="83" y="37" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">ab</text>
            <rect x="0" y="66" width="66" height="34" fill={mode === 'diff_sq_full' ? '#fb7185' : '#10b981'} fillOpacity="0.55" stroke="#a7f3d0" />
            <text x="33" y="87" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">ab</text>
            <rect x="66" y="66" width="34" height="34" fill="#f59e0b" fillOpacity="0.65" stroke="#fde68a" />
            <text x="83" y="87" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">b²</text>
          </g>
        </svg>
      </div>
    </div>
  );
}

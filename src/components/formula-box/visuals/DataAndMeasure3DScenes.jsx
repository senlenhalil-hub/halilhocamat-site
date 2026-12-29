import React, { useState } from 'react';

export function ProbabilityDice3DScene({ rot }) {
  const [roll, setRoll] = useState(4);
  const [spinDeg, setSpinDeg] = useState(0);

  const handleRoll = () => {
    setRoll(1 + Math.floor(Math.random() * 6));
    setSpinDeg((d) => d + 120 + Math.floor(Math.random() * 180));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[11px] font-bold text-sky-200">
        <span>Zar: {roll} (P = 1/6) • Çark: 360°</span>
        <button
          type="button"
          onClick={handleRoll}
          className="rounded-lg bg-emerald-400 text-slate-950 px-2.5 py-0.5 text-[10px] font-extrabold"
        >
          Zarı At / Çevir
        </button>
      </div>
      <div className="h-28 flex items-center justify-center gap-6">
        <div
          className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-700 border-2 border-sky-300 flex items-center justify-center text-2xl font-black text-white shadow-lg transition-transform duration-300"
          style={{ transform: `perspective(400px) rotateX(${rot.x}deg) rotateY(${rot.y + spinDeg}deg)` }}
        >
          {roll}
        </div>
        <svg viewBox="0 0 100 100" className="w-20 h-20 transition-transform duration-500" style={{ transform: `rotate(${spinDeg}deg)` }}>
          <circle cx="50" cy="50" r="42" fill="#3b82f6" stroke="#bae6fd" strokeWidth="2" />
          <path d="M50,50 L50,8 A42,42 0 0,1 92,50 Z" fill="#10b981" />
          <path d="M50,50 L92,50 A42,42 0 0,1 50,92 Z" fill="#f59e0b" />
        </svg>
      </div>
    </div>
  );
}

export function UnitStairs3DScene({ config = {}, rot }) {
  const [mode, setMode] = useState(config.mode || 'length');
  const factor = mode === 'volume' ? '×1000' : mode === 'area' ? '×100' : '×10';
  const units =
    mode === 'volume'
      ? ['km³', 'm³', 'dm³', 'cm³', 'mm³']
      : mode === 'area'
        ? ['km²', 'm²', 'dm²', 'cm²', 'mm²']
        : ['km', 'm', 'dm', 'cm', 'mm'];

  return (
    <div className="space-y-2">
      <div className="flex justify-center gap-1">
        {[
          { id: 'length', label: 'Uzunluk (×10)' },
          { id: 'area', label: 'Alan (×100)' },
          { id: 'volume', label: 'Hacim (×1000)' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setMode(t.id)}
            className={`rounded-lg px-2 py-0.5 text-[10px] font-extrabold border ${
              mode === t.id
                ? 'bg-emerald-400 border-emerald-400 text-slate-950'
                : 'bg-white/10 border-white/20 text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="h-28 flex items-center justify-center">
        <svg
          viewBox="0 0 210 110"
          className="w-52 h-28"
          style={{ transform: `perspective(500px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
        >
          {units.map((u, idx) => {
            const x = 14 + idx * 36;
            const y = 14 + idx * 17;
            return (
              <g key={u}>
                <rect x={x} y={y} width="38" height="16" rx="4" fill="#4f46e5" fillOpacity="0.75" stroke="#a5b4fc" />
                <text x={x + 19} y={y + 11} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fff">
                  {u}
                </text>
              </g>
            );
          })}
          <text x="155" y="25" fontSize="10" fontWeight="900" fill="#fde047">
            İnerken {factor}
          </text>
        </svg>
      </div>
    </div>
  );
}

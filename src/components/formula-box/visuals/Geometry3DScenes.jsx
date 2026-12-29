import React, { useState } from 'react';

export function Cube3DScene({ config = {}, rot }) {
  const [a, setA] = useState(Number(config.a || 4));
  const [netOpen, setNetOpen] = useState(false);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[11px] font-bold text-sky-200">
        <span>Alan: {6 * a * a} br² • Hacim: {a ** 3} br³</span>
        <button
          type="button"
          onClick={() => setNetOpen((v) => !v)}
          className="rounded-lg bg-indigo-500/40 hover:bg-indigo-500/60 border border-indigo-300/30 px-2 py-0.5 text-[10px] font-extrabold text-white"
        >
          {netOpen ? 'Kapat' : 'Açınım'}
        </button>
      </div>
      <div className="h-36 flex items-center justify-center overflow-hidden">
        {!netOpen ? (
          <svg
            viewBox="0 0 180 140"
            className="w-44 h-32 transition-transform duration-150"
            style={{ transform: `perspective(500px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
          >
            <polygon points="55,35 115,35 135,55 75,55" fill="#6366f1" fillOpacity="0.55" stroke="#a5b4fc" strokeWidth="1.8" />
            <polygon points="75,55 135,55 135,115 75,115" fill="#3b82f6" fillOpacity="0.6" stroke="#93c5fd" strokeWidth="1.8" />
            <polygon points="55,35 75,55 75,115 55,95" fill="#1e3a8a" fillOpacity="0.75" stroke="#93c5fd" strokeWidth="1.8" />
            <text x="105" y="90" textAnchor="middle" fontSize="13" fontWeight="900" fill="#ffffff">
              a={a}
            </text>
          </svg>
        ) : (
          <svg viewBox="0 0 220 130" className="w-52 h-32">
            {[
              [80, 10],
              [40, 45],
              [80, 45],
              [120, 45],
              [160, 45],
              [80, 80],
            ].map(([x, y], idx) => (
              <rect
                key={idx}
                x={x}
                y={y}
                width="34"
                height="34"
                rx="3"
                fill="#4f46e5"
                fillOpacity="0.55"
                stroke="#a5b4fc"
                strokeWidth="1.5"
              />
            ))}
            <text x="97" y="66" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">
              6 eş yüz
            </text>
          </svg>
        )}
      </div>
      <input
        type="range"
        min="2"
        max="8"
        value={a}
        onChange={(e) => setA(Number(e.target.value))}
        className="w-full h-7 accent-sky-400"
        aria-label="Kenar a"
      />
    </div>
  );
}

export function RectPrism3DScene({ config = {}, rot }) {
  const [a, setA] = useState(Number(config.a || 5));
  const [b, setB] = useState(Number(config.b || 4));
  const [c, setC] = useState(Number(config.c || 3));

  return (
    <div className="space-y-2">
      <div className="text-[11px] font-bold text-sky-200 flex justify-between">
        <span>Taban: {a * b} br²</span>
        <span>Hacim: {a * b * c} br³</span>
      </div>
      <div className="h-32 flex items-center justify-center">
        <svg
          viewBox="0 0 200 135"
          className="w-48 h-32 transition-transform duration-150"
          style={{ transform: `perspective(500px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
        >
          <polygon points="45,35 135,35 155,55 65,55" fill="#38bdf8" fillOpacity="0.45" stroke="#7dd3fc" strokeWidth="1.6" />
          <polygon points="65,55 155,55 155,105 65,105" fill="#2563eb" fillOpacity="0.6" stroke="#93c5fd" strokeWidth="1.6" />
          <polygon points="45,35 65,55 65,105 45,85" fill="#1e3a8a" fillOpacity="0.8" stroke="#93c5fd" strokeWidth="1.6" />
          <text x="110" y="120" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fde047">
            a={a}
          </text>
          <text x="166" y="83" fontSize="11" fontWeight="800" fill="#6ee7b7">
            c={c}
          </text>
          <text x="48" y="45" fontSize="10" fontWeight="800" fill="#f9a8d4">
            b={b}
          </text>
        </svg>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        <input type="range" min="2" max="9" value={a} onChange={(e) => setA(Number(e.target.value))} className="accent-amber-400 h-6" aria-label="a" />
        <input type="range" min="2" max="9" value={b} onChange={(e) => setB(Number(e.target.value))} className="accent-pink-400 h-6" aria-label="b" />
        <input type="range" min="2" max="8" value={c} onChange={(e) => setC(Number(e.target.value))} className="accent-emerald-400 h-6" aria-label="c" />
      </div>
    </div>
  );
}

export function TriangularPrism3DScene({ rot }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center text-[11px] font-bold text-sky-200">
        <span>V = A_taban · h</span>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg bg-indigo-500/40 border border-indigo-300/30 px-2 py-0.5 text-[10px] font-extrabold text-white"
        >
          {open ? 'Kapalı' : 'Açınım'}
        </button>
      </div>
      <div className="h-36 flex items-center justify-center">
        {!open ? (
          <svg
            viewBox="0 0 200 140"
            className="w-48 h-32"
            style={{ transform: `perspective(500px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
          >
            <polygon points="50,105 110,105 80,55" fill="#3b82f6" fillOpacity="0.65" stroke="#bfdbfe" strokeWidth="1.8" />
            <polygon points="110,105 160,80 130,30 80,55" fill="#6366f1" fillOpacity="0.5" stroke="#bfdbfe" strokeWidth="1.8" />
            <polygon points="80,55 130,30 100,30 50,105" fill="none" stroke="#93c5fd" strokeDasharray="4 3" strokeWidth="1.2" />
          </svg>
        ) : (
          <svg viewBox="0 0 220 130" className="w-52 h-32">
            <rect x="40" y="38" width="44" height="54" fill="#4f46e5" fillOpacity="0.5" stroke="#a5b4fc" />
            <rect x="84" y="38" width="44" height="54" fill="#3b82f6" fillOpacity="0.6" stroke="#a5b4fc" />
            <rect x="128" y="38" width="44" height="54" fill="#4f46e5" fillOpacity="0.5" stroke="#a5b4fc" />
            <polygon points="84,38 128,38 106,8" fill="#10b981" fillOpacity="0.55" stroke="#6ee7b7" />
            <polygon points="84,92 128,92 106,122" fill="#10b981" fillOpacity="0.55" stroke="#6ee7b7" />
          </svg>
        )}
      </div>
    </div>
  );
}

export function Cylinder3DScene({ config = {}, rot }) {
  const [r, setR] = useState(Number(config.r || 3));
  const [h, setH] = useState(Number(config.h || 5));
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[11px] font-bold text-sky-200">
        <span>V ≈ {3 * r * r * h} • Yanal ≈ {2 * 3 * r * h} (π=3)</span>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg bg-indigo-500/40 border border-indigo-300/30 px-2 py-0.5 text-[10px] font-extrabold text-white"
        >
          {open ? 'Silindir' : 'Canlı Açınım'}
        </button>
      </div>
      <div className="h-32 flex items-center justify-center">
        {!open ? (
          <svg
            viewBox="0 0 180 135"
            className="w-44 h-32"
            style={{ transform: `perspective(500px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
          >
            <path d="M50,35 L50,100 A40,14 0 0,0 130,100 L130,35" fill="#3b82f6" fillOpacity="0.55" stroke="#93c5fd" strokeWidth="1.8" />
            <ellipse cx="90" cy="35" rx="40" ry="14" fill="#60a5fa" fillOpacity="0.7" stroke="#bfdbfe" strokeWidth="1.8" />
            <line x1="90" y1="35" x2="130" y2="35" stroke="#fde047" strokeWidth="2" />
            <text x="110" y="30" fontSize="10" fontWeight="800" fill="#fde047">r={r}</text>
            <text x="136" y="72" fontSize="10" fontWeight="800" fill="#6ee7b7">h={h}</text>
          </svg>
        ) : (
          <svg viewBox="0 0 220 130" className="w-52 h-32">
            <circle cx="110" cy="20" r="15" fill="#60a5fa" fillOpacity="0.65" stroke="#bfdbfe" />
            <rect x="45" y="40" width="130" height="50" rx="4" fill="#3b82f6" fillOpacity="0.55" stroke="#93c5fd" />
            <text x="110" y="68" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">
              2πr × h ({2 * 3 * r} × {h})
            </text>
            <circle cx="110" cy="110" r="15" fill="#60a5fa" fillOpacity="0.65" stroke="#bfdbfe" />
          </svg>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input type="range" min="1" max="6" value={r} onChange={(e) => setR(Number(e.target.value))} className="accent-amber-400 h-6" aria-label="r" />
        <input type="range" min="2" max="10" value={h} onChange={(e) => setH(Number(e.target.value))} className="accent-emerald-400 h-6" aria-label="h" />
      </div>
    </div>
  );
}

export function Cone3DScene({ config = {}, rot }) {
  const [r, setR] = useState(Number(config.r || 3));
  const [h, setH] = useState(Number(config.h || 4));
  const l = Number(Math.sqrt(r * r + h * h).toFixed(2));

  return (
    <div className="space-y-2">
      <div className="text-[11px] font-bold text-sky-200 flex justify-between">
        <span>r={r}, h={h}</span>
        <span className="text-emerald-300">Ana Doğru l = {l}</span>
      </div>
      <div className="h-32 flex items-center justify-center">
        <svg
          viewBox="0 0 180 135"
          className="w-44 h-32"
          style={{ transform: `perspective(500px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
        >
          <polygon points="90,18 45,105 135,105" fill="#6366f1" fillOpacity="0.35" stroke="#a5b4fc" strokeWidth="1.8" />
          <ellipse cx="90" cy="105" rx="45" ry="13" fill="#3b82f6" fillOpacity="0.5" stroke="#93c5fd" strokeWidth="1.6" />
          <line x1="90" y1="18" x2="90" y2="105" stroke="#6ee7b7" strokeWidth="2" strokeDasharray="4 2" />
          <line x1="90" y1="105" x2="135" y2="105" stroke="#fde047" strokeWidth="2" />
          <line x1="90" y1="18" x2="135" y2="105" stroke="#fb7185" strokeWidth="2" />
          <text x="82" y="65" fontSize="10" fontWeight="800" fill="#6ee7b7">h</text>
          <text x="112" y="101" fontSize="10" fontWeight="800" fill="#fde047">r</text>
          <text x="118" y="62" fontSize="10" fontWeight="800" fill="#fda4af">l</text>
        </svg>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input type="range" min="2" max="8" value={r} onChange={(e) => setR(Number(e.target.value))} className="accent-amber-400 h-6" aria-label="r" />
        <input type="range" min="2" max="10" value={h} onChange={(e) => setH(Number(e.target.value))} className="accent-emerald-400 h-6" aria-label="h" />
      </div>
    </div>
  );
}

export function Pyramid3DScene({ rot }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center text-[11px] font-bold text-sky-200">
        <span>h² + (a/2)² = h_y²</span>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg bg-indigo-500/40 border border-indigo-300/30 px-2 py-0.5 text-[10px] font-extrabold text-white"
        >
          {open ? 'Piramit' : 'Açınım'}
        </button>
      </div>
      <div className="h-36 flex items-center justify-center">
        {!open ? (
          <svg
            viewBox="0 0 180 135"
            className="w-44 h-32"
            style={{ transform: `perspective(500px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
          >
            <polygon points="45,105 115,105 135,85 65,85" fill="#1e3a8a" fillOpacity="0.65" stroke="#93c5fd" />
            <polygon points="90,22 45,105 115,105" fill="#3b82f6" fillOpacity="0.5" stroke="#bfdbfe" />
            <polygon points="90,22 115,105 135,85" fill="#6366f1" fillOpacity="0.6" stroke="#bfdbfe" />
            <line x1="90" y1="22" x2="90" y2="95" stroke="#6ee7b7" strokeWidth="2" strokeDasharray="3 2" />
          </svg>
        ) : (
          <svg viewBox="0 0 180 140" className="w-44 h-32">
            <rect x="70" y="50" width="40" height="40" fill="#1e3a8a" stroke="#93c5fd" />
            <polygon points="70,50 110,50 90,12" fill="#3b82f6" fillOpacity="0.65" stroke="#bfdbfe" />
            <polygon points="70,90 110,90 90,128" fill="#3b82f6" fillOpacity="0.65" stroke="#bfdbfe" />
            <polygon points="70,50 70,90 32,70" fill="#6366f1" fillOpacity="0.65" stroke="#bfdbfe" />
            <polygon points="110,50 110,90 148,70" fill="#6366f1" fillOpacity="0.65" stroke="#bfdbfe" />
          </svg>
        )}
      </div>
    </div>
  );
}

export function Pythagoras3DScene({ rot }) {
  const [triple, setTriple] = useState([3, 4, 5]);
  const [a, b, c] = triple;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1 justify-center">
        {[
          [3, 4, 5],
          [5, 12, 13],
          [8, 15, 17],
        ].map((tr) => (
          <button
            key={tr.join('-')}
            type="button"
            onClick={() => setTriple(tr)}
            className={`rounded-lg px-2 py-0.5 text-[10px] font-extrabold border ${
              a === tr[0]
                ? 'bg-emerald-400 border-emerald-400 text-slate-950'
                : 'bg-white/10 border-white/20 text-white'
            }`}
          >
            {tr.join('-')}
          </button>
        ))}
      </div>
      <div className="h-32 flex items-center justify-center">
        <svg
          viewBox="0 0 210 140"
          className="w-48 h-32"
          style={{ transform: `perspective(500px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
        >
          <g transform="translate(65,28)">
            <polygon points="0,0 0,48 64,48" fill="#38bdf8" fillOpacity="0.4" stroke="#e0f2fe" strokeWidth="2" />
            <rect x="-48" y="0" width="48" height="48" fill="#6366f1" fillOpacity="0.55" stroke="#a5b4fc" />
            <text x="-24" y="28" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">
              {a}²={a * a}
            </text>
            <rect x="0" y="48" width="64" height="54" fill="#10b981" fillOpacity="0.55" stroke="#6ee7b7" />
            <text x="32" y="79" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">
              {b}²={b * b}
            </text>
            <text x="44" y="22" fontSize="11" fontWeight="900" fill="#fde047">
              c={c} (c²={c * c})
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

export function TriangleAngles3DScene({ config = {}, rot }) {
  const [a1, setA1] = useState(Number(config.a1 || 60));
  const [a2, setA2] = useState(Number(config.a2 || 70));
  const a3 = Math.max(10, 180 - a1 - a2);

  return (
    <div className="space-y-2">
      <div className="text-[11px] font-bold text-sky-200 text-center">
        {a1}° + {a2}° + {a3}° = 180°
      </div>
      <div className="h-28 flex items-center justify-center">
        <svg
          viewBox="0 0 180 115"
          className="w-44 h-28"
          style={{ transform: `perspective(500px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
        >
          <polygon points="30,95 150,95 85,20" fill="#4f46e5" fillOpacity="0.5" stroke="#a5b4fc" strokeWidth="2" />
          <text x="42" y="88" fontSize="10" fontWeight="900" fill="#fde047">{a1}°</text>
          <text x="122" y="88" fontSize="10" fontWeight="900" fill="#6ee7b7">{a2}°</text>
          <text x="85" y="38" textAnchor="middle" fontSize="10" fontWeight="900" fill="#f9a8d4">{a3}°</text>
        </svg>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input type="range" min="20" max="100" value={a1} onChange={(e) => setA1(Number(e.target.value))} className="accent-amber-400 h-6" aria-label="Açı 1" />
        <input type="range" min="20" max={150 - a1} value={a2} onChange={(e) => setA2(Number(e.target.value))} className="accent-emerald-400 h-6" aria-label="Açı 2" />
      </div>
    </div>
  );
}

export function Polygon3DScene({ config = {}, rot }) {
  const [n, setN] = useState(Number(config.n || 6));
  const ext = Number((360 / n).toFixed(1));
  const interior = Number((180 - ext).toFixed(1));
  const pts = Array.from({ length: n }, (_, i) => {
    const ang = (i * 2 * Math.PI) / n - Math.PI / 2;
    return `${(90 + 44 * Math.cos(ang)).toFixed(1)},${(62 + 44 * Math.sin(ang)).toFixed(1)}`;
  }).join(' ');

  return (
    <div className="space-y-2">
      <div className="text-[11px] font-bold text-sky-200 flex justify-between">
        <span>n={n} kenar</span>
        <span>İç: {interior}° • Dış: {ext}°</span>
      </div>
      <div className="h-28 flex items-center justify-center">
        <svg
          viewBox="0 0 180 125"
          className="w-40 h-28"
          style={{ transform: `perspective(500px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
        >
          <polygon points={pts} fill="#6366f1" fillOpacity="0.45" stroke="#a5b4fc" strokeWidth="2" />
        </svg>
      </div>
      <input type="range" min="3" max="10" value={n} onChange={(e) => setN(Number(e.target.value))} className="w-full h-6 accent-sky-400" aria-label="Kenar sayısı" />
    </div>
  );
}

export function CircleSector3DScene({ config = {}, rot }) {
  const [angle, setAngle] = useState(Number(config.angle || 90));
  const [r, setR] = useState(Number(config.r || 4));
  const rad = (angle * Math.PI) / 180;
  const x2 = 90 + 45 * Math.cos(rad - Math.PI / 2);
  const y2 = 65 + 45 * Math.sin(rad - Math.PI / 2);
  const largeArc = angle > 180 ? 1 : 0;

  return (
    <div className="space-y-2">
      <div className="text-[11px] font-bold text-sky-200 flex justify-between">
        <span>α={angle}° • r={r}</span>
        <span>Alan ≈ {Number(((3 * r * r * angle) / 360).toFixed(1))}</span>
      </div>
      <div className="h-28 flex items-center justify-center">
        <svg
          viewBox="0 0 180 130"
          className="w-40 h-28"
          style={{ transform: `perspective(500px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
        >
          <circle cx="90" cy="65" r="45" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
          {angle >= 360 ? (
            <circle cx="90" cy="65" r="45" fill="#38bdf8" fillOpacity="0.55" stroke="#bae6fd" strokeWidth="2" />
          ) : (
            <path
              d={`M 90 65 L 90 20 A 45 45 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`}
              fill="#38bdf8"
              fillOpacity="0.65"
              stroke="#bae6fd"
              strokeWidth="2"
            />
          )}
        </svg>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input type="range" min="30" max="360" step="15" value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="accent-sky-400 h-6" aria-label="Açı" />
        <input type="range" min="2" max="8" value={r} onChange={(e) => setR(Number(e.target.value))} className="accent-emerald-400 h-6" aria-label="Yarıçap" />
      </div>
    </div>
  );
}

export function ParallelLines3DScene({ config = {}, rot }) {
  const [rule, setRule] = useState(config.rule || 'Z');
  return (
    <div className="space-y-2">
      <div className="flex justify-center gap-1.5">
        {['Z', 'U', 'M'].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setRule(m)}
            className={`rounded-lg px-2.5 py-0.5 text-[10.5px] font-extrabold border ${
              rule === m
                ? 'bg-emerald-400 border-emerald-400 text-slate-950'
                : 'bg-white/10 border-white/20 text-white'
            }`}
          >
            {m} Kuralı
          </button>
        ))}
      </div>
      <div className="h-28 flex items-center justify-center">
        <svg
          viewBox="0 0 200 110"
          className="w-48 h-28"
          style={{ transform: `perspective(500px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
        >
          <line x1="20" y1="28" x2="180" y2="28" stroke="#93c5fd" strokeWidth="2.5" />
          <line x1="20" y1="84" x2="180" y2="84" stroke="#93c5fd" strokeWidth="2.5" />
          {rule === 'Z' && (
            <polyline points="45,28 125,28 75,84 155,84" fill="none" stroke="#fde047" strokeWidth="3.5" />
          )}
          {rule === 'U' && (
            <polyline points="145,28 85,28 85,84 145,84" fill="none" stroke="#6ee7b7" strokeWidth="3.5" />
          )}
          {rule === 'M' && (
            <polyline points="45,28 110,28 70,56 125,84 45,84" fill="none" stroke="#f9a8d4" strokeWidth="3.5" />
          )}
        </svg>
      </div>
    </div>
  );
}

export function Similarity3DScene({ config = {}, rot }) {
  const [k, setK] = useState(Number(config.k || 2));
  return (
    <div className="space-y-2">
      <div className="text-[11px] font-bold text-sky-200 flex justify-between">
        <span>k = {k}</span>
        <span>Çevre ×{k} • Alan ×{k * k} • Hacim ×{k ** 3}</span>
      </div>
      <div className="h-28 flex items-center justify-center">
        <svg
          viewBox="0 0 210 115"
          className="w-48 h-28"
          style={{ transform: `perspective(500px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
        >
          <rect x="28" y="62" width="24" height="24" fill="#3b82f6" fillOpacity="0.6" stroke="#93c5fd" strokeWidth="1.8" />
          <rect
            x="92"
            y={86 - 20 * k}
            width={20 * k}
            height={20 * k}
            fill="#10b981"
            fillOpacity="0.55"
            stroke="#6ee7b7"
            strokeWidth="1.8"
          />
        </svg>
      </div>
      <input type="range" min="1" max="4" step="0.5" value={k} onChange={(e) => setK(Number(e.target.value))} className="w-full h-6 accent-emerald-400" aria-label="Benzerlik oranı k" />
    </div>
  );
}

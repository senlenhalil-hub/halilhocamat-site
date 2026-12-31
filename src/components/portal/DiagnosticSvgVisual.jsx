import React from 'react';

/**
 * Seviye testi soruları için yüksek kontrastlı, mobil uyumlu SVG şekil ve grafik bileşeni.
 * Desteklenen türler:
 *  - number_line: { min, max, points: [{ val, label, color }] }
 *  - parallel_angles: { rule: 'Z'|'U'|'M'|'transversal', aLabel, bLabel, cLabel }
 *  - polygon: { type: 'triangle'|'rect'|'square'|'parallelogram'|'rhombus'|'trapezoid'|'pentagon'|'hexagon', labels: {} }
 *  - circle: { rLabel, angle, showSector, showArc, showChord }
 *  - bar_chart: { title, bars: [{ label, value, color }] }
 *  - line_chart: { title, points: [{ label, value }] }
 *  - pie_chart: { slices: [{ label, angle, color }] }
 *  - coord_plane: { points: [{ x, y, label }], line: { m, n } }
 *  - fraction_bar: { total, shaded, label }
 *  - clock: { hour, minute }
 *  - unit_cubes: { stacks: [[2,1],[1,0]] }
 *  - unit_circle: { angleDeg, label }
 */
export default function DiagnosticSvgVisual({ visual }) {
  if (!visual || !visual.type) return null;

  const boxClass =
    'w-full max-w-[340px] mx-auto my-2 rounded-2xl bg-slate-950/95 border border-indigo-400/25 p-2.5 text-white';

  if (visual.type === 'number_line') {
    const min = visual.min ?? -5;
    const max = visual.max ?? 5;
    const span = Math.max(1, max - min);
    const mapX = (v) => 24 + ((v - min) / span) * 252;
    const ticks = [];
    const step = span <= 12 ? 1 : Math.ceil(span / 10);
    for (let v = min; v <= max; v += step) ticks.push(v);

    return (
      <div className={boxClass}>
        <svg viewBox="0 0 300 74" className="w-full h-18">
          <line x1="16" y1="42" x2="284" y2="42" stroke="#94a3b8" strokeWidth="2" />
          <polygon points="12,42 20,38 20,46" fill="#94a3b8" />
          <polygon points="288,42 280,38 280,46" fill="#94a3b8" />
          {ticks.map((t) => (
            <g key={t}>
              <line x1={mapX(t)} y1="37" x2={mapX(t)} y2="47" stroke={t === 0 ? '#fbbf24' : '#64748b'} strokeWidth={t === 0 ? 2.2 : 1.4} />
              <text x={mapX(t)} y="62" textAnchor="middle" fill={t === 0 ? '#fde68a' : '#cbd5e1'} fontSize="9.5" fontWeight="800">{t}</text>
            </g>
          ))}
          {(visual.points || []).map((pt, i) => (
            <g key={i}>
              <circle cx={mapX(pt.val)} cy="42" r="5.5" fill={pt.color || '#38bdf8'} stroke="#fff" strokeWidth="1.5" />
              <text x={mapX(pt.val)} y="24" textAnchor="middle" fill={pt.color || '#7dd3fc'} fontSize="11" fontWeight="900">{pt.label}</text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (visual.type === 'parallel_angles') {
    const rule = visual.rule || 'Z';
    return (
      <div className={boxClass}>
        <svg viewBox="0 0 300 130" className="w-full h-32">
          <line x1="22" y1="32" x2="278" y2="32" stroke="#38bdf8" strokeWidth="2.4" />
          <line x1="22" y1="98" x2="278" y2="98" stroke="#38bdf8" strokeWidth="2.4" />
          <text x="266" y="25" fill="#7dd3fc" fontSize="10" fontWeight="900">d₁</text>
          <text x="266" y="91" fill="#7dd3fc" fontSize="10" fontWeight="900">d₂</text>
          {rule === 'M' ? (
            <>
              <polyline points="75,32 175,65 85,98" fill="none" stroke="#fbbf24" strokeWidth="2.8" />
              <text x="112" y="47" fill="#fde68a" fontSize="11" fontWeight="900">{visual.aLabel || 'a'}</text>
              <text x="116" y="90" fill="#6ee7b7" fontSize="11" fontWeight="900">{visual.bLabel || 'b'}</text>
              <text x="184" y="69" fill="#f9a8d4" fontSize="11.5" fontWeight="900">{visual.cLabel || 'x'}</text>
            </>
          ) : (
            <>
              <line x1="85" y1="14" x2="215" y2="116" stroke="#fbbf24" strokeWidth="2.6" />
              <text x="122" y="48" fill="#fde68a" fontSize="11" fontWeight="900">{visual.aLabel || 'a'}</text>
              <text x={rule === 'U' ? 198 : 154} y="90" fill="#6ee7b7" fontSize="11" fontWeight="900">{visual.bLabel || 'b'}</text>
            </>
          )}
        </svg>
      </div>
    );
  }

  if (visual.type === 'polygon') {
    const shape = visual.shape || 'triangle';
    const L = visual.labels || {};
    return (
      <div className={boxClass}>
        <svg viewBox="0 0 280 140" className="w-full h-32">
          {shape === 'triangle' && (
            <>
              <polygon points="45,116 235,116 125,24" fill="rgba(56,189,248,0.28)" stroke="#7dd3fc" strokeWidth="2.2" />
              {L.h && <line x1="125" y1="24" x2="125" y2="116" stroke="#fbbf24" strokeDasharray="4 3" strokeWidth="1.8" />}
              {L.h && <text x="132" y="75" fill="#fde68a" fontSize="11" fontWeight="900">{L.h}</text>}
              {L.base && <text x="140" y="132" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="900">{L.base}</text>}
              {L.a && <text x="72" y="64" fill="#e0f2fe" fontSize="11" fontWeight="900">{L.a}</text>}
              {L.b && <text x="190" y="64" fill="#e0f2fe" fontSize="11" fontWeight="900">{L.b}</text>}
              {L.top && <text x="125" y="18" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="900">{L.top}</text>}
            </>
          )}
          {(shape === 'rect' || shape === 'square') && (
            <>
              <rect x={shape === 'square' ? 95 : 55} y="24" width={shape === 'square' ? 90 : 170} height="90" fill="rgba(56,189,248,0.28)" stroke="#7dd3fc" strokeWidth="2.2" />
              {L.a && <text x="140" y="130" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="900">{L.a}</text>}
              {L.b && <text x={shape === 'square' ? 196 : 234} y="73" fill="#6ee7b7" fontSize="11" fontWeight="900">{L.b}</text>}
            </>
          )}
          {shape === 'rhombus' && (
            <>
              <polygon points="140,18 228,70 140,122 52,70" fill="rgba(168,85,247,0.28)" stroke="#e9d5ff" strokeWidth="2.2" />
              <line x1="52" y1="70" x2="228" y2="70" stroke="#38bdf8" strokeDasharray="4 3" strokeWidth="1.8" />
              <line x1="140" y1="18" x2="140" y2="122" stroke="#34d399" strokeDasharray="4 3" strokeWidth="1.8" />
              <rect x="140" y="61" width="9" height="9" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
              {L.e && <text x="184" y="84" fill="#7dd3fc" fontSize="10.5" fontWeight="900">{L.e}</text>}
              {L.f && <text x="148" y="44" fill="#6ee7b7" fontSize="10.5" fontWeight="900">{L.f}</text>}
            </>
          )}
          {shape === 'trapezoid' && (
            <>
              <polygon points="48,116 232,116 196,28 84,28" fill="rgba(16,185,129,0.28)" stroke="#6ee7b7" strokeWidth="2.2" />
              <line x1="84" y1="28" x2="84" y2="116" stroke="#fbbf24" strokeDasharray="4 3" strokeWidth="1.8" />
              <rect x="84" y="106" width="10" height="10" fill="none" stroke="#fbbf24" strokeWidth="1.4" />
              {L.top && <text x="140" y="21" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="900">{L.top}</text>}
              {L.bottom && <text x="140" y="132" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="900">{L.bottom}</text>}
              {L.h && <text x="92" y="76" fill="#fde68a" fontSize="11" fontWeight="900">{L.h}</text>}
            </>
          )}
          {shape === 'parallelogram' && (
            <>
              <polygon points="46,116 206,116 236,28 76,28" fill="rgba(56,189,248,0.28)" stroke="#7dd3fc" strokeWidth="2.2" />
              <line x1="76" y1="28" x2="76" y2="116" stroke="#fbbf24" strokeDasharray="4 3" strokeWidth="1.8" />
              <rect x="76" y="106" width="10" height="10" fill="none" stroke="#fbbf24" strokeWidth="1.4" />
              {L.base && <text x="126" y="132" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="900">{L.base}</text>}
              {L.h && <text x="84" y="76" fill="#fde68a" fontSize="11" fontWeight="900">{L.h}</text>}
            </>
          )}
        </svg>
      </div>
    );
  }

  if (visual.type === 'circle') {
    const ang = visual.angle || 90;
    const rad = (ang * Math.PI) / 180;
    const cx = 130;
    const cy = 68;
    const r = 48;
    const ex = cx + r * Math.cos(-rad);
    const ey = cy + r * Math.sin(-rad);
    return (
      <div className={boxClass}>
        <svg viewBox="0 0 260 136" className="w-full h-32">
          <circle cx={cx} cy={cy} r={r} fill="rgba(148,163,184,0.1)" stroke="#64748b" strokeWidth="1.8" />
          {visual.showSector && (
            <path d={`M ${cx} ${cy} L ${cx + r} ${cy} A ${r} ${r} 0 ${ang > 180 ? 1 : 0} 0 ${ex} ${ey} Z`} fill="rgba(56,189,248,0.38)" stroke="#7dd3fc" strokeWidth="2" />
          )}
          {visual.showArc && (
            <path d={`M ${cx + r} ${cy} A ${r} ${r} 0 ${ang > 180 ? 1 : 0} 0 ${ex} ${ey}`} fill="none" stroke="#fbbf24" strokeWidth="4" />
          )}
          <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#34d399" strokeWidth="2" />
          <line x1={cx} y1={cy} x2={ex} y2={ey} stroke="#34d399" strokeWidth="2" />
          <text x={cx + r / 2} y={cy + 14} textAnchor="middle" fill="#6ee7b7" fontSize="10.5" fontWeight="900">{visual.rLabel || 'r'}</text>
          <text x="16" y="22" fill="#fde68a" fontSize="11" fontWeight="900">α = {ang}°</text>
        </svg>
      </div>
    );
  }

  if (visual.type === 'bar_chart') {
    const bars = visual.bars || [];
    const maxV = Math.max(10, ...bars.map((b) => b.value));
    return (
      <div className={boxClass}>
        {visual.title && <div className="text-[10.5px] font-black text-sky-300 text-center mb-1">{visual.title}</div>}
        <svg viewBox="0 0 280 120" className="w-full h-28">
          <line x1="26" y1="96" x2="264" y2="96" stroke="#64748b" strokeWidth="1.6" />
          {bars.map((b, i) => {
            const w = Math.min(34, 180 / Math.max(1, bars.length));
            const gap = (220 - w * bars.length) / (bars.length + 1);
            const x = 32 + gap + i * (w + gap);
            const h = (b.value / maxV) * 68;
            return (
              <g key={i}>
                <rect x={x} y={96 - h} width={w} height={h} rx="4" fill={b.color || '#38bdf8'} fillOpacity="0.82" />
                <text x={x + w / 2} y={92 - h} textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="900">{b.value}</text>
                <text x={x + w / 2} y="110" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontWeight="800">{b.label}</text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (visual.type === 'line_chart') {
    const pts = visual.points || [];
    const maxV = Math.max(10, ...pts.map((p) => p.value));
    const coords = pts.map((p, i) => ({
      x: 34 + (i * 224) / Math.max(1, pts.length - 1),
      y: 94 - (p.value / maxV) * 68,
      ...p,
    }));
    return (
      <div className={boxClass}>
        {visual.title && <div className="text-[10.5px] font-black text-sky-300 text-center mb-1">{visual.title}</div>}
        <svg viewBox="0 0 280 120" className="w-full h-28">
          <line x1="24" y1="96" x2="266" y2="96" stroke="#64748b" strokeWidth="1.5" />
          <polyline points={coords.map((c) => `${c.x},${c.y}`).join(' ')} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
          {coords.map((c, i) => (
            <g key={i}>
              <circle cx={c.x} cy={c.y} r="4.5" fill="#fbbf24" stroke="#fff" strokeWidth="1.4" />
              <text x={c.x} y={c.y - 8} textAnchor="middle" fill="#fde68a" fontSize="9.5" fontWeight="900">{c.value}</text>
              <text x={c.x} y="110" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="800">{c.label}</text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (visual.type === 'pie_chart') {
    const slices = visual.slices || [];
    const colors = ['#38bdf8', '#34d399', '#fbbf24', '#f472b6'];
    let acc = 0;
    return (
      <div className={boxClass}>
        <div className="flex items-center justify-center gap-3">
          <svg viewBox="0 0 110 110" className="w-24 h-24 shrink-0">
            {slices.map((s, i) => {
              const a1 = (acc * Math.PI) / 180;
              const a2 = ((acc + s.angle) * Math.PI) / 180;
              acc += s.angle;
              const x1 = 55 + 46 * Math.cos(a1);
              const y1 = 55 + 46 * Math.sin(a1);
              const x2 = 55 + 46 * Math.cos(a2);
              const y2 = 55 + 46 * Math.sin(a2);
              return (
                <path key={i} d={`M 55 55 L ${x1} ${y1} A 46 46 0 ${s.angle > 180 ? 1 : 0} 1 ${x2} ${y2} Z`} fill={s.color || colors[i % colors.length]} stroke="#0f172a" strokeWidth="1.4" />
              );
            })}
          </svg>
          <div className="space-y-1 text-[10.5px] font-bold">
            {slices.map((s, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color || colors[i % colors.length] }} />
                <span>{s.label}: {s.angle}°</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (visual.type === 'fraction_bar') {
    const total = Math.max(2, visual.total || 4);
    const shaded = Math.max(0, Math.min(total, visual.shaded || 1));
    return (
      <div className={boxClass}>
        <div className="flex gap-1 h-9">
          {Array.from({ length: total }, (_, i) => (
            <div key={i} className={`flex-1 rounded-md border ${i < shaded ? 'bg-sky-400/80 border-sky-200' : 'bg-slate-800 border-slate-600'}`} />
          ))}
        </div>
        {visual.label && <div className="text-[10.5px] font-bold text-slate-300 text-center mt-1.5">{visual.label}</div>}
      </div>
    );
  }

  if (visual.type === 'clock') {
    const h = visual.hour || 3;
    const m = visual.minute || 0;
    const mAng = (m * 6 - 90) * (Math.PI / 180);
    const hAng = (((h % 12) * 30 + m * 0.5) - 90) * (Math.PI / 180);
    return (
      <div className={boxClass}>
        <svg viewBox="0 0 120 120" className="w-28 h-28 mx-auto">
          <circle cx="60" cy="60" r="50" fill="#0f172a" stroke="#7dd3fc" strokeWidth="2.5" />
          {[12, 3, 6, 9].map((n, idx) => {
            const pos = [[60, 22], [98, 64], [60, 104], [22, 64]][idx];
            return <text key={n} x={pos[0]} y={pos[1]} textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="900">{n}</text>;
          })}
          <line x1="60" y1="60" x2={60 + 26 * Math.cos(hAng)} y2={60 + 26 * Math.sin(hAng)} stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="60" y1="60" x2={60 + 38 * Math.cos(mAng)} y2={60 + 38 * Math.sin(mAng)} stroke="#34d399" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="60" cy="60" r="3" fill="#fff" />
        </svg>
      </div>
    );
  }

  if (visual.type === 'coord_plane') {
    const cx = 130;
    const cy = 70;
    const step = 14;
    return (
      <div className={boxClass}>
        <svg viewBox="0 0 260 140" className="w-full h-32">
          <line x1="16" y1={cy} x2="244" y2={cy} stroke="#94a3b8" strokeWidth="1.5" />
          <line x1={cx} y1="12" x2={cx} y2="128" stroke="#94a3b8" strokeWidth="1.5" />
          {(visual.points || []).map((p, i) => (
            <g key={i}>
              <circle cx={cx + p.x * step} cy={cy - p.y * step} r="4.5" fill="#34d399" stroke="#fff" strokeWidth="1.3" />
              <text x={cx + p.x * step + 7} y={cy - p.y * step - 5} fill="#6ee7b7" fontSize="10" fontWeight="900">{p.label}</text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  return null;
}

import React, { useRef } from 'react';

/**
 * 17 adet 2B GeoGebra/Polypad kalitesinde doğrudan sürüklenebilir matematik laboratuvarı.
 * Her modül kendi gerçek geometrik modelini çizer (fallback yok).
 */

function getSvgCoords(svgEl, clientX, clientY) {
  const rect = svgEl.getBoundingClientRect();
  const vb = svgEl.viewBox.baseVal;
  const x = ((clientX - rect.left) / rect.width) * vb.width + vb.x;
  const y = ((clientY - rect.top) / rect.height) * vb.height + vb.y;
  return { x, y };
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export default function Interactive2DLab({
  visualType,
  params = {},
  onChangeParams,
  proofActive = false,
  extra = {},
  onExtraChange,
}) {
  const svgRef = useRef(null);
  const dragRef = useRef(null);

  const startDrag = (id) => (e) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = id;
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current || !svgRef.current) return;
    const pt = getSvgCoords(svgRef.current, e.clientX, e.clientY);

    if (visualType === 'protractor_angles' && dragRef.current === 'ray') {
      const dx = pt.x - 210;
      const dy = 180 - pt.y;
      let deg = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
      if (deg < 0) deg += 360;
      deg = Math.round(deg / 5) * 5;
      onChangeParams?.({ ...params, angle: clamp(deg, 0, 360) });
    } else if (visualType === 'rect_area_perimeter' && dragRef.current === 'corner') {
      const a = clamp(Math.round((pt.x - 40) / 34), 1, 9);
      const b = clamp(Math.round((pt.y - 35) / 34), 1, 6);
      onChangeParams?.({ ...params, a, b });
    } else if (visualType === 'parallelogram_triangle_area' && dragRef.current === 'apex') {
      const a = params.a || 7;
      const baseLeft = 110;
      const unit = 26;
      const skew = clamp(Math.round((pt.x - baseLeft) / unit), -3, 5);
      const h = clamp(Math.round((230 - pt.y) / unit), 2, 7);
      onChangeParams?.({ ...params, skew, h, a });
    } else if (visualType === 'reflection_bisector_2d' && dragRef.current === 'pointP') {
      const px = clamp(Math.round((pt.x - 210) / 28), -5, 5);
      const py = clamp(Math.round((150 - pt.y) / 28), -4, 4);
      onChangeParams?.({ ...params, px, py });
    } else if (visualType === 'triangle_helpers_centroid' && dragRef.current === 'topA') {
      const topX = clamp(Math.round((pt.x - 210) / 30), -4, 4);
      const topY = clamp(Math.round((235 - pt.y) / 26), 2, 7);
      onChangeParams?.({ ...params, topX, topY });
    } else if (visualType === 'linear_slope_ramp') {
      const gx = clamp(Math.round((pt.x - 210) / 30), -5, 5);
      const gy = clamp(Math.round((150 - pt.y) / 28), -4, 4);
      if (dragRef.current === 'ptA') {
        onChangeParams?.({ ...params, x1: gx, y1: gy });
      } else if (dragRef.current === 'ptB') {
        onChangeParams?.({ ...params, x2: gx, y2: gy });
      }
    }
  };

  /* ------------------------------------------------------------------------
   * 1) MAT.5.3.3-4: Dinamik Açıölçer & Kesişen Doğrular
   * ------------------------------------------------------------------------ */
  if (visualType === 'protractor_angles') {
    const a = Number(params.angle ?? 55);
    const rad = (a * Math.PI) / 180;
    const cx = 210;
    const cy = 180;
    const R = 115;
    const rx = cx + R * Math.cos(rad);
    const ry = cy - R * Math.sin(rad);
    const arcR = 46;
    const ax = cx + arcR * Math.cos(rad);
    const ay = cy - arcR * Math.sin(rad);
    const largeArc = a > 180 ? 1 : 0;
    const oppX = cx - R * Math.cos(rad);
    const oppY = cy + R * Math.sin(rad);

    return (
      <div className="rounded-2xl bg-[#091124] border border-slate-700/80 p-3">
        <div className="text-[11px] font-bold text-cyan-300 mb-1.5 flex items-center justify-between">
          <span>Mavi tutamacı sürükleyerek açıyı (0°–360°) değiştir</span>
          <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-indigo-200">{a}°</span>
        </div>
        <svg
          ref={svgRef}
          viewBox="0 0 420 300"
          className="w-full h-[300px] sm:h-[360px] select-none touch-none"
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
        >
          {/* İletki yayı */}
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="#1e293b" strokeWidth="2" strokeDasharray="4 4" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((d) => {
            const dr = (d * Math.PI) / 180;
            const x1 = cx + (R - 8) * Math.cos(dr);
            const y1 = cy - (R - 8) * Math.sin(dr);
            const x2 = cx + R * Math.cos(dr);
            const y2 = cy - R * Math.sin(dr);
            const lx = cx + (R + 16) * Math.cos(dr);
            const ly = cy - (R + 16) * Math.sin(dr) + 4;
            return (
              <g key={d}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#475569" strokeWidth="1.5" />
                <text x={lx} y={ly} textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="700">
                  {d}°
                </text>
              </g>
            );
          })}

          {/* Kesişen doğrular ispatı */}
          {proofActive && (
            <>
              <line x1={cx - R} y1={cy} x2={cx + R} y2={cy} stroke="#475569" strokeWidth="2" strokeDasharray="5 4" />
              <line x1={oppX} y1={oppY} x2={cx} y2={cy} stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="5 4" />
              <text x={cx - 58} y={cy + 26} fill="#fbbf24" fontSize="11" fontWeight="800">
                Ters Açı = {a > 180 ? a - 180 : a}°
              </text>
            </>
          )}

          {/* Sabit ışın */}
          <line x1={cx} y1={cy} x2={cx + R} y2={cy} stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />

          {/* Açı dilimi */}
          {a > 0 && a < 360 && (
            <path
              d={`M ${cx} ${cy} L ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${ax} ${ay} Z`}
              fill="rgba(99,102,241,0.32)"
              stroke="#818cf8"
              strokeWidth="2"
            />
          )}
          {a === 90 && (
            <rect x={cx} y={cy - 18} width="18" height="18" fill="none" stroke="#fbbf24" strokeWidth="2" />
          )}

          {/* Hareketli ışın + sürüklenebilir tutamaç */}
          <line x1={cx} y1={cy} x2={rx} y2={ry} stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="5" fill="#f8fafc" />
          <circle
            cx={rx}
            cy={ry}
            r="11"
            fill="#38bdf8"
            stroke="#ffffff"
            strokeWidth="2.5"
            className="cursor-grab active:cursor-grabbing"
            onPointerDown={startDrag('ray')}
          />
          <text x={cx + 60} y={cy - 16} fill="#f8fafc" fontSize="13" fontWeight="900">
            α = {a}°
          </text>
        </svg>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * 2) MAT.5.3.7: Kesişen İki Çemberle Üçgen İnşası
   * ------------------------------------------------------------------------ */
  if (visualType === 'two_circles_triangle') {
    const { d = 6, r1 = 5, r2 = 5 } = params;
    const unit = 22;
    const ax = 210 - (d * unit) / 2;
    const bx = 210 + (d * unit) / 2;
    const by = 205;
    const valid = r1 + r2 > d && Math.abs(r1 - r2) < d;
    let cx = 210;
    let cy = 120;
    if (valid) {
      const xLocal = (d * d + r1 * r1 - r2 * r2) / (2 * d);
      const yLocal = Math.sqrt(Math.max(0, r1 * r1 - xLocal * xLocal));
      cx = ax + xLocal * unit;
      cy = by - yLocal * unit;
    }

    return (
      <div className="rounded-2xl bg-[#091124] border border-slate-700/80 p-3">
        <svg viewBox="0 0 420 300" className="w-full h-[300px] sm:h-[360px]">
          <circle
            cx={ax}
            cy={by}
            r={r1 * unit}
            fill={proofActive ? 'rgba(56,189,248,0.12)' : 'none'}
            stroke="#38bdf8"
            strokeWidth={proofActive ? 2.5 : 1.5}
            strokeDasharray="6 4"
          />
          <circle
            cx={bx}
            cy={by}
            r={r2 * unit}
            fill={proofActive ? 'rgba(168,85,247,0.12)' : 'none'}
            stroke="#a855f7"
            strokeWidth={proofActive ? 2.5 : 1.5}
            strokeDasharray="6 4"
          />
          <line x1={ax} y1={by} x2={bx} y2={by} stroke="#34d399" strokeWidth="3.5" />
          {valid ? (
            <>
              <polygon
                points={`${ax},${by} ${bx},${by} ${cx},${cy}`}
                fill="rgba(52,211,153,0.22)"
                stroke="#34d399"
                strokeWidth="3"
              />
              <circle cx={cx} cy={cy} r="6" fill="#fbbf24" stroke="#fff" strokeWidth="2" />
              <text x={cx} y={cy - 12} textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="900">
                C (Kesişim)
              </text>
              <text x={(ax + cx) / 2 - 14} y={(by + cy) / 2} fill="#38bdf8" fontSize="11" fontWeight="800">
                r₁={r1}
              </text>
              <text x={(bx + cx) / 2 + 14} y={(by + cy) / 2} fill="#c084fc" fontSize="11" fontWeight="800">
                r₂={r2}
              </text>
            </>
          ) : (
            <text x="210" y="90" textAnchor="middle" fill="#fb7185" fontSize="13" fontWeight="900">
              Çemberler Kesişmiyor — Üçgen Oluşmaz!
            </text>
          )}
          <circle cx={ax} cy={by} r="5" fill="#38bdf8" />
          <circle cx={bx} cy={by} r="5" fill="#a855f7" />
          <text x={210} y={by + 20} textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="800">
            Taban d = {d} cm
          </text>
        </svg>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * 3) MAT.5.4.1-3: Dikdörtgen Alan-Çevre Keşif Tahtası
   * ------------------------------------------------------------------------ */
  if (visualType === 'rect_area_perimeter') {
    const a = params.a || 6;
    const b = params.b || 4;
    const area = a * b;
    const perim = 2 * (a + b);
    const cell = 34;
    const ox = 40;
    const oy = 35;

    // Aynı alanlı tüm tam sayı çiftleri
    const sameAreaPairs = [];
    for (let i = 1; i * i <= area; i++) {
      if (area % i === 0) sameAreaPairs.push([area / i, i, 2 * (area / i + i)]);
    }

    return (
      <div className="space-y-2.5">
        <div className="rounded-2xl bg-[#091124] border border-slate-700/80 p-3">
          <div className="text-[11px] font-bold text-cyan-300 mb-1">
            Sarı köşe tutamacını sürükleyerek kenarları değiştir
          </div>
          <svg
            ref={svgRef}
            viewBox="0 0 400 265"
            className="w-full h-[250px] sm:h-[280px] select-none touch-none"
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
          >
            {/* Birim kareler */}
            {Array.from({ length: a }).map((_, ix) =>
              Array.from({ length: b }).map((__, iy) => (
                <rect
                  key={`${ix}-${iy}`}
                  x={ox + ix * cell}
                  y={oy + iy * cell}
                  width={cell}
                  height={cell}
                  fill="rgba(56,189,248,0.22)"
                  stroke="#38bdf8"
                  strokeWidth="1.2"
                />
              ))
            )}
            <rect
              x={ox}
              y={oy}
              width={a * cell}
              height={b * cell}
              fill="none"
              stroke="#fbbf24"
              strokeWidth="3"
            />
            <text x={ox + (a * cell) / 2} y={oy - 10} textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="900">
              a = {a} br
            </text>
            <text x={ox + a * cell + 14} y={oy + (b * cell) / 2 + 4} fill="#f8fafc" fontSize="13" fontWeight="900">
              b = {b} br
            </text>
            <circle
              cx={ox + a * cell}
              cy={oy + b * cell}
              r="10"
              fill="#fbbf24"
              stroke="#0f172a"
              strokeWidth="2.5"
              className="cursor-nwse-resize"
              onPointerDown={startDrag('corner')}
            />
          </svg>
        </div>
        <div
          className={`rounded-xl border p-2.5 text-xs ${
            proofActive
              ? 'bg-indigo-950/70 border-indigo-400 text-indigo-100'
              : 'bg-slate-900/80 border-slate-700/80 text-slate-300'
          }`}
        >
          <div className="font-extrabold mb-1">
            Aynı Alan ({area} br²) → Farklı Çevreler Karşılaştırması:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {sameAreaPairs.map(([w, h, p]) => (
              <span
                key={`${w}x${h}`}
                className={`rounded-lg px-2 py-1 font-bold ${
                  (w === a && h === b) || (w === b && h === a)
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800 text-slate-200'
                }`}
              >
                {w}×{h} → Ç = {p} br
              </span>
            ))}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Şu anki Çevre: <strong className="text-white">{perim} br</strong>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * 4) MAT.5.2.1: Eşitliğin Korunumu & Dağılma Alan Modeli
   * ------------------------------------------------------------------------ */
  if (visualType === 'distributive_balance') {
    const { a = 4, b = 5, c = 3 } = params;
    const unit = 24;
    const gap = proofActive ? 28 : 0;
    const w1 = b * unit;
    const w2 = c * unit;
    const h = a * unit;
    const sx = 45;
    const sy = 55;

    return (
      <div className="rounded-2xl bg-[#091124] border border-slate-700/80 p-3">
        <svg viewBox="0 0 420 290" className="w-full h-[290px] sm:h-[340px]">
          {/* Sol dikdörtgen a×b */}
          <rect x={sx} y={sy} width={w1} height={h} fill="rgba(56,189,248,0.28)" stroke="#38bdf8" strokeWidth="2.5" rx="4" />
          <text x={sx + w1 / 2} y={sy + h / 2 + 5} textAnchor="middle" fill="#e0f2fe" fontSize="14" fontWeight="900">
            {a}×{b} = {a * b}
          </text>
          <text x={sx + w1 / 2} y={sy - 10} textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="800">
            b = {b}
          </text>
          <text x={sx - 16} y={sy + h / 2 + 4} textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="800">
            a={a}
          </text>

          {/* Sağ dikdörtgen a×c */}
          <rect x={sx + w1 + gap} y={sy} width={w2} height={h} fill="rgba(168,85,247,0.3)" stroke="#c084fc" strokeWidth="2.5" rx="4" />
          <text x={sx + w1 + gap + w2 / 2} y={sy + h / 2 + 5} textAnchor="middle" fill="#f3e8ff" fontSize="14" fontWeight="900">
            {a}×{c} = {a * c}
          </text>
          <text x={sx + w1 + gap + w2 / 2} y={sy - 10} textAnchor="middle" fill="#c084fc" fontSize="12" fontWeight="800">
            c = {c}
          </text>

          {/* İki kefeli eşitlik terazisi */}
          <line x1="80" y1="240" x2="340" y2="240" stroke="#34d399" strokeWidth="4" strokeLinecap="round" />
          <polygon points="210,240 196,268 224,268" fill="#475569" />
          <rect x="85" y="212" width="105" height="24" rx="6" fill="#0ea5e9" />
          <text x="137" y="228" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="900">
            {a}×({b}+{c}) = {a * (b + c)}
          </text>
          <rect x="230" y="212" width="115" height="24" rx="6" fill="#8b5cf6" />
          <text x="287" y="228" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="900">
            {a * b} + {a * c} = {a * (b + c)}
          </text>
          <text x="210" y="230" textAnchor="middle" fill="#34d399" fontSize="15" fontWeight="900">
            =
          </text>
        </svg>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * 5) MAT.5.1: Kesir-Ondalık-Yüzde Birim Bütün
   * ------------------------------------------------------------------------ */
  if (visualType === 'fraction_decimal_percent') {
    const den = Math.max(2, params.den || 4);
    const num = Math.min(params.num || 3, den);
    const pct = Math.round((num / den) * 100);

    return (
      <div className="rounded-2xl bg-[#091124] border border-slate-700/80 p-4 space-y-4">
        {/* Kesir şeridi */}
        <div>
          <div className="text-xs font-extrabold text-cyan-300 mb-1.5">
            Kesir Şeridi ({num} / {den})
          </div>
          <div className="flex h-12 rounded-xl overflow-hidden border border-slate-600">
            {Array.from({ length: den }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onChangeParams?.({ ...params, num: i + 1 })}
                className={`flex-1 border-r border-slate-800 last:border-r-0 transition ${
                  i < num ? 'bg-indigo-500 hover:bg-indigo-400' : 'bg-slate-800 hover:bg-slate-700'
                }`}
                title={`${i + 1}/${den}`}
              />
            ))}
          </div>
        </div>

        {/* 10x10 Yüzlük Izgara */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="grid grid-cols-10 gap-0.5 p-2 rounded-xl bg-slate-900 border border-slate-700">
            {Array.from({ length: 100 }).map((_, i) => (
              <div
                key={i}
                className={`w-4 h-4 rounded-[2px] ${
                  i < pct ? 'bg-emerald-400' : 'bg-slate-800'
                }`}
              />
            ))}
          </div>
          <div className="space-y-2 text-xs text-slate-200">
            <div className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2">
              Kesir: <strong className="text-indigo-300">{num}/{den}</strong>
            </div>
            <div className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2">
              Ondalık: <strong className="text-cyan-300">{(num / den).toFixed(2).replace('.', ',')}</strong>
            </div>
            <div className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2">
              Yüzde: <strong className="text-emerald-300">%{pct}</strong> ({pct} / 100 kare)
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * 6) MAT.6.3.1-3: Paralel Doğrular & Köşegenden Dörtgen İnşası
   * ------------------------------------------------------------------------ */
  if (visualType === 'parallel_diagonals_quad') {
    const { e = 8, f = 6, theta = 65 } = params;
    const cx = 210;
    const cy = 150;
    const scale = 15;
    const halfE = (e * scale) / 2;
    const halfF = (f * scale) / 2;
    const rad = (theta * Math.PI) / 180;
    const p1 = [cx - halfE, cy];
    const p3 = [cx + halfE, cy];
    const p2 = [cx + halfF * Math.cos(rad), cy - halfF * Math.sin(rad)];
    const p4 = [cx - halfF * Math.cos(rad), cy + halfF * Math.sin(rad)];

    return (
      <div className="rounded-2xl bg-[#091124] border border-slate-700/80 p-3">
        <svg viewBox="0 0 420 300" className="w-full h-[300px] sm:h-[360px]">
          {/* Paralel uzantılar (Z-U ispatı) */}
          {proofActive && (
            <>
              <line x1={p1[0] - 50} y1={p1[1]} x2={p3[0] + 50} y2={p3[1]} stroke="#475569" strokeDasharray="4 4" />
              <text x="210" y="34" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="800">
                Karşılıklı kenarlar paraleldir (Z kuralı iç ters açılar eşittir)
              </text>
            </>
          )}
          <polygon
            points={`${p1[0]},${p1[1]} ${p2[0]},${p2[1]} ${p3[0]},${p3[1]} ${p4[0]},${p4[1]}`}
            fill="rgba(99,102,241,0.24)"
            stroke="#818cf8"
            strokeWidth="3"
          />
          {/* Köşegenler */}
          <line x1={p1[0]} y1={p1[1]} x2={p3[0]} y2={p3[1]} stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="5 3" />
          <line x1={p2[0]} y1={p2[1]} x2={p4[0]} y2={p4[1]} stroke="#34d399" strokeWidth="2.5" strokeDasharray="5 3" />
          {theta === 90 && (
            <rect x={cx} y={cy - 14} width="14" height="14" fill="none" stroke="#fbbf24" strokeWidth="2" />
          )}
          <circle cx={cx} cy={cy} r="4.5" fill="#fbbf24" />
          <text x={cx + 16} y={cy - 16} fill="#fbbf24" fontSize="12" fontWeight="900">
            θ = {theta}°
          </text>
        </svg>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * 7) MAT.6.4.2: Dikdörtgenden Paralelkenar & Üçgen Alanı
   * ------------------------------------------------------------------------ */
  if (visualType === 'parallelogram_triangle_area') {
    const { a = 7, h = 4, skew = 2 } = params;
    const shapeMode = extra?.shapeMode || 'parallelogram';
    const unit = 26;
    const bx = 110;
    const by = 230;
    const ax = bx + skew * unit;
    const ay = by - h * unit;
    const baseW = a * unit;

    return (
      <div className="space-y-2">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'parallelogram', label: 'Paralelkenar (a · h)' },
            { id: 'triangle', label: 'Üçgen (a · h / 2)' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onExtraChange?.({ ...extra, shapeMode: m.id })}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold ${
                shapeMode === m.id ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="rounded-2xl bg-[#091124] border border-slate-700/80 p-3">
          <div className="text-[11px] font-bold text-cyan-300 mb-1">
            Sarı tepe noktasını sürükle: paralel doğru boyunca alan değişmez!
          </div>
          <svg
            ref={svgRef}
            viewBox="0 0 420 280"
            className="w-full h-[270px] sm:h-[320px] select-none touch-none"
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
          >
            {/* Üst paralel doğru */}
            <line x1="20" y1={ay} x2="400" y2={ay} stroke="#334155" strokeDasharray="5 5" />
            <line x1="20" y1={by} x2="400" y2={by} stroke="#334155" strokeDasharray="5 5" />

            {shapeMode === 'parallelogram' ? (
              <>
                <polygon
                  points={`${bx},${by} ${bx + baseW},${by} ${ax + baseW},${ay} ${ax},${ay}`}
                  fill="rgba(56,189,248,0.24)"
                  stroke="#38bdf8"
                  strokeWidth="3"
                />
                {proofActive && skew > 0 && (
                  <>
                    {/* Sol üçgeni kesip sağa kaydır */}
                    <polygon
                      points={`${bx},${by} ${ax},${by} ${ax},${ay}`}
                      fill="rgba(244,63,94,0.35)"
                      stroke="#fb7185"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />
                    <polygon
                      points={`${bx + baseW},${by} ${ax + baseW},${by} ${ax + baseW},${ay}`}
                      fill="rgba(52,211,153,0.42)"
                      stroke="#34d399"
                      strokeWidth="2.5"
                    />
                  </>
                )}
              </>
            ) : (
              <>
                {proofActive && (
                  <polygon
                    points={`${bx},${by} ${bx + baseW},${by} ${ax + baseW},${ay} ${ax},${ay}`}
                    fill="rgba(99,102,241,0.12)"
                    stroke="#818cf8"
                    strokeDasharray="5 4"
                    strokeWidth="1.8"
                  />
                )}
                <polygon
                  points={`${bx},${by} ${bx + baseW},${by} ${ax},${ay}`}
                  fill="rgba(52,211,153,0.28)"
                  stroke="#34d399"
                  strokeWidth="3"
                />
              </>
            )}

            {/* Dik yükseklik h ve 90° karesi */}
            <line x1={ax} y1={ay} x2={ax} y2={by} stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="5 4" />
            <rect x={ax} y={by - 12} width="12" height="12" fill="none" stroke="#fbbf24" strokeWidth="2" />
            <text x={ax + 8} y={(ay + by) / 2} fill="#fbbf24" fontSize="12" fontWeight="900">
              h = {h}
            </text>
            <text x={bx + baseW / 2} y={by + 20} textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="900">
              Taban a = {a} br
            </text>
            <circle
              cx={ax}
              cy={ay}
              r="10"
              fill="#fbbf24"
              stroke="#0f172a"
              strokeWidth="2.5"
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={startDrag('apex')}
            />
          </svg>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * 8) MAT.6.4.4-6: π Keşif Tekerleği & Merkez Açı-Yay
   * ------------------------------------------------------------------------ */
  if (visualType === 'pi_wheel_arc') {
    const { r = 3, roll = 100, alpha = 120 } = params;
    const frac = (proofActive ? 100 : roll) / 100;
    const R = 16 + r * 5;
    const startX = 75;
    const circPx = 220;
    const cx = startX + circPx * frac;
    const cy = 135;
    const rotRad = frac * Math.PI * 2;
    const alphaRad = (alpha * Math.PI) / 180;
    const ax = cx + R * Math.cos(alphaRad);
    const ay = cy - R * Math.sin(alphaRad);
    const largeArc = alpha > 180 ? 1 : 0;

    return (
      <div className="rounded-2xl bg-[#091124] border border-slate-700/80 p-3">
        <svg viewBox="0 0 420 260" className="w-full h-[270px] sm:h-[310px]">
          {/* Sayı doğrusu */}
          <line x1="45" y1={cy + R} x2="380" y2={cy + R} stroke="#64748b" strokeWidth="2.5" />
          {[0, 1, 2, 3].map((k) => {
            const tx = startX + (circPx / Math.PI) * k;
            return (
              <g key={k}>
                <line x1={tx} y1={cy + R - 6} x2={tx} y2={cy + R + 6} stroke="#94a3b8" strokeWidth="2" />
                <text x={tx} y={cy + R + 22} textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="800">
                  {k}d
                </text>
              </g>
            );
          })}
          {/* Açılan kırmızı iz */}
          <line x1={startX} y1={cy + R} x2={cx} y2={cy + R} stroke="#f43f5e" strokeWidth="4.5" strokeLinecap="round" />
          <text x={(startX + cx) / 2} y={cy + R + 40} textAnchor="middle" fill="#fb7185" fontSize="12" fontWeight="900">
            Açılan Yol ≈ {(Math.PI * frac).toFixed(2)} × d
          </text>

          {/* Tekerlek */}
          <circle cx={cx} cy={cy} r={R} fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeWidth="2.5" />
          {/* Merkez açı yayı */}
          <path
            d={`M ${cx + R} ${cy} A ${R} ${R} 0 ${largeArc} 0 ${ax} ${ay}`}
            fill="none"
            stroke="#fbbf24"
            strokeWidth="4.5"
          />
          <line x1={cx} y1={cy} x2={cx + R * Math.sin(rotRad)} y2={cy + R * Math.cos(rotRad)} stroke="#f43f5e" strokeWidth="2.5" />
          <circle cx={cx} cy={cy} r="4" fill="#fff" />
        </svg>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * 9) MAT.6.4.1: Alan Birimleri 100x Görsel Merdiveni
   * ------------------------------------------------------------------------ */
  if (visualType === 'area_units_100x') {
    const split = proofActive ? 10 : params.split || 10;
    const size = 210;
    const step = size / split;

    return (
      <div className="rounded-2xl bg-[#091124] border border-slate-700/80 p-3">
        <svg viewBox="0 0 420 270" className="w-full h-[270px] sm:h-[310px]">
          <rect x="105" y="25" width={size} height={size} fill="rgba(99,102,241,0.22)" stroke="#818cf8" strokeWidth="3" />
          {Array.from({ length: split - 1 }).map((_, i) => (
            <g key={i}>
              <line x1={105 + (i + 1) * step} y1="25" x2={105 + (i + 1) * step} y2={25 + size} stroke="#38bdf8" strokeWidth="1" opacity="0.7" />
              <line x1="105" y1={25 + (i + 1) * step} x2={105 + size} y2={25 + (i + 1) * step} stroke="#38bdf8" strokeWidth="1" opacity="0.7" />
            </g>
          ))}
          <text x="210" y="18" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="900">
            {params.sideM || 1} m = {(params.sideM || 1) * 10} dm
          </text>
          <text x="210" y="256" textAnchor="middle" fill="#34d399" fontSize="13" fontWeight="900">
            {split} × {split} = {split * split} alt kare
          </text>
        </svg>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * 10) MAT.6.2.1-2: Şekil Örüntüsü -> Tablo -> Cebirsel Kural
   * ------------------------------------------------------------------------ */
  if (visualType === 'shape_pattern_algebra') {
    const { n = 4, diff = 3, offset = 1 } = params;
    const steps = Array.from({ length: Math.min(n, 5) }, (_, i) => i + 1);

    return (
      <div className="rounded-2xl bg-[#091124] border border-slate-700/80 p-4 space-y-3">
        <div className="flex flex-wrap items-end justify-around gap-3 min-h-[170px] bg-slate-900/70 rounded-xl p-3 border border-slate-800">
          {steps.map((stepNum) => {
            const total = diff * stepNum + offset;
            return (
              <div key={stepNum} className="flex flex-col items-center gap-1.5">
                <div className="flex flex-wrap-reverse gap-1 max-w-[66px] justify-center">
                  {Array.from({ length: offset }).map((_, i) => (
                    <div
                      key={`off-${i}`}
                      className={`w-4 h-4 rounded-sm ${
                        proofActive ? 'bg-amber-400' : 'bg-indigo-400'
                      }`}
                    />
                  ))}
                  {Array.from({ length: diff * stepNum }).map((_, i) => (
                    <div key={`d-${i}`} className="w-4 h-4 rounded-sm bg-cyan-400" />
                  ))}
                </div>
                <span className="text-[11px] font-extrabold text-slate-300">
                  {stepNum}. adım ({total})
                </span>
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-5 gap-1.5 text-center text-xs">
          {[1, 2, 3, 4, 5].map((k) => (
            <div
              key={k}
              className={`rounded-lg p-1.5 border ${
                k === n
                  ? 'bg-indigo-600/40 border-indigo-400 text-white font-black'
                  : 'bg-slate-900 border-slate-800 text-slate-300'
              }`}
            >
              <div>n={k}</div>
              <div className="text-cyan-300 font-extrabold">{diff * k + offset}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * 11) MAT.7.3.1-2: Yansıma Dönüşümü, Orta Dikme & Açıortay
   * ------------------------------------------------------------------------ */
  if (visualType === 'reflection_bisector_2d') {
    const mode = extra?.mode || 'reflection';
    const axis = extra?.axis || 'y';
    const { px = 3, py = 2, angle = 70 } = params;
    const rx = axis === 'y' ? -px : axis === 'x' ? px : py;
    const ry = axis === 'y' ? py : axis === 'x' ? -py : px;
    const cx = 210;
    const cy = 150;
    const s = 28;

    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'reflection', label: 'Yansıma Dönüşümü' },
            { id: 'bisector', label: 'Açıortay & Orta Dikme' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onExtraChange?.({ ...extra, mode: m.id })}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold ${
                mode === m.id ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {m.label}
            </button>
          ))}
          {mode === 'reflection' &&
            [
              { id: 'y', label: 'y ekseni' },
              { id: 'x', label: 'x ekseni' },
              { id: 'yx', label: 'y = x' },
            ].map((ax) => (
              <button
                key={ax.id}
                type="button"
                onClick={() => onExtraChange?.({ ...extra, axis: ax.id })}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                  axis === ax.id ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                }`}
              >
                {ax.label}
              </button>
            ))}
        </div>
        <div className="rounded-2xl bg-[#091124] border border-slate-700/80 p-3">
          <svg
            ref={svgRef}
            viewBox="0 0 420 300"
            className="w-full h-[290px] sm:h-[330px] select-none touch-none"
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
          >
            {mode === 'reflection' ? (
              <>
                <line x1="30" y1={cy} x2="390" y2={cy} stroke="#475569" strokeWidth="1.5" />
                <line x1={cx} y1="20" x2={cx} y2="280" stroke="#475569" strokeWidth="1.5" />
                {axis === 'y' && <line x1={cx} y1="20" x2={cx} y2="280" stroke="#fbbf24" strokeWidth="3" />}
                {axis === 'x' && <line x1="30" y1={cy} x2="390" y2={cy} stroke="#fbbf24" strokeWidth="3" />}
                {axis === 'yx' && <line x1={cx - 130} y1={cy + 130} x2={cx + 130} y2={cy - 130} stroke="#fbbf24" strokeWidth="3" />}
                <line
                  x1={cx + px * s}
                  y1={cy - py * s}
                  x2={cx + rx * s}
                  y2={cy - ry * s}
                  stroke="#94a3b8"
                  strokeDasharray="5 4"
                  strokeWidth="2"
                />
                <circle
                  cx={cx + px * s}
                  cy={cy - py * s}
                  r="10"
                  fill="#38bdf8"
                  stroke="#fff"
                  strokeWidth="2"
                  className="cursor-grab"
                  onPointerDown={startDrag('pointP')}
                />
                <text x={cx + px * s + 12} y={cy - py * s - 8} fill="#38bdf8" fontSize="12" fontWeight="900">
                  P({px}, {py})
                </text>
                <circle cx={cx + rx * s} cy={cy - ry * s} r="8" fill="#34d399" stroke="#fff" strokeWidth="2" />
                <text x={cx + rx * s + 12} y={cy - ry * s - 8} fill="#34d399" fontSize="12" fontWeight="900">
                  P&apos;({rx}, {ry})
                </text>
              </>
            ) : (
              <>
                {/* Açıortay pergel inşası */}
                <line x1="90" y1="230" x2="330" y2="230" stroke="#38bdf8" strokeWidth="3" />
                <line
                  x1="90"
                  y1="230"
                  x2={90 + 230 * Math.cos((angle * Math.PI) / 180)}
                  y2={230 - 230 * Math.sin((angle * Math.PI) / 180)}
                  stroke="#38bdf8"
                  strokeWidth="3"
                />
                {/* Açıortay ışını */}
                <line
                  x1="90"
                  y1="230"
                  x2={90 + 230 * Math.cos(((angle / 2) * Math.PI) / 180)}
                  y2={230 - 230 * Math.sin(((angle / 2) * Math.PI) / 180)}
                  stroke="#fbbf24"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                />
                {proofActive && (
                  <>
                    <circle cx="90" cy="230" r="90" fill="none" stroke="#a855f7" strokeDasharray="4 4" strokeWidth="1.5" />
                    <circle cx="180" cy="230" r="75" fill="none" stroke="#34d399" strokeDasharray="4 4" strokeWidth="1.5" />
                  </>
                )}
                <text x="230" y="135" fill="#fbbf24" fontSize="13" fontWeight="900">
                  Açıortay: {angle / 2}° + {angle / 2}°
                </text>
              </>
            )}
          </svg>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * 12) MAT.7.4.7-9: Daire (Dilimle->Paralelkenar), Eşkenar Dörtgen & Yamuk
   * ------------------------------------------------------------------------ */
  if (visualType === 'circle_rhombus_trapezoid') {
    const shape = extra?.shape || 'circle';
    const { r = 4, slices = 16, a = 8, c = 4, h = 5 } = params;
    const half = Math.max(2, Math.floor(slices / 2));

    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'circle', label: 'Daire (πr² İspatı)' },
            { id: 'rhombus', label: 'Eşkenar Dörtgen (e·f/2)' },
            { id: 'trapezoid', label: 'Yamuk ((a+c)·h/2)' },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onExtraChange?.({ ...extra, shape: s.id })}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold ${
                shape === s.id ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="rounded-2xl bg-[#091124] border border-slate-700/80 p-3">
          <svg viewBox="0 0 420 280" className="w-full h-[270px] sm:h-[310px]">
            {shape === 'circle' && !proofActive && (
              <>
                <circle cx="210" cy="140" r={30 + r * 12} fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeWidth="2.5" />
                {Array.from({ length: slices }).map((_, i) => {
                  const ang = (i * 2 * Math.PI) / slices;
                  const R = 30 + r * 12;
                  return (
                    <line
                      key={i}
                      x1="210"
                      y1="140"
                      x2={210 + R * Math.cos(ang)}
                      y2={140 + R * Math.sin(ang)}
                      stroke={i % 2 === 0 ? '#818cf8' : '#34d399'}
                      strokeWidth="1.2"
                    />
                  );
                })}
                <text x="210" y="262" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="800">
                  {slices} dilim — &quot;Dilimleri Paralelkenara Diz&quot; anahtarıyla ispatı gör!
                </text>
              </>
            )}
            {shape === 'circle' && proofActive && (
              <>
                {/* İç içe geçmiş dilimler: taban πr, yükseklik r */}
                {Array.from({ length: half }).map((_, i) => {
                  const w = 260 / half;
                  const x = 75 + i * w;
                  return (
                    <g key={i}>
                      <polygon points={`${x},205 ${x + w},205 ${x + w / 2},95`} fill="rgba(56,189,248,0.5)" stroke="#bae6fd" strokeWidth="0.8" />
                      <polygon points={`${x + w / 2},95 ${x + w * 1.5},95 ${x + w},205`} fill="rgba(52,211,153,0.5)" stroke="#a7f3d0" strokeWidth="0.8" />
                    </g>
                  );
                })}
                <text x="210" y="232" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="900">
                  Taban = π · r
                </text>
                <text x="52" y="152" textAnchor="middle" fill="#fbbf24" fontSize="13" fontWeight="900">
                  r = {r}
                </text>
              </>
            )}
            {shape === 'rhombus' && (
              <>
                <polygon
                  points={`210,${140 - c * 10} ${210 + a * 12},140 210,${140 + c * 10} ${210 - a * 12},140`}
                  fill="rgba(168,85,247,0.26)"
                  stroke="#c084fc"
                  strokeWidth="3"
                />
                <line x1={210 - a * 12} y1="140" x2={210 + a * 12} y2="140" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 4" />
                <line x1="210" y1={140 - c * 10} x2="210" y2={140 + c * 10} stroke="#34d399" strokeWidth="2" strokeDasharray="4 4" />
                <rect x="210" y="128" width="12" height="12" fill="none" stroke="#fbbf24" strokeWidth="2" />
                <text x="210" y="255" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="900">
                  e = {a} cm, f = {c} cm → Alan = {(a * c) / 2} cm²
                </text>
              </>
            )}
            {shape === 'trapezoid' && (
              <>
                <polygon
                  points={`${210 - a * 12},215 ${210 + a * 12},215 ${210 + c * 12},${215 - h * 20} ${210 - c * 12},${215 - h * 20}`}
                  fill="rgba(52,211,153,0.25)"
                  stroke="#34d399"
                  strokeWidth="3"
                />
                <line x1={210 - c * 12} y1={215 - h * 20} x2={210 - c * 12} y2="215" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="4 4" />
                <text x="210" y={215 - h * 20 - 10} textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="900">
                  c = {c} cm
                </text>
                <text x="210" y="238" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="900">
                  a = {a} cm
                </text>
              </>
            )}
          </svg>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * 13) MAT.7.5.1: Üçgende Yardımcı Elemanlar & Ağırlık Merkezi
   * ------------------------------------------------------------------------ */
  if (visualType === 'triangle_helpers_centroid') {
    const topX = proofActive ? 0 : params.topX ?? 2;
    const topY = params.topY ?? 5;
    const ax = 210 + topX * 30;
    const ay = 235 - topY * 26;
    const bx = 90;
    const by = 235;
    const cx = 330;
    const cy = 235;
    const gx = (ax + bx + cx) / 3;
    const gy = (ay + by + cy) / 3;
    const midBC = [(bx + cx) / 2, by];

    return (
      <div className="rounded-2xl bg-[#091124] border border-slate-700/80 p-3">
        <div className="text-[11px] font-bold text-cyan-300 mb-1">
          Sarı A köşesini sürükle; x_A = 0 olduğunda yükseklik ve kenarortay çakışır!
        </div>
        <svg
          ref={svgRef}
          viewBox="0 0 420 275"
          className="w-full h-[275px] sm:h-[320px] select-none touch-none"
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
        >
          <polygon points={`${ax},${ay} ${bx},${by} ${cx},${cy}`} fill="rgba(99,102,241,0.22)" stroke="#818cf8" strokeWidth="3" />
          {/* Yükseklik */}
          <line x1={ax} y1={ay} x2={ax} y2={by} stroke="#fbbf24" strokeWidth="2.2" strokeDasharray="5 4" />
          <rect x={ax} y={by - 12} width="12" height="12" fill="none" stroke="#fbbf24" strokeWidth="1.8" />
          {/* Kenarortay */}
          <line x1={ax} y1={ay} x2={midBC[0]} y2={midBC[1]} stroke="#34d399" strokeWidth="2.5" />
          {/* Ağırlık merkezi G */}
          <circle cx={gx} cy={gy} r="6" fill="#f43f5e" stroke="#fff" strokeWidth="2" />
          <text x={gx + 10} y={gy + 4} fill="#fb7185" fontSize="12" fontWeight="900">
            G
          </text>
          <circle
            cx={ax}
            cy={ay}
            r="10"
            fill="#fbbf24"
            stroke="#0f172a"
            strokeWidth="2.5"
            className="cursor-grab"
            onPointerDown={startDrag('topA')}
          />
          <text x={ax + 12} y={ay - 8} fill="#fbbf24" fontSize="12" fontWeight="900">
            A({topX}, {topY})
          </text>
        </svg>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * 14) M.8.2.1.3: Özdeşlikler Geometrik İspat (Cebir Karoları)
   * ------------------------------------------------------------------------ */
  if (visualType === 'identities_tiles') {
    const id = extra?.identity || 'sumSq';
    const a = params.a || 5;
    const b = id === 'sumSq' ? params.b || 2 : Math.min(params.b || 2, a - 1);
    const u = 22;
    const gap = proofActive ? 14 : 0;

    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'sumSq', label: '(a + b)²' },
            { id: 'diffSq', label: '(a − b)²' },
            { id: 'twoSq', label: 'a² − b²' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onExtraChange?.({ ...extra, identity: opt.id })}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold ${
                id === opt.id ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <div className="rounded-2xl bg-[#091124] border border-slate-700/80 p-3">
          <svg viewBox="0 0 420 280" className="w-full h-[270px] sm:h-[310px]">
            {id === 'sumSq' && (
              <g transform="translate(80,25)">
                <rect x="0" y="0" width={a * u} height={a * u} fill="rgba(56,189,248,0.3)" stroke="#38bdf8" strokeWidth="2.5" />
                <text x={(a * u) / 2} y={(a * u) / 2 + 5} textAnchor="middle" fill="#fff" fontSize="14" fontWeight="900">a² = {a * a}</text>

                <rect x={a * u + gap} y="0" width={b * u} height={a * u} fill="rgba(52,211,153,0.3)" stroke="#34d399" strokeWidth="2.5" />
                <text x={a * u + gap + (b * u) / 2} y={(a * u) / 2 + 5} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="900">ab={a * b}</text>

                <rect x="0" y={a * u + gap} width={a * u} height={b * u} fill="rgba(52,211,153,0.3)" stroke="#34d399" strokeWidth="2.5" />
                <text x={(a * u) / 2} y={a * u + gap + (b * u) / 2 + 5} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="900">ab={a * b}</text>

                <rect x={a * u + gap} y={a * u + gap} width={b * u} height={b * u} fill="rgba(168,85,247,0.35)" stroke="#c084fc" strokeWidth="2.5" />
                <text x={a * u + gap + (b * u) / 2} y={a * u + gap + (b * u) / 2 + 5} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="900">b²={b * b}</text>
              </g>
            )}
            {id === 'diffSq' && (
              <g transform="translate(95,30)">
                <rect x="0" y="0" width={a * u} height={a * u} fill="rgba(71,85,105,0.25)" stroke="#64748b" strokeDasharray="4 4" strokeWidth="2" />
                <rect x="0" y="0" width={(a - b) * u} height={(a - b) * u} fill="rgba(56,189,248,0.36)" stroke="#38bdf8" strokeWidth="3" />
                <text x={((a - b) * u) / 2} y={((a - b) * u) / 2 + 5} textAnchor="middle" fill="#fff" fontSize="13" fontWeight="900">
                  (a−b)² = {(a - b) ** 2}
                </text>
              </g>
            )}
            {id === 'twoSq' && (
              <g transform="translate(60,35)">
                <rect x="0" y="0" width={(a - b) * u} height={a * u} fill="rgba(56,189,248,0.32)" stroke="#38bdf8" strokeWidth="2.5" />
                <rect
                  x={proofActive ? (a - b) * u : (a - b) * u}
                  y={proofActive ? 0 : b * u}
                  width={proofActive ? b * u : b * u}
                  height={proofActive ? (a - b) * u : (a - b) * u}
                  fill="rgba(52,211,153,0.35)"
                  stroke="#34d399"
                  strokeWidth="2.5"
                />
                {!proofActive && (
                  <rect x={(a - b) * u} y="0" width={b * u} height={b * u} fill="rgba(244,63,94,0.28)" stroke="#fb7185" strokeDasharray="4 3" strokeWidth="2" />
                )}
                <text x="150" y="215" textAnchor="middle" fill="#34d399" fontSize="13" fontWeight="900">
                  {proofActive ? `(a−b)(a+b) = ${a - b} × ${a + b} = ${(a - b) * (a + b)}` : `a² − b² = ${a * a} − ${b * b} = ${a * a - b * b}`}
                </text>
              </g>
            )}
          </svg>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * 15) M.8.2.2.2-6: Doğrusal Denklemler & Eğim Rampası
   * ------------------------------------------------------------------------ */
  if (visualType === 'linear_slope_ramp') {
    const { x1 = -2, y1 = -1, x2 = 2, y2 = 3 } = params;
    const cx = 210;
    const cy = 150;
    const sx = 30;
    const sy = 28;
    const px1 = cx + x1 * sx;
    const py1 = cy - y1 * sy;
    const px2 = cx + x2 * sx;
    const py2 = cy - y2 * sy;

    return (
      <div className="rounded-2xl bg-[#091124] border border-slate-700/80 p-3">
        <div className="text-[11px] font-bold text-cyan-300 mb-1">
          A (mavi) ve B (yeşil) noktalarını koordinatta doğrudan sürükle
        </div>
        <svg
          ref={svgRef}
          viewBox="0 0 420 300"
          className="w-full h-[290px] sm:h-[340px] select-none touch-none"
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
        >
          {/* Izgara */}
          {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((gx) => (
            <line key={`vx-${gx}`} x1={cx + gx * sx} y1="20" x2={cx + gx * sx} y2="280" stroke="#1e293b" strokeWidth="1" />
          ))}
          {[-4, -3, -2, -1, 1, 2, 3, 4].map((gy) => (
            <line key={`hy-${gy}`} x1="30" y1={cy - gy * sy} x2="390" y2={cy - gy * sy} stroke="#1e293b" strokeWidth="1" />
          ))}
          {/* Eksenler */}
          <line x1="30" y1={cy} x2="390" y2={cy} stroke="#64748b" strokeWidth="2" />
          <line x1={cx} y1="20" x2={cx} y2="280" stroke="#64748b" strokeWidth="2" />
          <text x="382" y={cy - 8} fill="#94a3b8" fontSize="11" fontWeight="800">x</text>
          <text x={cx + 8} y="32" fill="#94a3b8" fontSize="11" fontWeight="800">y</text>

          {/* Δy / Δx eğim dik üçgeni */}
          <polygon
            points={`${px1},${py1} ${px2},${py1} ${px2},${py2}`}
            fill={proofActive ? 'rgba(251,191,36,0.28)' : 'rgba(251,191,36,0.14)'}
            stroke="#fbbf24"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          <line x1={px1} y1={py1} x2={px2} y2={py2} stroke="#818cf8" strokeWidth="3.5" />
          <text x={(px1 + px2) / 2} y={py1 + 16} textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="900">
            Δx = {x2 - x1}
          </text>
          <text x={px2 + 24} y={(py1 + py2) / 2} textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="900">
            Δy = {y2 - y1}
          </text>

          {/* Sürüklenebilir A ve B noktaları */}
          <circle cx={px1} cy={py1} r="10" fill="#38bdf8" stroke="#fff" strokeWidth="2.5" className="cursor-grab" onPointerDown={startDrag('ptA')} />
          <text x={px1 - 14} y={py1 - 12} fill="#38bdf8" fontSize="11" fontWeight="900">A({x1},{y1})</text>
          <circle cx={px2} cy={py2} r="10" fill="#34d399" stroke="#fff" strokeWidth="2.5" className="cursor-grab" onPointerDown={startDrag('ptB')} />
          <text x={px2 + 10} y={py2 - 12} fill="#34d399" fontSize="11" fontWeight="900">B({x2},{y2})</text>
        </svg>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * 16) M.8.3.1.2-5: Üçgen Eşitsizliği & Pisagor Alan İspatı
   * ------------------------------------------------------------------------ */
  if (visualType === 'triangle_ineq_pythagoras') {
    const mode = extra?.mode || 'pythagoras';
    const { a = 3, b = 4, c = 5 } = params;
    const valid = a + b > c && a + c > b && b + c > a;
    const u = 15;
    const wA = Math.min(a, 7) * u;
    const wB = Math.min(b, 7) * u;

    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'pythagoras', label: 'Pisagor (a² + b² = c²)' },
            { id: 'inequality', label: 'Üçgen Eşitsizliği (3 Çubuk)' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onExtraChange?.({ ...extra, mode: m.id })}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold ${
                mode === m.id ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="rounded-2xl bg-[#091124] border border-slate-700/80 p-3">
          <svg viewBox="0 0 420 280" className="w-full h-[270px] sm:h-[310px]">
            {mode === 'pythagoras' ? (
              <g transform="translate(155,165)">
                {/* Dik üçgen */}
                <polygon points={`0,0 ${wB},0 0,${-wA}`} fill="rgba(251,191,36,0.28)" stroke="#fbbf24" strokeWidth="3" />
                <rect x="0" y="-12" width="12" height="12" fill="none" stroke="#fbbf24" strokeWidth="2" />
                {/* a² karesi */}
                <rect x={-wA} y={-wA} width={wA} height={wA} fill="rgba(56,189,248,0.28)" stroke="#38bdf8" strokeWidth="2" />
                <text x={-wA / 2} y={-wA / 2 + 4} textAnchor="middle" fill="#e0f2fe" fontSize="12" fontWeight="900">a²={a * a}</text>
                {/* b² karesi */}
                <rect x="0" y="0" width={wB} height={wB} fill="rgba(52,211,153,0.28)" stroke="#34d399" strokeWidth="2" />
                <text x={wB / 2} y={wB / 2 + 4} textAnchor="middle" fill="#d1fae5" fontSize="12" fontWeight="900">b²={b * b}</text>
                {/* Hipotenüs etiketi */}
                <text x={wB / 2 + 24} y={-wA / 2 - 8} fill="#c084fc" fontSize="13" fontWeight="900">
                  c² = {a * a + b * b}
                </text>
              </g>
            ) : (
              <>
                <line x1="80" y1="210" x2={80 + Math.min(c, 14) * 18} y2="210" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
                <text x="210" y="235" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="900">Taban c = {c} cm</text>
                <text x="210" y="110" textAnchor="middle" fill={valid ? '#34d399' : '#fb7185'} fontSize="15" fontWeight="900">
                  {valid ? `✓ Üçgen Kapanıyor! (${a} + ${b} > ${c})` : `✕ Çubuklar Kapanmıyor! (${a} + ${b} ≤ ${c})`}
                </text>
              </>
            )}
          </svg>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
   * 17) M.8.3.2-3: Dönüşüm Geometrisi & Benzerlik (k vs k²)
   * ------------------------------------------------------------------------ */
  const mode = extra?.mode || 'similarity';
  const { k = 2, tx = 3, ty = 1 } = params;
  const baseW = 40;
  const baseH = 26;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'similarity', label: 'Benzerlik (k vs k²)' },
          { id: 'transform', label: 'Koordinatta Öteleme' },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onExtraChange?.({ ...extra, mode: m.id })}
            className={`rounded-lg px-3 py-1.5 text-xs font-extrabold ${
              mode === m.id ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="rounded-2xl bg-[#091124] border border-slate-700/80 p-3">
        <svg viewBox="0 0 420 270" className="w-full h-[270px] sm:h-[310px]">
          {mode === 'similarity' ? (
            <>
              <rect x="35" y="100" width={baseW} height={baseH} fill="rgba(56,189,248,0.38)" stroke="#38bdf8" strokeWidth="2.5" />
              <text x={35 + baseW / 2} y="146" textAnchor="middle" fill="#38bdf8" fontSize="11" fontWeight="900">1× (A=2)</text>

              <g transform="translate(130, 45)">
                <rect x="0" y="0" width={baseW * k} height={baseH * k} fill="rgba(52,211,153,0.22)" stroke="#34d399" strokeWidth="3" />
                {Array.from({ length: k }).map((_, ix) =>
                  Array.from({ length: k }).map((__, iy) => (
                    <rect
                      key={`${ix}-${iy}`}
                      x={ix * baseW}
                      y={iy * baseH}
                      width={baseW}
                      height={baseH}
                      fill={proofActive ? 'rgba(168,85,247,0.24)' : 'none'}
                      stroke="#34d399"
                      strokeDasharray="3 3"
                    />
                  ))
                )}
                <text x={(baseW * k) / 2} y={baseH * k + 20} textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="900">
                  k = {k} → {k * k} eş kopya (Alan = {2 * k * k} br²)
                </text>
              </g>
            </>
          ) : (
            <>
              <line x1="30" y1="145" x2="390" y2="145" stroke="#475569" strokeWidth="1.5" />
              <line x1="210" y1="20" x2="210" y2="260" stroke="#475569" strokeWidth="1.5" />
              <polygon points="210,145 250,145 230,105" fill="rgba(56,189,248,0.35)" stroke="#38bdf8" strokeWidth="2.5" />
              <polygon
                points={`${210 + tx * 24},${145 - ty * 24} ${250 + tx * 24},${145 - ty * 24} ${230 + tx * 24},${105 - ty * 24}`}
                fill="rgba(52,211,153,0.38)"
                stroke="#34d399"
                strokeWidth="2.5"
              />
            </>
          )}
        </svg>
      </div>
    </div>
  );
}

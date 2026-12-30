import React, { useEffect, useRef, useState } from 'react';

function getSvgCoords(svgEl, clientX, clientY) {
  const rect = svgEl.getBoundingClientRect();
  const vb = svgEl.viewBox.baseVal;
  return {
    x: ((clientX - rect.left) / rect.width) * vb.width + vb.x,
    y: ((clientY - rect.top) / rect.height) * vb.height + vb.y,
  };
}

/* ============================================================================
 * 1. KOORDİNAT SİSTEMİ, DOĞRU DENKLEMİ, EĞİM VE DÖNÜŞÜMLER (Doğrudan Sürüklenebilir)
 * ============================================================================ */
export function CoordPlane2D({ config = {}, compact = false, onAlgebraChange }) {
  const mode = config.mode || 'line';
  const svgRef = useRef(null);
  const [dragging, setDragging] = useState(null);

  const [px, setPx] = useState(config.px ?? -3);
  const [py, setPy] = useState(config.py ?? 4);
  const [m, setM] = useState(config.m ?? 2);
  const [n, setN] = useState(config.n ?? 1);
  const [ax, setAx] = useState(config.ax ?? -2);
  const [ay, setAy] = useState(config.ay ?? -2);
  const [bx, setBx] = useState(config.bx ?? 2);
  const [by, setBy] = useState(config.by ?? 4);
  const [reflectAxis, setReflectAxis] = useState(config.reflectAxis || 'x');
  const [shiftX, setShiftX] = useState(0);
  const [shiftY, setShiftY] = useState(0);

  const cx = 160;
  const cy = 110;
  const step = 18;
  const toSvg = (x, y) => ({ x: cx + x * step, y: cy - y * step });
  const fromSvg = (sx, sy) => ({
    x: Math.max(-7, Math.min(7, Math.round((sx - cx) / step))),
    y: Math.max(-5, Math.min(5, Math.round((cy - sy) / step))),
  });

  const handleMove = (e) => {
    if (!dragging || !svgRef.current) return;
    const pt = fromSvg(...Object.values(getSvgCoords(svgRef.current, e.clientX, e.clientY)));
    if (dragging === 'P') { setPx(pt.x); setPy(pt.y); }
    if (dragging === 'A') { setAx(pt.x); setAy(pt.y); }
    if (dragging === 'B') { setBx(pt.x); setBy(pt.y); }
  };

  useEffect(() => {
    if (!onAlgebraChange) return;
    if (mode === 'point') {
      const region = px > 0 && py > 0 ? 'I. Bölge (+,+)' : px < 0 && py > 0 ? 'II. Bölge (-,+)' : px < 0 && py < 0 ? 'III. Bölge (-,-)' : px > 0 && py < 0 ? 'IV. Bölge (+,-)' : 'Eksen Üzerinde';
      onAlgebraChange({
        symbolic: 'A(x, y)  |  X\'e uzaklık = |y|,  Y\'ye uzaklık = |x|',
        substitution: `A(${px}, ${py})  →  |y| = ${Math.abs(py)},  |x| = ${Math.abs(px)}`,
        result: region,
      });
    } else if (mode === 'line') {
      const xInt = m !== 0 ? (-n / m).toFixed(2) : 'Yok (yatay)';
      onAlgebraChange({
        symbolic: 'y = m·x + n',
        substitution: `y = ${m}x ${n >= 0 ? '+' : '-'} ${Math.abs(n)}`,
        result: `y-kesişim: (0, ${n})  •  x-kesişim: (${xInt}, 0)`,
      });
    } else if (mode === 'slope') {
      const dy = by - ay;
      const dx = bx - ax;
      const slopeStr = dx === 0 ? 'Tanımsız (dikey)' : (dy / dx).toFixed(2);
      onAlgebraChange({
        symbolic: 'm = (y₂ - y₁) / (x₂ - x₁) = Δy / Δx',
        substitution: `m = (${by} - (${ay})) / (${bx} - (${ax})) = ${dy} / ${dx}`,
        result: `m = ${slopeStr}`,
      });
    } else if (mode === 'transform') {
      const rx = reflectAxis === 'y' ? -px : px;
      const ry = reflectAxis === 'x' ? -py : py;
      onAlgebraChange({
        symbolic: reflectAxis === 'x' ? "X'e Yansıma: (x, -y)" : "Y'ye Yansıma: (-x, y)",
        substitution: `A(${px}, ${py}) → A'(${rx + shiftX}, ${ry + shiftY})`,
        result: `Öteleme: (${shiftX >= 0 ? '+' : ''}${shiftX}, ${shiftY >= 0 ? '+' : ''}${shiftY})`,
      });
    }
  }, [mode, px, py, m, n, ax, ay, bx, by, reflectAxis, shiftX, shiftY, onAlgebraChange]);

  const pSvg = toSvg(px, py);
  const aSvg = toSvg(ax, ay);
  const bSvg = toSvg(bx, by);
  const rx = reflectAxis === 'y' ? -px : px;
  const ry = reflectAxis === 'x' ? -py : py;
  const tSvg = toSvg(rx + shiftX, ry + shiftY);

  // Doğru çizgisi
  const lineStart = toSvg(-8, m * -8 + n);
  const lineEnd = toSvg(8, m * 8 + n);

  const dy = by - ay;
  const dx = bx - ax;
  const slopeVal = dx === 0 ? '∞' : (dy / dx).toFixed(2);

  return (
    <div className="space-y-2.5">
      <svg
        ref={svgRef}
        viewBox="0 0 320 220"
        onPointerMove={handleMove}
        onPointerUp={() => setDragging(null)}
        onPointerLeave={() => setDragging(null)}
        className={`w-full ${compact ? 'h-48' : 'h-72 sm:h-80'} rounded-xl bg-slate-950/70 border border-indigo-400/20 touch-none select-none`}
      >
        {/* Tam Sayı Izgarası */}
        {Array.from({ length: 15 }, (_, i) => i - 7).map((gx) => (
          <line key={`gx-${gx}`} x1={cx + gx * step} y1={12} x2={cx + gx * step} y2={208} stroke="rgba(148,163,184,0.14)" strokeWidth="1" />
        ))}
        {Array.from({ length: 11 }, (_, i) => i - 5).map((gy) => (
          <line key={`gy-${gy}`} x1={16} y1={cy - gy * step} x2={304} y2={cy - gy * step} stroke="rgba(148,163,184,0.14)" strokeWidth="1" />
        ))}

        {/* Ok uçlu X ve Y eksenleri */}
        <defs>
          <marker id="axisArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8" />
          </marker>
        </defs>
        <line x1="16" y1={cy} x2="304" y2={cy} stroke="#94a3b8" strokeWidth="1.6" markerEnd="url(#axisArrow)" />
        <line x1={cx} y1="208" x2={cx} y2="12" stroke="#94a3b8" strokeWidth="1.6" markerEnd="url(#axisArrow)" />
        <text x="296" y={cy - 6} fill="#cbd5e1" fontSize="10" fontWeight="800">x</text>
        <text x={cx + 7} y="20" fill="#cbd5e1" fontSize="10" fontWeight="800">y</text>
        <text x={cx + 4} y={cy + 11} fill="#94a3b8" fontSize="8.5" fontWeight="700">O(0,0)</text>

        {/* Bölge Etiketleri */}
        <text x="285" y="28" fill="rgba(148,163,184,0.5)" fontSize="11" fontWeight="900">I</text>
        <text x="28" y="28" fill="rgba(148,163,184,0.5)" fontSize="11" fontWeight="900">II</text>
        <text x="26" y="198" fill="rgba(148,163,184,0.5)" fontSize="11" fontWeight="900">III</text>
        <text x="282" y="198" fill="rgba(148,163,184,0.5)" fontSize="11" fontWeight="900">IV</text>

        {mode === 'point' && (
          <>
            <line x1={pSvg.x} y1={pSvg.y} x2={pSvg.x} y2={cy} stroke="#fbbf24" strokeDasharray="4 3" strokeWidth="1.5" />
            <line x1={pSvg.x} y1={pSvg.y} x2={cx} y2={pSvg.y} stroke="#38bdf8" strokeDasharray="4 3" strokeWidth="1.5" />
            <circle
              cx={pSvg.x}
              cy={pSvg.y}
              r="8"
              fill="#34d399"
              stroke="#ffffff"
              strokeWidth="2"
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => { e.stopPropagation(); setDragging('P'); }}
            />
            <text x={pSvg.x + 11} y={pSvg.y - 6} fill="#6ee7b7" fontSize="11" fontWeight="900">A({px}, {py})</text>
          </>
        )}

        {mode === 'line' && (
          <>
            <line x1={lineStart.x} y1={lineStart.y} x2={lineEnd.x} y2={lineEnd.y} stroke="#38bdf8" strokeWidth="2.8" />
            <circle cx={cx} cy={cy - n * step} r="5.5" fill="#fbbf24" stroke="#fff" strokeWidth="1.5" />
            <text x={cx + 8} y={cy - n * step - 4} fill="#fde68a" fontSize="10" fontWeight="800">(0, {n})</text>
            {m !== 0 && (
              <>
                <circle cx={cx + (-n / m) * step} cy={cy} r="5.5" fill="#34d399" stroke="#fff" strokeWidth="1.5" />
                <text x={cx + (-n / m) * step} y={cy + 14} textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800">({(-n / m).toFixed(1)}, 0)</text>
              </>
            )}
          </>
        )}

        {mode === 'slope' && (
          <>
            {/* Doğru uzantısı */}
            {dx !== 0 ? (
              <line
                x1={toSvg(-8, ay + ((by - ay) / dx) * (-8 - ax)).x}
                y1={toSvg(-8, ay + ((by - ay) / dx) * (-8 - ax)).y}
                x2={toSvg(8, ay + ((by - ay) / dx) * (8 - ax)).x}
                y2={toSvg(8, ay + ((by - ay) / dx) * (8 - ax)).y}
                stroke="#38bdf8"
                strokeWidth="2.5"
              />
            ) : (
              <line x1={aSvg.x} y1="12" x2={aSvg.x} y2="208" stroke="#38bdf8" strokeWidth="2.5" />
            )}
            {/* Δy / Δx Dik Üçgeni */}
            <polygon points={`${aSvg.x},${aSvg.y} ${bSvg.x},${aSvg.y} ${bSvg.x},${bSvg.y}`} fill="rgba(251,191,36,0.18)" stroke="#fbbf24" strokeDasharray="4 3" strokeWidth="1.6" />
            <text x={(aSvg.x + bSvg.x) / 2} y={aSvg.y + 13} textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="800">Δx = {dx}</text>
            <text x={bSvg.x + 8} y={(aSvg.y + bSvg.y) / 2 + 3} fill="#34d399" fontSize="10" fontWeight="800">Δy = {dy}</text>
            {/* Sürüklenebilir A ve B Noktaları */}
            <circle cx={aSvg.x} cy={aSvg.y} r="8" fill="#f472b6" stroke="#fff" strokeWidth="2" className="cursor-grab" onPointerDown={(e) => { e.stopPropagation(); setDragging('A'); }} />
            <text x={aSvg.x - 10} y={aSvg.y - 10} fill="#f9a8d4" fontSize="10" fontWeight="900">A({ax},{ay})</text>
            <circle cx={bSvg.x} cy={bSvg.y} r="8" fill="#34d399" stroke="#fff" strokeWidth="2" className="cursor-grab" onPointerDown={(e) => { e.stopPropagation(); setDragging('B'); }} />
            <text x={bSvg.x + 10} y={bSvg.y - 8} fill="#6ee7b7" fontSize="10" fontWeight="900">B({bx},{by})</text>
            <text x="16" y="212" fill="#e0f2fe" fontSize="10" fontWeight="800">m = {dy}/{dx} = {slopeVal} • A ve B noktalarını sürükle</text>
          </>
        )}

        {mode === 'transform' && (
          <>
            <line x1={pSvg.x} y1={pSvg.y} x2={tSvg.x} y2={tSvg.y} stroke="#fbbf24" strokeDasharray="4 3" strokeWidth="1.5" />
            <circle cx={pSvg.x} cy={pSvg.y} r="8" fill="#38bdf8" stroke="#fff" strokeWidth="2" className="cursor-grab" onPointerDown={(e) => { e.stopPropagation(); setDragging('P'); }} />
            <text x={pSvg.x + 10} y={pSvg.y - 6} fill="#7dd3fc" fontSize="10.5" fontWeight="900">A({px},{py})</text>
            <circle cx={tSvg.x} cy={tSvg.y} r="7" fill="#f43f5e" stroke="#fff" strokeWidth="2" />
            <text x={tSvg.x + 10} y={tSvg.y + 12} fill="#fda4af" fontSize="10.5" fontWeight="900">A'({rx + shiftX},{ry + shiftY})</text>
          </>
        )}
      </svg>

      {/* Kontroller */}
      {mode === 'line' && (
        <div className="grid grid-cols-2 gap-2 text-[11px] font-bold text-slate-200">
          <label>
            <div className="flex justify-between"><span>Eğim (m)</span><span className="text-sky-300">{m}</span></div>
            <input type="range" min={-4} max={4} step={0.5} value={m} onChange={(e) => setM(Number(e.target.value))} className="w-full accent-sky-400" />
          </label>
          <label>
            <div className="flex justify-between"><span>Sabit (n)</span><span className="text-amber-300">{n}</span></div>
            <input type="range" min={-4} max={4} step={1} value={n} onChange={(e) => setN(Number(e.target.value))} className="w-full accent-amber-400" />
          </label>
        </div>
      )}

      {mode === 'point' && (
        <div className="grid grid-cols-2 gap-2 text-[11px] font-bold text-slate-200">
          <label>
            <div className="flex justify-between"><span>Apsis (x)</span><span className="text-sky-300">{px}</span></div>
            <input type="range" min={-6} max={6} value={px} onChange={(e) => setPx(Number(e.target.value))} className="w-full accent-sky-400" />
          </label>
          <label>
            <div className="flex justify-between"><span>Ordinat (y)</span><span className="text-emerald-300">{py}</span></div>
            <input type="range" min={-5} max={5} value={py} onChange={(e) => setPy(Number(e.target.value))} className="w-full accent-emerald-400" />
          </label>
        </div>
      )}

      {mode === 'transform' && (
        <div className="space-y-2 text-[11px] font-bold text-slate-200">
          <div className="flex gap-1.5">
            {[{ id: 'x', label: "X'e Yansıma (x, -y)" }, { id: 'y', label: "Y'ye Yansıma (-x, y)" }].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setReflectAxis(item.id)}
                className={`flex-1 rounded-xl py-1.5 border font-extrabold ${
                  reflectAxis === item.id ? 'bg-rose-500 border-rose-400 text-white' : 'bg-white/10 border-white/15 text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label>
              <div className="flex justify-between"><span>Yatay Öteleme (dx)</span><span className="text-sky-300">{shiftX}</span></div>
              <input type="range" min={-3} max={3} value={shiftX} onChange={(e) => setShiftX(Number(e.target.value))} className="w-full accent-sky-400" />
            </label>
            <label>
              <div className="flex justify-between"><span>Dikey Öteleme (dy)</span><span className="text-emerald-300">{shiftY}</span></div>
              <input type="range" min={-3} max={3} value={shiftY} onChange={(e) => setShiftY(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 2. KARE & DİKDÖRTGEN (Birim Kareli 2B Izgara + Sürüklenebilir Köşe)
 * ============================================================================ */
export function RectGrid2D({ config = {}, compact = false, onAlgebraChange }) {
  const isSquare = config.mode === 'square';
  const [a, setA] = useState(config.a || 6);
  const [b, setB] = useState(isSquare ? (config.a || 6) : (config.b || 5));
  const svgRef = useRef(null);
  const [drag, setDrag] = useState(false);

  const cell = 18;
  const x0 = 42;
  const y0 = 26;
  const w = a * cell;
  const h = (isSquare ? a : b) * cell;

  useEffect(() => {
    const bb = isSquare ? a : b;
    onAlgebraChange?.({
      symbolic: isSquare ? 'Çevre = 4a   |   Alan = a²' : 'Çevre = 2(a + b)   |   Alan = a · b',
      substitution: isSquare ? `Ç = 4·${a}   |   A = ${a}·${a}` : `Ç = 2(${a}+${bb})   |   A = ${a}·${bb}`,
      result: `Ç = ${2 * (a + bb)} cm   •   A = ${a * bb} birim²`,
    });
  }, [a, b, isSquare, onAlgebraChange]);

  const handleMove = (e) => {
    if (!drag || !svgRef.current) return;
    const pt = getSvgCoords(svgRef.current, e.clientX, e.clientY);
    const na = Math.max(2, Math.min(11, Math.round((pt.x - x0) / cell)));
    const nb = Math.max(2, Math.min(7, Math.round((pt.y - y0) / cell)));
    setA(isSquare ? Math.min(7, na) : na);
    if (!isSquare) setB(nb);
  };

  return (
    <div className="space-y-2">
      <svg
        ref={svgRef}
        viewBox="0 0 290 185"
        onPointerMove={handleMove}
        onPointerUp={() => setDrag(false)}
        onPointerLeave={() => setDrag(false)}
        className={`w-full ${compact ? 'h-44' : 'h-64'} rounded-xl bg-slate-950/70 border border-indigo-400/20 touch-none select-none`}
      >
        {/* Birim kareler */}
        {Array.from({ length: isSquare ? a : b }, (_, r) =>
          Array.from({ length: a }, (_, c) => (
            <rect
              key={`${r}-${c}`}
              x={x0 + c * cell}
              y={y0 + r * cell}
              width={cell}
              height={cell}
              fill="rgba(56,189,248,0.28)"
              stroke="rgba(125,211,252,0.75)"
              strokeWidth="1"
            />
          ))
        )}
        <rect x={x0} y={y0} width={w} height={h} fill="none" stroke="#34d399" strokeWidth="2.4" />
        <text x={x0 + w / 2} y={y0 - 8} textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="900">a = {a} br</text>
        <text x={x0 - 10} y={y0 + h / 2} textAnchor="end" fill="#6ee7b7" fontSize="11" fontWeight="900">{isSquare ? `a=${a}` : `b=${b}`}</text>
        {/* Sürüklenebilir Köşe Tutamacı */}
        <circle cx={x0 + w} cy={y0 + h} r="8" fill="#fbbf24" stroke="#fff" strokeWidth="2" className="cursor-nwse-resize" onPointerDown={(e) => { e.stopPropagation(); setDrag(true); }} />
        <text x="14" y="176" fill="#cbd5e1" fontSize="10" fontWeight="800">Alan = {a * (isSquare ? a : b)} birim kare • Sarı köşeyi sürükle</text>
      </svg>
      <div className={`grid ${isSquare ? 'grid-cols-1' : 'grid-cols-2'} gap-2 text-[11px] font-bold text-slate-200`}>
        <label>
          <div className="flex justify-between"><span>{isSquare ? 'Kenar (a)' : 'Uzunluk (a)'}</span><span className="text-sky-300">{a} br</span></div>
          <input type="range" min={2} max={isSquare ? 7 : 11} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
        {!isSquare && (
          <label>
            <div className="flex justify-between"><span>Genişlik (b)</span><span className="text-emerald-300">{b} br</span></div>
            <input type="range" min={2} max={7} value={b} onChange={(e) => setB(Number(e.target.value))} className="w-full accent-emerald-400" />
          </label>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. PARALELKENAR ALANI (Sürüklenebilir + Sol Üçgeni Sağa Kaydır İspatı!)
 * ============================================================================ */
export function Parallelogram2D({ config = {}, compact = false, onAlgebraChange }) {
  const [base, setBase] = useState(config.base || 10);
  const [height, setHeight] = useState(config.height || 6);
  const [slideProof, setSlideProof] = useState(false);

  const scale = 14;
  const skew = 38;
  const x0 = 36;
  const yBottom = 148;
  const yTop = yBottom - height * scale;
  const w = base * scale;

  useEffect(() => {
    onAlgebraChange?.({
      symbolic: 'A = a · h_a',
      substitution: `A = ${base} · ${height}`,
      result: `A = ${base * height} cm²`,
      extras: ['Sol dik üçgen kesilip sağa taşındığında aynı alanda bir dikdörtgen oluşur!'],
    });
  }, [base, height, onAlgebraChange]);

  return (
    <div className="space-y-2">
      <svg viewBox="0 0 300 178" className={`w-full ${compact ? 'h-44' : 'h-64'} rounded-xl bg-slate-950/70 border border-indigo-400/20`}>
        {/* Ana gövde (yamuk kısım) */}
        <polygon
          points={`${x0 + skew},${yBottom} ${x0 + w},${yBottom} ${x0 + w + skew},${yTop} ${x0 + skew},${yTop}`}
          fill="rgba(56,189,248,0.34)"
          stroke="#7dd3fc"
          strokeWidth="2"
        />
        {/* Kaydırılan Sol Dik Üçgen (Dikdörtgen İspatı) */}
        <g style={{ transform: `translateX(${slideProof ? w : 0}px)`, transition: 'transform 600ms cubic-bezier(.22,1,.36,1)' }}>
          <polygon
            points={`${x0},${yBottom} ${x0 + skew},${yBottom} ${x0 + skew},${yTop}`}
            fill="rgba(52,211,153,0.52)"
            stroke="#6ee7b7"
            strokeWidth="2"
          />
        </g>
        {/* 90° Dik Yükseklik */}
        <line x1={x0 + skew} y1={yTop} x2={x0 + skew} y2={yBottom} stroke="#fbbf24" strokeDasharray="4 3" strokeWidth="2.2" />
        <rect x={x0 + skew} y={yBottom - 10} width="10" height="10" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
        <text x={x0 + skew + 14} y={(yTop + yBottom) / 2} fill="#fde68a" fontSize="11" fontWeight="900">h = {height}</text>
        <text x={x0 + w / 2} y={yBottom + 18} textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="900">Taban (a) = {base} cm</text>
      </svg>

      <button
        type="button"
        onClick={() => setSlideProof((v) => !v)}
        className={`w-full rounded-xl py-2 px-3 text-xs font-black border transition ${
          slideProof
            ? 'bg-emerald-400 border-emerald-400 text-slate-950'
            : 'bg-white/10 hover:bg-white/20 border-white/15 text-emerald-200'
        }`}
      >
        {slideProof ? '✓ Dikdörtgen İspatı Açık (Geri Al)' : '▶ Sol Üçgeni Sağa Kaydır (Dikdörtgen İspatı)'}
      </button>

      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold text-slate-200">
        <label>
          <div className="flex justify-between"><span>Taban (a)</span><span className="text-sky-300">{base} cm</span></div>
          <input type="range" min={5} max={13} value={base} onChange={(e) => setBase(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
        <label>
          <div className="flex justify-between"><span>Yükseklik (h)</span><span className="text-amber-300">{height} cm</span></div>
          <input type="range" min={3} max={8} value={height} onChange={(e) => setHeight(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. ÜÇGENİN ALANI (Sürüklenebilir Tepe + Hayalet Dikdörtgen/Paralelkenar)
 * ============================================================================ */
export function TriangleArea2D({ config = {}, compact = false, onAlgebraChange }) {
  const [base, setBase] = useState(config.base || 12);
  const [height, setHeight] = useState(config.height || 5);
  const [apexX, setApexX] = useState(115);
  const svgRef = useRef(null);
  const [drag, setDrag] = useState(false);

  const scale = 14;
  const x0 = 40;
  const yBase = 148;
  const w = base * scale;
  const yApex = yBase - height * scale;

  useEffect(() => {
    onAlgebraChange?.({
      symbolic: 'A = (a · h) / 2',
      substitution: `A = (${base} · ${height}) / 2`,
      result: `A = ${((base * height) / 2).toFixed(1)} cm²`,
      extras: [`Hayalet Dikdörtgen Alanı: ${base * height} cm² (Tam 2 katı)`],
    });
  }, [base, height, onAlgebraChange]);

  const handleMove = (e) => {
    if (!drag || !svgRef.current) return;
    const pt = getSvgCoords(svgRef.current, e.clientX, e.clientY);
    setApexX(Math.max(x0 + 10, Math.min(x0 + w - 10, pt.x)));
    const nh = Math.max(3, Math.min(8, Math.round((yBase - pt.y) / scale)));
    setHeight(nh);
  };

  return (
    <div className="space-y-2">
      <svg
        ref={svgRef}
        viewBox="0 0 300 175"
        onPointerMove={handleMove}
        onPointerUp={() => setDrag(false)}
        onPointerLeave={() => setDrag(false)}
        className={`w-full ${compact ? 'h-44' : 'h-64'} rounded-xl bg-slate-950/70 border border-indigo-400/20 touch-none select-none`}
      >
        {/* Hayalet dikdörtgen (2 kat alan) */}
        <rect x={x0} y={yApex} width={w} height={yBase - yApex} fill="rgba(148,163,184,0.08)" stroke="rgba(148,163,184,0.45)" strokeDasharray="5 4" strokeWidth="1.4" />
        {/* Üçgen */}
        <polygon points={`${x0},${yBase} ${x0 + w},${yBase} ${apexX},${yApex}`} fill="rgba(56,189,248,0.38)" stroke="#7dd3fc" strokeWidth="2.2" />
        {/* Kesikli dik yükseklik + 90° */}
        <line x1={apexX} y1={yApex} x2={apexX} y2={yBase} stroke="#fbbf24" strokeDasharray="4 3" strokeWidth="2.2" />
        <rect x={apexX} y={yBase - 10} width="10" height="10" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
        {/* Sürüklenebilir Tepe */}
        <circle cx={apexX} cy={yApex} r="8" fill="#34d399" stroke="#fff" strokeWidth="2" className="cursor-grab" onPointerDown={(e) => { e.stopPropagation(); setDrag(true); }} />
        <text x={apexX + 10} y={(yApex + yBase) / 2} fill="#fde68a" fontSize="11" fontWeight="900">h = {height}</text>
        <text x={x0 + w / 2} y={yBase + 18} textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="900">a = {base} cm • Yeşil tepeyi sürükle</text>
      </svg>
      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold text-slate-200">
        <label>
          <div className="flex justify-between"><span>Taban (a)</span><span className="text-sky-300">{base} cm</span></div>
          <input type="range" min={5} max={15} value={base} onChange={(e) => setBase(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
        <label>
          <div className="flex justify-between"><span>Yükseklik (h)</span><span className="text-amber-300">{height} cm</span></div>
          <input type="range" min={3} max={8} value={height} onChange={(e) => setHeight(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. EŞKENAR DÖRTGEN (e·f/2, Dik Kesişen Köşegenler & 90°)
 * ============================================================================ */
export function Rhombus2D({ config = {}, compact = false, onAlgebraChange }) {
  const [eLen, setELen] = useState(config.e || 10);
  const [fLen, setFLen] = useState(config.f || 8);

  const cx = 150;
  const cy = 90;
  const rx = eLen * 9;
  const ry = fLen * 7.5;

  useEffect(() => {
    onAlgebraChange?.({
      symbolic: 'A = (e · f) / 2',
      substitution: `A = (${eLen} · ${fLen}) / 2`,
      result: `A = ${((eLen * fLen) / 2).toFixed(1)} cm²`,
    });
  }, [eLen, fLen, onAlgebraChange]);

  return (
    <div className="space-y-2">
      <svg viewBox="0 0 300 180" className={`w-full ${compact ? 'h-44' : 'h-64'} rounded-xl bg-slate-950/70 border border-indigo-400/20`}>
        <polygon points={`${cx},${cy - ry} ${cx + rx},${cy} ${cx},${cy + ry} ${cx - rx},${cy}`} fill="rgba(168,85,247,0.34)" stroke="#e9d5ff" strokeWidth="2.2" />
        {/* Köşegenler */}
        <line x1={cx - rx} y1={cy} x2={cx + rx} y2={cy} stroke="#38bdf8" strokeDasharray="4 3" strokeWidth="2" />
        <line x1={cx} y1={cy - ry} x2={cx} y2={cy + ry} stroke="#34d399" strokeDasharray="4 3" strokeWidth="2" />
        <rect x={cx} y={cy - 10} width="10" height="10" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
        <text x={cx + rx / 2} y={cy + 14} textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="900">e = {eLen}</text>
        <text x={cx + 12} y={cy - ry / 2} fill="#6ee7b7" fontSize="11" fontWeight="900">f = {fLen}</text>
      </svg>
      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold text-slate-200">
        <label>
          <div className="flex justify-between"><span>Yatay Köşegen (e)</span><span className="text-sky-300">{eLen} cm</span></div>
          <input type="range" min={4} max={14} value={eLen} onChange={(e) => setELen(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
        <label>
          <div className="flex justify-between"><span>Dikey Köşegen (f)</span><span className="text-emerald-300">{fLen} cm</span></div>
          <input type="range" min={4} max={10} value={fLen} onChange={(e) => setFLen(Number(e.target.value))} className="w-full accent-emerald-400" />
        </label>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. YAMUĞUN ALANI ((a+c)·h/2, Paralel Oklar & 90° Yükseklik)
 * ============================================================================ */
export function Trapezoid2D({ config = {}, compact = false, onAlgebraChange }) {
  const [a, setA] = useState(config.a || 10);
  const [c, setC] = useState(config.c || 6);
  const [h, setH] = useState(config.h || 5);

  const cx = 150;
  const yBot = 146;
  const yTop = yBot - h * 15;
  const wBot = a * 16;
  const wTop = c * 16;

  useEffect(() => {
    onAlgebraChange?.({
      symbolic: 'A = ((a + c) · h) / 2',
      substitution: `A = ((${a} + ${c}) · ${h}) / 2`,
      result: `A = ${(((a + c) * h) / 2).toFixed(1)} cm²`,
    });
  }, [a, c, h, onAlgebraChange]);

  return (
    <div className="space-y-2">
      <svg viewBox="0 0 300 175" className={`w-full ${compact ? 'h-44' : 'h-64'} rounded-xl bg-slate-950/70 border border-indigo-400/20`}>
        <polygon
          points={`${cx - wBot / 2},${yBot} ${cx + wBot / 2},${yBot} ${cx + wTop / 2},${yTop} ${cx - wTop / 2},${yTop}`}
          fill="rgba(16,185,129,0.3)"
          stroke="#6ee7b7"
          strokeWidth="2.2"
        />
        {/* Paralellik okları */}
        <text x={cx} y={yTop + 4} textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="900">»</text>
        <text x={cx} y={yBot + 4} textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="900">»</text>
        {/* Kesikli Dik Yükseklik */}
        <line x1={cx - wTop / 2} y1={yTop} x2={cx - wTop / 2} y2={yBot} stroke="#fbbf24" strokeDasharray="4 3" strokeWidth="2.2" />
        <rect x={cx - wTop / 2} y={yBot - 10} width="10" height="10" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
        <text x={cx - wTop / 2 + 12} y={(yTop + yBot) / 2} fill="#fde68a" fontSize="11" fontWeight="900">h={h}</text>
        <text x={cx} y={yTop - 8} textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="900">Üst Taban (c) = {c}</text>
        <text x={cx} y={yBot + 18} textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="900">Alt Taban (a) = {a}</text>
      </svg>
      <div className="grid grid-cols-3 gap-2 text-[10.5px] font-bold text-slate-200">
        <label><span>Alt (a): {a}</span><input type="range" min={5} max={14} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-emerald-400" /></label>
        <label><span>Üst (c): {c}</span><input type="range" min={3} max={12} value={c} onChange={(e) => setC(Number(e.target.value))} className="w-full accent-sky-400" /></label>
        <label><span>Yük. (h): {h}</span><input type="range" min={3} max={7} value={h} onChange={(e) => setH(Number(e.target.value))} className="w-full accent-amber-400" /></label>
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. AÇI ÇEŞİTLERİ & TÜMLER/BÜTÜNLER/TERS AÇILAR (Sürüklenebilir İletki Kolu)
 * ============================================================================ */
export function AngleProtractor2D({ config = {}, compact = false, onAlgebraChange }) {
  const mode = config.mode || 'types';
  const [angle, setAngle] = useState(config.angle || (mode === 'comp_supp' ? 35 : 125));
  const [subMode, setSubMode] = useState('comp'); // 'comp' | 'supp'
  const svgRef = useRef(null);
  const [drag, setDrag] = useState(false);

  const cx = 150;
  const cy = 128;
  const r = 74;

  const clampedAngle = mode === 'comp_supp'
    ? Math.max(10, Math.min(subMode === 'comp' ? 80 : 170, angle))
    : angle;
  const rad = (clampedAngle * Math.PI) / 180;
  const hx = cx + r * Math.cos(-rad);
  const hy = cy + r * Math.sin(-rad);

  const angleType = clampedAngle < 90 ? 'Dar Açı' : clampedAngle === 90 ? 'Dik Açı (90°)' : clampedAngle < 180 ? 'Geniş Açı' : clampedAngle === 180 ? 'Doğru Açı (180°)' : clampedAngle === 360 ? 'Tam Açı (360°)' : 'Refleks Açı';

  useEffect(() => {
    if (mode === 'comp_supp') {
      const target = subMode === 'comp' ? 90 : 180;
      onAlgebraChange?.({
        symbolic: subMode === 'comp' ? 'Tümler: α + β = 90°' : 'Bütünler: α + β = 180°',
        substitution: `${clampedAngle}° + β = ${target}°`,
        result: `β = ${target - clampedAngle}°`,
      });
    } else {
      onAlgebraChange?.({
        symbolic: 'Dar < 90° | Dik = 90° | Geniş (90°–180°) | Doğru = 180°',
        substitution: `Ölçülen Açı: α = ${clampedAngle}°`,
        result: angleType,
      });
    }
  }, [clampedAngle, mode, subMode, angleType, onAlgebraChange]);

  const handleMove = (e) => {
    if (!drag || !svgRef.current) return;
    const pt = getSvgCoords(svgRef.current, e.clientX, e.clientY);
    let deg = Math.round((-Math.atan2(pt.y - cy, pt.x - cx) * 180) / Math.PI);
    if (deg < 0) deg += 360;
    if (mode === 'comp_supp') deg = Math.max(10, Math.min(subMode === 'comp' ? 80 : 170, deg));
    setAngle(deg);
  };

  const arcR = 34;
  const arcX = cx + arcR * Math.cos(-rad);
  const arcY = cy + arcR * Math.sin(-rad);
  const largeArc = clampedAngle > 180 ? 1 : 0;

  return (
    <div className="space-y-2">
      {mode === 'comp_supp' && (
        <div className="flex gap-1.5 text-xs font-extrabold">
          <button type="button" onClick={() => setSubMode('comp')} className={`flex-1 rounded-xl py-1.5 border ${subMode === 'comp' ? 'bg-sky-500 border-sky-400 text-slate-950' : 'bg-white/10 border-white/15 text-slate-200'}`}>
            Tümler (90°)
          </button>
          <button type="button" onClick={() => setSubMode('supp')} className={`flex-1 rounded-xl py-1.5 border ${subMode === 'supp' ? 'bg-emerald-400 border-emerald-400 text-slate-950' : 'bg-white/10 border-white/15 text-slate-200'}`}>
            Bütünler (180°)
          </button>
        </div>
      )}

      <svg
        ref={svgRef}
        viewBox="0 0 300 175"
        onPointerMove={handleMove}
        onPointerUp={() => setDrag(false)}
        onPointerLeave={() => setDrag(false)}
        className={`w-full ${compact ? 'h-44' : 'h-64'} rounded-xl bg-slate-950/70 border border-indigo-400/20 touch-none select-none`}
      >
        {/* İletki arka yay */}
        <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="rgba(148,163,184,0.25)" strokeDasharray="3 3" strokeWidth="1.5" />
        {/* Sabit Taban Kolu */}
        <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#94a3b8" strokeWidth="2.5" />
        {mode === 'comp_supp' && subMode === 'comp' && (
          <line x1={cx} y1={cy} x2={cx} y2={cy - r} stroke="#fbbf24" strokeDasharray="4 3" strokeWidth="2" />
        )}
        {mode === 'comp_supp' && subMode === 'supp' && (
          <line x1={cx} y1={cy} x2={cx - r} y2={cy} stroke="#fbbf24" strokeDasharray="4 3" strokeWidth="2" />
        )}

        {/* Açı Yayı */}
        <path
          d={`M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${arcX} ${arcY}`}
          fill="none"
          stroke="#38bdf8"
          strokeWidth="3"
        />

        {/* Hareketli Açı Kolu */}
        <line x1={cx} y1={cy} x2={hx} y2={hy} stroke="#34d399" strokeWidth="3" />
        <circle cx={hx} cy={hy} r="8" fill="#fbbf24" stroke="#fff" strokeWidth="2" className="cursor-grab" onPointerDown={(e) => { e.stopPropagation(); setDrag(true); }} />

        <text x="14" y="22" fill="#e0f2fe" fontSize="11" fontWeight="900">
          {mode === 'comp_supp'
            ? `α = ${clampedAngle}° • ${subMode === 'comp' ? 'Tümleri' : 'Bütünleri'} β = ${(subMode === 'comp' ? 90 : 180) - clampedAngle}°`
            : `α = ${clampedAngle}° • ${angleType}`}
        </text>
        <text x="14" y="166" fill="#94a3b8" fontSize="9.5" fontWeight="700">Sarı tutamacı sürükleyerek açıyı değiştir</text>
      </svg>

      <label className="block text-[11px] font-bold text-slate-200">
        <div className="flex justify-between">
          <span>Açı Ölçüsü (α)</span>
          <span className="text-sky-300">{clampedAngle}°</span>
        </div>
        <input
          type="range"
          min={mode === 'comp_supp' ? 10 : 5}
          max={mode === 'comp_supp' ? (subMode === 'comp' ? 80 : 170) : 360}
          value={clampedAngle}
          onChange={(e) => setAngle(Number(e.target.value))}
          className="w-full accent-sky-400"
        />
      </label>
    </div>
  );
}

/* ============================================================================
 * 8. DAİRE / ÇEMBER / YAY UZUNLUĞU / DİLİM (Gerçek r Ölçeklemesi + Sürüklenebilir Uç)
 * ============================================================================ */
export function Circle2D({ config = {}, compact = false, onAlgebraChange }) {
  const mode = config.mode || 'sector';
  const [r, setR] = useState(config.r || 5);
  const [angle, setAngle] = useState(config.angle || (mode === 'circumference' || mode === 'area' ? 360 : 90));
  const svgRef = useRef(null);
  const [drag, setDrag] = useState(false);

  const cx = 150;
  const cy = 92;
  const pxR = 16 + r * 9.5; // r değiştikçe daire GERÇEKTEN büyür/küçülür!
  const effAngle = mode === 'circumference' || mode === 'area' ? 360 : angle;
  const rad = (effAngle * Math.PI) / 180;
  const ex = cx + pxR * Math.cos(-rad);
  const ey = cy + pxR * Math.sin(-rad);
  const largeArc = effAngle > 180 ? 1 : 0;

  useEffect(() => {
    const pi = 3;
    if (mode === 'circumference') {
      onAlgebraChange?.({ symbolic: 'C = 2 · π · r  (π=3)', substitution: `C = 2 · 3 · ${r}`, result: `C = ${2 * pi * r} cm` });
    } else if (mode === 'area') {
      onAlgebraChange?.({ symbolic: 'A = π · r²  (π=3)', substitution: `A = 3 · ${r}²`, result: `A = ${pi * r * r} cm²` });
    } else if (mode === 'arc') {
      onAlgebraChange?.({
        symbolic: 'Yay = 2πr · (α / 360°)',
        substitution: `Yay = 2·3·${r} · (${effAngle}° / 360°)`,
        result: `Yay = ${((2 * pi * r * effAngle) / 360).toFixed(2)} cm`,
      });
    } else {
      onAlgebraChange?.({
        symbolic: 'A_dilim = πr² · (α / 360°)',
        substitution: `A = 3·${r}² · (${effAngle}° / 360°)`,
        result: `A = ${((pi * r * r * effAngle) / 360).toFixed(2)} cm²`,
      });
    }
  }, [r, effAngle, mode, onAlgebraChange]);

  const handleMove = (e) => {
    if (!drag || !svgRef.current) return;
    const pt = getSvgCoords(svgRef.current, e.clientX, e.clientY);
    const dist = Math.hypot(pt.x - cx, pt.y - cy);
    const nr = Math.max(2, Math.min(7, Math.round((dist - 16) / 9.5)));
    setR(nr);
    if (mode !== 'circumference' && mode !== 'area') {
      let deg = Math.round((-Math.atan2(pt.y - cy, pt.x - cx) * 180) / Math.PI);
      if (deg <= 0) deg += 360;
      setAngle(Math.max(15, Math.min(350, deg)));
    }
  };

  return (
    <div className="space-y-2">
      <svg
        ref={svgRef}
        viewBox="0 0 300 185"
        onPointerMove={handleMove}
        onPointerUp={() => setDrag(false)}
        onPointerLeave={() => setDrag(false)}
        className={`w-full ${compact ? 'h-44' : 'h-64'} rounded-xl bg-slate-950/70 border border-indigo-400/20 touch-none select-none`}
      >
        <circle
          cx={cx}
          cy={cy}
          r={pxR}
          fill={mode === 'area' ? 'rgba(56,189,248,0.34)' : 'rgba(148,163,184,0.08)'}
          stroke={mode === 'circumference' ? '#38bdf8' : 'rgba(148,163,184,0.4)'}
          strokeWidth={mode === 'circumference' ? 3.5 : 1.6}
        />

        {/* Daire dilimi (yalnızca sector veya central modunda dolu) */}
        {(mode === 'sector' || mode === 'central') && effAngle < 360 && (
          <path
            d={`M ${cx} ${cy} L ${cx + pxR} ${cy} A ${pxR} ${pxR} 0 ${largeArc} 0 ${ex} ${ey} Z`}
            fill="rgba(56,189,248,0.38)"
            stroke="#7dd3fc"
            strokeWidth="2"
          />
        )}

        {/* Yay Uzunluğu modunda YALNIZCA dış yay vurgulu */}
        {mode === 'arc' && (
          <>
            <line x1={cx} y1={cy} x2={cx + pxR} y2={cy} stroke="rgba(148,163,184,0.5)" strokeDasharray="3 3" strokeWidth="1.5" />
            <line x1={cx} y1={cy} x2={ex} y2={ey} stroke="rgba(148,163,184,0.5)" strokeDasharray="3 3" strokeWidth="1.5" />
            <path
              d={`M ${cx + pxR} ${cy} A ${pxR} ${pxR} 0 ${largeArc} 0 ${ex} ${ey}`}
              fill="none"
              stroke="#fbbf24"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </>
        )}

        {/* Yarıçap çizgisi ve sürüklenebilir tutamaç */}
        <line x1={cx} y1={cy} x2={mode === 'circumference' || mode === 'area' ? cx + pxR : ex} y2={mode === 'circumference' || mode === 'area' ? cy : ey} stroke="#34d399" strokeWidth="2.4" />
        <circle
          cx={mode === 'circumference' || mode === 'area' ? cx + pxR : ex}
          cy={mode === 'circumference' || mode === 'area' ? cy : ey}
          r="8"
          fill="#fbbf24"
          stroke="#fff"
          strokeWidth="2"
          className="cursor-grab"
          onPointerDown={(e) => { e.stopPropagation(); setDrag(true); }}
        />
        <text x="14" y="20" fill="#e0f2fe" fontSize="11" fontWeight="900">
          r = {r} cm{mode !== 'circumference' && mode !== 'area' ? ` • α = ${effAngle}°` : ''}
        </text>
      </svg>

      <div className={`grid ${mode === 'circumference' || mode === 'area' ? 'grid-cols-1' : 'grid-cols-2'} gap-2 text-[11px] font-bold text-slate-200`}>
        <label>
          <div className="flex justify-between"><span>Yarıçap (r)</span><span className="text-emerald-300">{r} cm</span></div>
          <input type="range" min={2} max={7} value={r} onChange={(e) => setR(Number(e.target.value))} className="w-full accent-emerald-400" />
        </label>
        {mode !== 'circumference' && mode !== 'area' && (
          <label>
            <div className="flex justify-between"><span>Merkez Açı (α)</span><span className="text-amber-300">{angle}°</span></div>
            <input type="range" min={15} max={350} step={5} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-amber-400" />
          </label>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 9. ÜÇGEN İÇ AÇILARI / ÇEŞİTLERİ / ÜÇGEN EŞİTSİZLİĞİ
 * ============================================================================ */
export function TriangleAngles2D({ config = {}, compact = false, onAlgebraChange }) {
  const mode = config.mode || 'sum';
  const [a1, setA1] = useState(config.a1 || 50);
  const [a2, setA2] = useState(config.a2 || 70);
  const [bSide, setBSide] = useState(config.b || 5);
  const [cSide, setCSide] = useState(config.c || 9);
  const [aSide, setASide] = useState(config.a || 10);

  const a3 = Math.max(10, 180 - a1 - a2);

  useEffect(() => {
    if (mode === 'inequality') {
      const minV = Math.abs(bSide - cSide);
      const maxV = bSide + cSide;
      const valid = aSide > minV && aSide < maxV;
      onAlgebraChange?.({
        symbolic: '|b - c| < a < b + c',
        substitution: `${minV} < ${aSide} < ${maxV}`,
        result: valid ? 'Geçerli Üçgen ✓' : 'Üçgen Oluşmaz ✗',
      });
    } else {
      const kind = a1 === a2 && a2 === a3 ? 'Eşkenar Üçgen' : a1 === a2 || a2 === a3 || a1 === a3 ? 'İkizkenar Üçgen' : 'Çeşitkenar Üçgen';
      onAlgebraChange?.({
        symbolic: 'A + B + C = 180°',
        substitution: `${a1}° + ${a2}° + ${a3}°`,
        result: `180° • ${kind}`,
      });
    }
  }, [mode, a1, a2, a3, bSide, cSide, aSide, onAlgebraChange]);

  if (mode === 'inequality') {
    const minV = Math.abs(bSide - cSide);
    const maxV = bSide + cSide;
    const valid = aSide > minV && aSide < maxV;
    return (
      <div className="space-y-2">
        <div className="rounded-xl bg-slate-950/70 border border-indigo-400/20 p-4 text-center space-y-2">
          <div className="text-xs font-bold text-slate-300">Aralık: |{bSide} - {cSide}| &lt; a &lt; {bSide} + {cSide}</div>
          <div className="text-lg font-black text-sky-300">{minV} &lt; a &lt; {maxV}</div>
          <div className={`inline-block rounded-full px-3 py-1 text-xs font-black ${valid ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40' : 'bg-rose-500/25 text-rose-300 border border-rose-400/40'}`}>
            a = {aSide} cm → {valid ? 'Üçgen Çizilebilir ✓' : 'Üçgen Oluşmaz ✗'}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-[10.5px] font-bold text-slate-200">
          <label><span>b: {bSide}</span><input type="range" min={2} max={12} value={bSide} onChange={(e) => setBSide(Number(e.target.value))} className="w-full accent-sky-400" /></label>
          <label><span>c: {cSide}</span><input type="range" min={2} max={12} value={cSide} onChange={(e) => setCSide(Number(e.target.value))} className="w-full accent-emerald-400" /></label>
          <label><span>a: {aSide}</span><input type="range" min={1} max={22} value={aSide} onChange={(e) => setASide(Number(e.target.value))} className="w-full accent-amber-400" /></label>
        </div>
      </div>
    );
  }

  // Dinamik üçgen köşeleri (a1 ve a2'ye göre)
  const rad1 = (a1 * Math.PI) / 180;
  const rad2 = (a2 * Math.PI) / 180;
  const basePx = 190;
  const xA = 55;
  const yA = 148;
  const xB = xA + basePx;
  const yB = 148;
  const sinC = Math.sin(((a1 + a2) * Math.PI) / 180);
  const sideAC = Math.min(130, (basePx * Math.sin(rad2)) / Math.max(0.2, sinC));
  const xC = Math.max(40, Math.min(260, xA + sideAC * Math.cos(rad1)));
  const yC = Math.max(24, yA - sideAC * Math.sin(rad1));

  return (
    <div className="space-y-2">
      <svg viewBox="0 0 300 172" className={`w-full ${compact ? 'h-40' : 'h-56'} rounded-xl bg-slate-950/70 border border-indigo-400/20`}>
        <polygon points={`${xA},${yA} ${xB},${yB} ${xC},${yC}`} fill="rgba(56,189,248,0.3)" stroke="#7dd3fc" strokeWidth="2.2" />
        <text x={xA + 14} y={yA - 8} fill="#7dd3fc" fontSize="11" fontWeight="900">{a1}°</text>
        <text x={xB - 30} y={yB - 8} fill="#6ee7b7" fontSize="11" fontWeight="900">{a2}°</text>
        <text x={xC} y={yC + 18} textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="900">{a3}°</text>
      </svg>
      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold text-slate-200">
        <label>
          <div className="flex justify-between"><span>A Açısı</span><span className="text-sky-300">{a1}°</span></div>
          <input type="range" min={20} max={130} value={a1} onChange={(e) => { const v = Number(e.target.value); setA1(Math.min(v, 165 - a2)); }} className="w-full accent-sky-400" />
        </label>
        <label>
          <div className="flex justify-between"><span>B Açısı</span><span className="text-emerald-300">{a2}°</span></div>
          <input type="range" min={20} max={130} value={a2} onChange={(e) => { const v = Number(e.target.value); setA2(Math.min(v, 165 - a1)); }} className="w-full accent-emerald-400" />
        </label>
      </div>
    </div>
  );
}

/* ============================================================================
 * 10. ÇOKGENLER, PARALEL DOĞRULAR (Z-U-M), PİSAGOR, BENZERLİK
 * ============================================================================ */
export function Polygon2D({ config = {}, compact = false, onAlgebraChange }) {
  const [n, setN] = useState(config.n || 6);
  const cx = 150;
  const cy = 90;
  const r = 64;
  const pts = Array.from({ length: n }, (_, i) => {
    const ang = (i * 2 * Math.PI) / n - Math.PI / 2;
    return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
  });

  useEffect(() => {
    const innerSum = (n - 2) * 180;
    const extOne = 360 / n;
    const diagTotal = (n * (n - 3)) / 2;
    onAlgebraChange?.({
      symbolic: 'İç Toplam = (n-2)·180°  |  Dış Açı = 360°/n',
      substitution: `n = ${n} → (${n}-2)·180° = ${innerSum}°`,
      result: `1 Dış = ${extOne.toFixed(1)}° • Köşegen = ${diagTotal}`,
    });
  }, [n, onAlgebraChange]);

  return (
    <div className="space-y-2">
      <svg viewBox="0 0 300 180" className={`w-full ${compact ? 'h-40' : 'h-60'} rounded-xl bg-slate-950/70 border border-indigo-400/20`}>
        <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="rgba(99,102,241,0.3)" stroke="#a5b4fc" strokeWidth="2.2" />
        {config.showAllDiagonals
          ? pts.map((p1, i) => pts.slice(i + 2).map((p2, j) => (i === 0 && i + j + 2 === n - 1 ? null : (
              <line key={`${i}-${j}`} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke="rgba(251,191,36,0.55)" strokeWidth="1.3" />
            ))))
          : pts.slice(2, n - 1).map((p, i) => (
              <line key={i} x1={pts[0][0]} y1={pts[0][1]} x2={p[0]} y2={p[1]} stroke="#fbbf24" strokeDasharray="4 3" strokeWidth="1.5" />
            ))}
        <text x="14" y="20" fill="#e0f2fe" fontSize="11" fontWeight="900">n = {n} • İç Toplam = {(n - 2) * 180}°</text>
      </svg>
      <label className="block text-[11px] font-bold text-slate-200">
        <div className="flex justify-between"><span>Kenar Sayısı (n)</span><span className="text-indigo-300">{n} gen</span></div>
        <input type="range" min={3} max={10} value={n} onChange={(e) => setN(Number(e.target.value))} className="w-full accent-indigo-400" />
      </label>
    </div>
  );
}

export function ParallelLines2D({ config = {}, compact = false, onAlgebraChange }) {
  const [rule, setRule] = useState(config.rule || 'Z');
  const [angle, setAngle] = useState(config.angle || 55);

  useEffect(() => {
    const res = rule === 'Z' ? `b = ${angle}°` : rule === 'U' ? `b = ${180 - angle}°` : `x = ${angle}° + 40° = ${angle + 40}°`;
    onAlgebraChange?.({
      symbolic: rule === 'Z' ? 'Z Kuralı: a = b' : rule === 'U' ? 'U Kuralı: a + b = 180°' : 'M Kuralı: x = a + b',
      substitution: `a = ${angle}°`,
      result: res,
    });
  }, [rule, angle, onAlgebraChange]);

  return (
    <div className="space-y-2">
      <div className="flex gap-1.5 text-xs font-black">
        {['Z', 'U', 'M'].map((r) => (
          <button key={r} type="button" onClick={() => setRule(r)} className={`flex-1 rounded-xl py-1.5 border ${rule === r ? 'bg-amber-400 border-amber-400 text-slate-950' : 'bg-white/10 border-white/15 text-slate-200'}`}>
            {r} Kuralı
          </button>
        ))}
      </div>
      <svg viewBox="0 0 300 155" className={`w-full ${compact ? 'h-36' : 'h-52'} rounded-xl bg-slate-950/70 border border-indigo-400/20`}>
        <line x1="25" y1="38" x2="275" y2="38" stroke="#38bdf8" strokeWidth="2.5" />
        <line x1="25" y1="122" x2="275" y2="122" stroke="#38bdf8" strokeWidth="2.5" />
        {rule === 'M' ? (
          <>
            <polyline points="80,38 175,80 85,122" fill="none" stroke="#fbbf24" strokeWidth="3" />
            <text x="110" y="54" fill="#fde68a" fontSize="11" fontWeight="900">{angle}°</text>
            <text x="112" y="114" fill="#6ee7b7" fontSize="11" fontWeight="900">40°</text>
            <text x="184" y="84" fill="#f472b6" fontSize="12" fontWeight="900">x = {angle + 40}°</text>
          </>
        ) : (
          <>
            <line x1="95" y1="38" x2="205" y2="122" stroke="#fbbf24" strokeWidth="3" />
            <text x="122" y="54" fill="#fde68a" fontSize="11" fontWeight="900">a = {angle}°</text>
            <text x={rule === 'Z' ? 156 : 196} y="114" fill="#6ee7b7" fontSize="11" fontWeight="900">
              b = {rule === 'Z' ? angle : 180 - angle}°
            </text>
          </>
        )}
      </svg>
      <label className="block text-[11px] font-bold text-slate-200">
        <div className="flex justify-between"><span>Üst Açı (a)</span><span className="text-amber-300">{angle}°</span></div>
        <input type="range" min={25} max={80} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-amber-400" />
      </label>
    </div>
  );
}

export function Pythagoras2D({ config = {}, compact = false, onAlgebraChange }) {
  const [a, setA] = useState(config.a || 3);
  const [b, setB] = useState(config.b || 4);
  const c = Math.hypot(a, b);

  useEffect(() => {
    onAlgebraChange?.({
      symbolic: 'a² + b² = c²',
      substitution: `${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b}`,
      result: `c = √${a * a + b * b} = ${Number.isInteger(c) ? c : c.toFixed(2)}`,
    });
  }, [a, b, c, onAlgebraChange]);

  const scale = Math.min(11, 86 / Math.max(a, b));
  const aw = a * scale;
  const bh = b * scale;
  const x0 = 115;
  const y0 = 112;

  return (
    <div className="space-y-2">
      <div className="flex gap-1 text-[10.5px] font-black">
        {[[3, 4], [5, 12], [8, 15], [6, 8]].map(([pa, pb]) => (
          <button key={`${pa}-${pb}`} type="button" onClick={() => { setA(pa); setB(pb); }} className="flex-1 rounded-lg bg-white/10 hover:bg-white/20 py-1 text-slate-200">
            {pa}-{pb}-{Math.hypot(pa, pb)}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 300 175" className={`w-full ${compact ? 'h-40' : 'h-60'} rounded-xl bg-slate-950/70 border border-indigo-400/20`}>
        {/* a² ve b² kareleri */}
        <rect x={x0} y={y0} width={aw} height={aw} fill="rgba(56,189,248,0.28)" stroke="#7dd3fc" strokeWidth="1.5" />
        <rect x={x0 - bh} y={y0 - bh} width={bh} height={bh} fill="rgba(52,211,153,0.28)" stroke="#6ee7b7" strokeWidth="1.5" />
        {/* Dik üçgen */}
        <polygon points={`${x0},${y0} ${x0 + aw},${y0} ${x0},${y0 - bh}`} fill="rgba(251,191,36,0.34)" stroke="#fde68a" strokeWidth="2.2" />
        <rect x={x0} y={y0 - 9} width="9" height="9" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
        <text x={x0 + aw / 2} y={y0 + aw / 2 + 4} textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="900">a²={a * a}</text>
        <text x={x0 - bh / 2} y={y0 - bh / 2 + 4} textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="900">b²={b * b}</text>
        <text x={x0 + aw / 2 + 12} y={y0 - bh / 2} fill="#fde68a" fontSize="11" fontWeight="900">c={Number.isInteger(c) ? c : c.toFixed(1)}</text>
      </svg>
      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold text-slate-200">
        <label><span>Dik Kenar (a): {a}</span><input type="range" min={2} max={12} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-sky-400" /></label>
        <label><span>Dik Kenar (b): {b}</span><input type="range" min={2} max={15} value={b} onChange={(e) => setB(Number(e.target.value))} className="w-full accent-emerald-400" /></label>
      </div>
    </div>
  );
}

export function Similarity2D({ config = {}, compact = false, onAlgebraChange }) {
  const [k, setK] = useState(config.k || 2);

  useEffect(() => {
    onAlgebraChange?.({
      symbolic: 'Çevre Oranı = k   |   Alan Oranı = k²',
      substitution: `k = ${k} → k² = ${(k * k).toFixed(2)}`,
      result: `Çevre ${k} kat, Alan ${(k * k).toFixed(2)} kat büyür`,
    });
  }, [k, onAlgebraChange]);

  const s1 = 36;
  const s2 = s1 * k;

  return (
    <div className="space-y-2">
      <svg viewBox="0 0 300 165" className={`w-full ${compact ? 'h-40' : 'h-56'} rounded-xl bg-slate-950/70 border border-indigo-400/20`}>
        <polygon points={`32,140 ${32 + s1},140 32,${140 - s1}`} fill="rgba(56,189,248,0.35)" stroke="#7dd3fc" strokeWidth="2" />
        <text x={32 + s1 / 2} y="155" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="800">1 br</text>
        <polygon points={`130,140 ${130 + s2},140 130,${140 - s2}`} fill="rgba(52,211,153,0.35)" stroke="#6ee7b7" strokeWidth="2" />
        <text x={130 + s2 / 2} y="155" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="800">{k} br (Alan: {(k * k).toFixed(1)}×)</text>
      </svg>
      <label className="block text-[11px] font-bold text-slate-200">
        <div className="flex justify-between"><span>Benzerlik Oranı (k)</span><span className="text-emerald-300">k = {k} • k² = {(k * k).toFixed(2)}</span></div>
        <input type="range" min={1} max={3} step={0.5} value={k} onChange={(e) => setK(Number(e.target.value))} className="w-full accent-emerald-400" />
      </label>
    </div>
  );
}

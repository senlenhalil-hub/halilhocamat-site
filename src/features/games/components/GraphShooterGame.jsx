import React, { useMemo, useState } from 'react';
import GameFeedbackCard from './GameFeedbackCard';

const SIZE = 260;
const RANGE = 6;

function toSvgX(x) {
  return SIZE / 2 + (x / RANGE) * (SIZE / 2 - 16);
}
function toSvgY(y) {
  return SIZE / 2 - (y / RANGE) * (SIZE / 2 - 16);
}

export default function GraphShooterGame({ question, onAnswer, onContinue, isLast }) {
  const isParabola = question.mode === 'parabola';
  const [paramA, setParamA] = useState(1); // m (doğru) veya a (parabol)
  const [paramB, setParamB] = useState(0); // b (doğru) veya c (parabol)
  const [submitted, setSubmitted] = useState(false);

  const isHit = useMemo(() => {
    if (isParabola) {
      return paramA === question.targetA && paramB === question.targetB;
    }
    return paramA === question.targetM && paramB === question.targetB;
  }, [isParabola, paramA, paramB, question]);

  const pathD = useMemo(() => {
    const pts = [];
    for (let x = -RANGE; x <= RANGE; x += 0.25) {
      const y = isParabola ? paramA * x * x + paramB : paramA * x + paramB;
      if (y >= -RANGE - 1 && y <= RANGE + 1) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'}${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  }, [isParabola, paramA, paramB]);

  const handleConfirm = () => {
    if (submitted) return;
    setSubmitted(true);
    const userEq = isParabola
      ? `y = ${paramA}x² + ${paramB}`
      : `y = ${paramA}x + ${paramB}`;
    onAnswer?.(isHit, userEq);
  };

  const correctEq = isParabola
    ? `y = ${question.targetA}x² ${question.targetB >= 0 ? `+ ${question.targetB}` : `− ${Math.abs(question.targetB)}`}`
    : `y = ${question.targetM}x ${question.targetB >= 0 ? `+ ${question.targetB}` : `− ${Math.abs(question.targetB)}`}`;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-center space-y-1">
        <div className="text-[11px] font-extrabold text-indigo-600 uppercase tracking-wide">
          Grafik Nişancısı • {isParabola ? 'Parabol Modu' : 'Doğrusal Denklem'}
        </div>
        <div className="text-sm font-black text-slate-900">{question.prompt}</div>
        <div className="inline-block rounded-xl bg-indigo-600 text-white px-3 py-1 text-xs font-mono font-black">
          {isParabola
            ? `Senin Grafiğin: y = ${paramA}x² ${paramB >= 0 ? `+ ${paramB}` : `− ${Math.abs(paramB)}`}`
            : `Senin Doğrun: y = ${paramA}x ${paramB >= 0 ? `+ ${paramB}` : `− ${Math.abs(paramB)}`}`}
        </div>
      </div>

      {/* SVG Koordinat Düzlemi */}
      <div className="rounded-2xl bg-white border border-slate-200 p-3 flex justify-center">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-60 h-60 overflow-hidden rounded-xl bg-slate-50 border border-slate-200">
          {/* Izgara */}
          {Array.from({ length: RANGE * 2 + 1 }, (_, idx) => {
            const v = -RANGE + idx;
            const px = toSvgX(v);
            const py = toSvgY(v);
            return (
              <g key={v}>
                <line x1={px} y1="8" x2={px} y2={SIZE - 8} stroke={v === 0 ? '#334155' : '#e2e8f0'} strokeWidth={v === 0 ? '1.8' : '1'} />
                <line x1="8" y1={py} x2={SIZE - 8} y2={py} stroke={v === 0 ? '#334155' : '#e2e8f0'} strokeWidth={v === 0 ? '1.8' : '1'} />
              </g>
            );
          })}

          {/* Kullanıcının eğrisi/doğrusu */}
          {pathD && (
            <path
              d={pathD}
              fill="none"
              stroke={submitted ? (isHit ? '#10b981' : '#e11d48') : '#4f46e5'}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          )}

          {/* Hedef noktalar */}
          {question.points.map((p, idx) => (
            <g key={`${p.x}-${p.y}-${idx}`}>
              <circle
                cx={toSvgX(p.x)}
                cy={toSvgY(p.y)}
                r="6"
                fill="#f59e0b"
                stroke="#ffffff"
                strokeWidth="2"
              />
              <text
                x={toSvgX(p.x) + 8}
                y={toSvgY(p.y) - 6}
                fontSize="10"
                fontWeight="800"
                fill="#0f172a"
              >
                ({p.x},{p.y})
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Kaydırıcılar */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        <div>
          <div className="flex justify-between text-xs font-bold text-slate-700">
            <span>{isParabola ? 'Baş Katsayı (a)' : 'Eğim (m)'}</span>
            <span className="font-black text-indigo-700">{paramA}</span>
          </div>
          <input
            type="range"
            min={question.aMin}
            max={question.aMax}
            step="1"
            disabled={submitted}
            value={paramA}
            onChange={(e) => setParamA(Number(e.target.value))}
            className="w-full h-11 accent-indigo-600 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs font-bold text-slate-700">
            <span>{isParabola ? 'Sabit Terim (c)' : 'Sabit Terim (b)'}</span>
            <span className="font-black text-indigo-700">{paramB}</span>
          </div>
          <input
            type="range"
            min={question.bMin}
            max={question.bMax}
            step="1"
            disabled={submitted}
            value={paramB}
            onChange={(e) => setParamB(Number(e.target.value))}
            className="w-full h-11 accent-indigo-600 cursor-pointer"
          />
        </div>

        {!submitted && (
          <button
            type="button"
            onClick={handleConfirm}
            className="w-full min-h-[46px] rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm active:scale-[0.98] transition"
          >
            Ateşle & Kontrol Et
          </button>
        )}
      </div>

      {submitted && (
        <GameFeedbackCard
          isCorrect={isHit}
          correctAnswer={correctEq}
          why={question.why}
          onContinue={() => {
            setSubmitted(false);
            setParamA(1);
            setParamB(0);
            onContinue?.();
          }}
          isLast={isLast}
        />
      )}
    </div>
  );
}

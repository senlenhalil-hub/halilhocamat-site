import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import GameFeedbackCard from './GameFeedbackCard';

export default function TargetNumberGame({ question, onAnswer, onContinue, isLast }) {
  const [pool, setPool] = useState(() =>
    question.cards.map((val, idx) => ({ id: `c-${idx}`, val }))
  );
  const [firstId, setFirstId] = useState(null);
  const [op, setOp] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [doneState, setDoneState] = useState(null); // { isCorrect: boolean, userText: string }

  const ops = question.grade === 3 ? ['+', '-', '*'] : ['+', '-', '*', '/'];

  const handleReset = () => {
    setPool(question.cards.map((val, idx) => ({ id: `c-${idx}`, val })));
    setFirstId(null);
    setOp(null);
    setErrorMsg('');
  };

  const handleCardTap = (card) => {
    if (doneState) return;
    setErrorMsg('');

    if (!firstId) {
      setFirstId(card.id);
      return;
    }
    if (firstId === card.id) {
      setFirstId(null);
      setOp(null);
      return;
    }
    if (!op) {
      setFirstId(card.id);
      return;
    }

    const firstCard = pool.find((c) => c.id === firstId);
    if (!firstCard) return;

    const a = firstCard.val;
    const b = card.val;
    let result = null;
    if (op === '+') result = a + b;
    else if (op === '-') {
      result = a - b;
      if (!question.allowNegative && result < 0) {
        setErrorMsg('Bu sınıfta ara sonuç negatif olamaz. Önce büyük sayıyı seç!');
        setFirstId(null);
        setOp(null);
        return;
      }
    } else if (op === '*') {
      result = a * b;
    } else if (op === '/') {
      if (b === 0 || a % b !== 0) {
        setErrorMsg('Bölme işlemi tam sayı sonuç vermelidir.');
        setFirstId(null);
        setOp(null);
        return;
      }
      result = a / b;
    }

    const nextPool = pool
      .filter((c) => c.id !== firstCard.id && c.id !== card.id)
      .concat({ id: `r-${Date.now()}-${Math.random()}`, val: result });

    setPool(nextPool);
    setFirstId(null);
    setOp(null);

    if (result === question.target) {
      setDoneState({ isCorrect: true, userText: String(question.target) });
      onAnswer?.(true, String(question.target));
    }
  };

  const handleGiveUp = () => {
    if (doneState) return;
    setDoneState({ isCorrect: false, userText: 'Tamamlanamadı' });
    onAnswer?.(false, 'Tamamlanamadı');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-center space-y-1">
        <div className="text-[11px] font-extrabold text-indigo-600 uppercase tracking-wide">
          Hedef Sayı • {question.grade}. Sınıf
        </div>
        <div className="text-sm font-bold text-slate-700">{question.prompt}</div>
        <div className="text-3xl font-black text-indigo-700">{question.target}</div>
        <div className="text-[11px] text-slate-500">
          {question.allowParens
            ? 'Bir sayı seç, işlem seç, ikinci sayıyı seç.'
            : 'Parantezsiz adım adım iki sayıyı birleştir (negatif/kesirli ara sonuç yok).'}
        </div>
      </div>

      {/* Sayı Kartları */}
      <div className="flex flex-wrap justify-center gap-2.5">
        {pool.map((card) => {
          const isSelected = firstId === card.id;
          return (
            <button
              key={card.id}
              type="button"
              disabled={Boolean(doneState)}
              onClick={() => handleCardTap(card)}
              className={`min-w-[60px] min-h-[56px] px-4 rounded-2xl border-2 text-lg font-black transition active:scale-[0.96] ${
                isSelected
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                  : 'bg-white border-slate-200 text-slate-900 hover:border-indigo-400'
              }`}
            >
              {card.val}
            </button>
          );
        })}
      </div>

      {/* İşlem Butonları */}
      <div className="flex justify-center gap-2.5">
        {ops.map((o) => {
          const label = o === '*' ? '×' : o === '/' ? '÷' : o === '-' ? '−' : '+';
          const active = op === o;
          return (
            <button
              key={o}
              type="button"
              disabled={Boolean(doneState) || !firstId}
              onClick={() => setOp(o)}
              className={`min-w-[52px] min-h-[48px] rounded-xl border-2 text-lg font-black transition ${
                active
                  ? 'bg-emerald-500 border-emerald-500 text-slate-950'
                  : firstId
                    ? 'bg-white border-slate-300 text-slate-900 hover:border-indigo-400'
                    : 'bg-slate-100 border-slate-200 text-slate-400'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-bold text-amber-800 text-center">
          {errorMsg}
        </div>
      )}

      {!doneState && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="flex-1 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-extrabold text-slate-700 inline-flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Kartları Sıfırla</span>
          </button>
          <button
            type="button"
            onClick={handleGiveUp}
            className="min-h-[44px] rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-4 text-xs font-extrabold text-rose-700"
          >
            Çözümü Gör
          </button>
        </div>
      )}

      {doneState && (
        <GameFeedbackCard
          isCorrect={doneState.isCorrect}
          correctAnswer={question.sampleSolution}
          why={question.why}
          onContinue={() => {
            setDoneState(null);
            onContinue?.();
          }}
          isLast={isLast}
        />
      )}
    </div>
  );
}

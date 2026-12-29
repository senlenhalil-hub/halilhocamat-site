import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import grade5Data from '../../data/formulas/grade5.json';
import grade6Data from '../../data/formulas/grade6.json';
import grade7Data from '../../data/formulas/grade7.json';
import grade8Data from '../../data/formulas/grade8.json';
import grade912Data from '../../data/formulas/grade9_12.json';
import FormulaInteractiveSvg from './FormulaInteractiveSvg';
import { parseGradeNumber } from '../../features/games/difficultyEngine';

const GRADE_DATASETS = {
  5: grade5Data,
  6: grade6Data,
  7: grade7Data,
  8: grade8Data,
  9: grade912Data,
  10: grade912Data,
  11: grade912Data,
  12: grade912Data,
};

function normalizeTr(str) {
  return String(str || '')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .trim();
}

function readFormulaStatus(studentCode) {
  try {
    const raw = localStorage.getItem(`hh_formula_status_v1:${String(studentCode || 'default').toUpperCase()}`);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeFormulaStatus(studentCode, map) {
  try {
    localStorage.setItem(
      `hh_formula_status_v1:${String(studentCode || 'default').toUpperCase()}`,
      JSON.stringify(map)
    );
  } catch {
    // ignore
  }
}

export default function FormulaSheetModal({
  open,
  onClose,
  studentGrade = '8. Sınıf (LGS)',
  studentCode = 'default',
}) {
  const gradeNum = useMemo(() => parseGradeNumber(studentGrade), [studentGrade]);
  const [scopeTab, setScopeTab] = useState('mine'); // 'mine' | 'previous'
  const [prevGradePick, setPrevGradePick] = useState(() => Math.max(5, Math.min(8, gradeNum - 1)));
  const [flashMode, setFlashMode] = useState(false);
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashFlipped, setFlashFlipped] = useState(false);
  const [search, setSearch] = useState('');
  const [tryAnswers, setTryAnswers] = useState({});
  const [statusMap, setStatusMap] = useState(() => readFormulaStatus(studentCode));

  const activeGrade = scopeTab === 'mine' ? gradeNum : prevGradePick;
  const dataset = GRADE_DATASETS[activeGrade] || null;

  const previousGrades = useMemo(() => {
    const list = [];
    for (let g = 5; g < gradeNum; g += 1) {
      if (GRADE_DATASETS[g]) list.push(g);
    }
    return list;
  }, [gradeNum]);

  const allCards = useMemo(() => {
    if (!dataset?.units) return [];
    const list = [];
    for (const u of dataset.units) {
      for (const c of u.cards || []) {
        list.push({ ...c, unitTitle: u.unit });
      }
    }
    return list;
  }, [dataset]);

  const filteredCards = useMemo(() => {
    const q = normalizeTr(search);
    if (!q) return allCards;
    return allCards.filter((c) =>
      normalizeTr([c.title, c.unitTitle, c.formula, c.why, c.condition].join(' ')).includes(q)
    );
  }, [allCards, search]);

  // Flaş kart modu: "Tekrar et" işaretliler önce gelir
  const flashDeck = useMemo(() => {
    const reviewFirst = [];
    const rest = [];
    for (const c of filteredCards) {
      if (statusMap[c.id] === 'review') reviewFirst.push(c);
      else rest.push(c);
    }
    return [...reviewFirst, ...rest];
  }, [filteredCards, statusMap]);

  if (!open) return null;

  const toggleCardStatus = (cardId, nextVal) => {
    const next = { ...statusMap, [cardId]: statusMap[cardId] === nextVal ? '' : nextVal };
    setStatusMap(next);
    writeFormulaStatus(studentCode, next);
  };

  const currentFlashCard = flashDeck[flashIdx % Math.max(1, flashDeck.length)] || null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col">
        {/* Üst Başlık */}
        <div className="bg-gradient-to-r from-[#0b1230] via-indigo-900 to-blue-900 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold text-emerald-300 uppercase tracking-wide flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Formül Atölyesi • Ezberleme, Mantığını Öğren!</span>
            </div>
            <h3 className="text-base sm:text-lg font-black truncate mt-0.5">
              {dataset?.title || `${gradeNum}. Sınıf Formül Atölyesi`}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sekme + Arama + Flaş Kart Modu */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 space-y-2.5 bg-slate-50 dark:bg-slate-900/90">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setScopeTab('mine');
                  setFlashIdx(0);
                }}
                className={`min-h-[38px] rounded-xl px-3 text-xs font-extrabold border transition ${
                  scopeTab === 'mine'
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-indigo-600 dark:border-indigo-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                Sınıfım ({gradeNum}. Sınıf)
              </button>
              {previousGrades.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setScopeTab('previous');
                    setFlashIdx(0);
                  }}
                  className={`min-h-[38px] rounded-xl px-3 text-xs font-extrabold border transition inline-flex items-center gap-1 ${
                    scopeTab === 'previous'
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-indigo-600 dark:border-indigo-600'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Önceki Sınıflar</span>
                </button>
              )}
            </div>

            {dataset && (
              <button
                type="button"
                onClick={() => {
                  setFlashMode((v) => !v);
                  setFlashIdx(0);
                  setFlashFlipped(false);
                }}
                className={`min-h-[38px] rounded-xl px-3 text-xs font-extrabold border inline-flex items-center gap-1.5 transition ${
                  flashMode
                    ? 'bg-amber-400 border-amber-400 text-slate-950'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{flashMode ? 'Liste Görünümü' : 'Flaş Kart Modu'}</span>
              </button>
            )}
          </div>

          {scopeTab === 'previous' && previousGrades.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {previousGrades.map((pg) => (
                <button
                  key={pg}
                  type="button"
                  onClick={() => setPrevGradePick(pg)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-extrabold border ${
                    prevGradePick === pg
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {pg}. Sınıf
                </button>
              ))}
            </div>
          )}

          {dataset && (
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Formül, ünite veya kavram ara (örn: pisagor, karekok)..."
                className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-3 text-xs font-semibold text-slate-900 dark:text-white"
              />
            </div>
          )}
        </div>

        {/* İçerik */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {!dataset ? (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 text-center space-y-2">
              <div className="text-sm font-black text-amber-900">
                {gradeNum}. Sınıf İçin Müfredat Formül Kartları Hazırlanıyor
              </div>
              <p className="text-xs text-amber-800 leading-relaxed">
                MEB müfredat formül arşivi şu an 5–12. sınıfları kapsamaktadır. 3–4. sınıflar için
                Oyunlar sekmesindeki <strong>Çarpım & İşlem Ustası</strong> ile pratik yapabilirsin!
              </p>
            </div>
          ) : flashMode ? (
            currentFlashCard ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>
                    Kart {(flashIdx % flashDeck.length) + 1} / {flashDeck.length}
                    {statusMap[currentFlashCard.id] === 'review' ? ' • 🔁 Tekrar Öncelikli' : ''}
                  </span>
                  <span>{currentFlashCard.unitTitle}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setFlashFlipped((v) => !v)}
                  className="w-full text-left rounded-3xl bg-gradient-to-br from-[#0b1230] via-indigo-950 to-slate-900 text-white p-6 shadow-lg space-y-3 min-h-[200px] flex flex-col justify-center"
                >
                  <div className="text-xs font-extrabold text-emerald-300 uppercase">
                    {currentFlashCard.title}
                  </div>
                  <div className="text-xl sm:text-2xl font-black break-words">
                    {currentFlashCard.formula}
                  </div>
                  <div className="text-xs text-sky-200">
                    Koşul: {currentFlashCard.condition}
                  </div>
                  {flashFlipped ? (
                    <div className="mt-2 pt-3 border-t border-white/15 space-y-1.5 text-xs text-slate-100">
                      <div>
                        <strong className="text-emerald-300">Neden böyle? </strong>
                        {currentFlashCard.why}
                      </div>
                      <div>
                        <strong className="text-amber-300">Örnek: </strong>
                        {currentFlashCard.example}
                      </div>
                    </div>
                  ) : (
                    <div className="text-[11px] text-indigo-200 pt-2">
                      Mantığını ve örneği görmek için karta dokun →
                    </div>
                  )}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      toggleCardStatus(currentFlashCard.id, 'review');
                      setFlashIdx((i) => i + 1);
                      setFlashFlipped(false);
                    }}
                    className="flex-1 min-h-[44px] rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-black"
                  >
                    🔁 Tekrar Et
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleCardStatus(currentFlashCard.id, 'known');
                      setFlashIdx((i) => i + 1);
                      setFlashFlipped(false);
                    }}
                    className="flex-1 min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black"
                  >
                    ✓ Biliyorum
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 text-center py-6">Kart bulunamadı.</p>
            )
          ) : filteredCards.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-6">Aramanıza uygun formül bulunamadı.</p>
          ) : (
            filteredCards.map((card) => {
              const st = statusMap[card.id] || '';
              const pickedTry = tryAnswers[card.id];
              const tryDone = pickedTry !== undefined;
              const tryRight = pickedTry === card.tryIt?.correctIndex;

              return (
                <article
                  key={card.id}
                  className="rounded-3xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4 space-y-3 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase">
                        {card.unitTitle}
                      </div>
                      <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                        {card.title}
                      </h4>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleCardStatus(card.id, 'known')}
                        className={`min-h-[36px] rounded-xl px-2.5 text-[11px] font-extrabold border inline-flex items-center gap-1 ${
                          st === 'known'
                            ? 'bg-emerald-500 border-emerald-500 text-slate-950'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Biliyorum</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCardStatus(card.id, 'review')}
                        className={`min-h-[36px] rounded-xl px-2.5 text-[11px] font-extrabold border inline-flex items-center gap-1 ${
                          st === 'review'
                            ? 'bg-amber-400 border-amber-400 text-slate-950'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Tekrar Et</span>
                      </button>
                    </div>
                  </div>

                  {/* Büyük Formül + Geçerlilik Koşulu */}
                  <div className="rounded-2xl bg-gradient-to-r from-[#0b1230] to-indigo-950 text-white px-4 py-3 space-y-1">
                    <div className="text-base sm:text-lg font-black break-words">{card.formula}</div>
                    <div className="text-[11px] text-sky-200 font-semibold">
                      Geçerlilik Koşulu: {card.condition}
                    </div>
                  </div>

                  {/* SVG / Etkileşimli Görsel */}
                  <FormulaInteractiveSvg
                    interactiveType={card.interactiveType}
                    svgType={card.svgType}
                    title={card.title}
                  />

                  {/* Neden böyle? + Örnek + Sık Yapılan Hata */}
                  <div className="space-y-2 text-xs">
                    <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 px-3 py-2 text-slate-800 dark:text-slate-100">
                      <strong className="text-indigo-800 dark:text-indigo-300">Neden böyle? </strong>
                      {card.why}
                    </div>
                    <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 px-3 py-2 text-slate-800 dark:text-slate-100">
                      <strong className="text-emerald-800 dark:text-emerald-300">Çözümlü Örnek: </strong>
                      {card.example}
                    </div>
                    <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-800/60 px-3 py-2 text-slate-800 dark:text-slate-100 flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-rose-800 dark:text-rose-300">Sık Yapılan Hata: </strong>
                        {card.commonMistake}
                      </div>
                    </div>
                  </div>

                  {/* Mini Dene Sorusu */}
                  {card.tryIt && (
                    <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 p-3 space-y-2">
                      <div className="text-xs font-black text-slate-900 dark:text-white">
                        🧪 Dene: {card.tryIt.prompt}
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {card.tryIt.options.map((opt, idx) => {
                          const isPicked = pickedTry === idx;
                          const isRight = idx === card.tryIt.correctIndex;
                          let cls =
                            'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100';
                          if (tryDone) {
                            if (isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                            else if (isPicked) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                          }
                          return (
                            <button
                              key={`${opt}-${idx}`}
                              type="button"
                              onClick={() => setTryAnswers((p) => ({ ...p, [card.id]: idx }))}
                              className={`min-h-[40px] rounded-xl border px-2.5 py-1.5 text-xs font-extrabold transition ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {tryDone && (
                        <div
                          className={`text-[11px] font-extrabold ${
                            tryRight ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {tryRight
                            ? '✓ Harika! Doğru yanıt.'
                            : `✗ Doğru cevap: ${card.tryIt.options[card.tryIt.correctIndex]}`}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

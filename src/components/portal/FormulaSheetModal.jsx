import React, { useMemo, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';

const FORMULAS = [
  {
    group: 'lgs',
    title: 'Üslü İfadeler',
    formula: 'aᵐ · aⁿ = aᵐ⁺ⁿ   |   aᵐ ÷ aⁿ = aᵐ⁻ⁿ',
    note: 'Tabanlar aynıysa çarpmada üsler toplanır, bölmede çıkarılır. a⁰ = 1 (a ≠ 0).',
  },
  {
    group: 'lgs',
    title: 'Köklü İfadeler',
    formula: '√(a² · b) = a√b   |   √a · √b = √(a · b)',
    note: 'Kök içindeki tam kare çarpanlar dışarı karesi alınmadan çıkar.',
  },
  {
    group: 'lgs',
    title: 'Özdeşlikler',
    formula: '(a ± b)² = a² ± 2ab + b²   |   a² - b² = (a - b)(a + b)',
    note: 'Tam kare ve iki kare farkı LGS’de en sık çıkan kalıplardır.',
  },
  {
    group: 'lgs',
    title: 'Pisagor Bağıntısı',
    formula: 'a² + b² = c²',
    note: 'Özel üçgenler: 3-4-5, 5-12-13, 8-15-17, 7-24-25 ve katları.',
  },
  {
    group: 'lgs',
    title: 'Çember & Daire',
    formula: 'Çevre = 2πr   |   Alan = πr²',
    note: 'α°’lik dilimin alanı: πr² · (α / 360).',
  },
  {
    group: 'lgs',
    title: 'Doğrusal İlişkiler & Eğim',
    formula: 'y = mx + n   |   Eğim (m) = Dikey / Yatay',
    note: 'Sağa yatık doğruların eğimi pozitif, sola yatıkların negatiftir.',
  },
  {
    group: 'yks',
    title: 'İkinci Dereceden Denklemler',
    formula: 'Δ = b² - 4ac   |   x₁ + x₂ = -b/a   |   x₁·x₂ = c/a',
    note: 'Δ > 0 ise iki farklı reel kök, Δ = 0 ise çakışık tek kök vardır.',
  },
  {
    group: 'yks',
    title: 'Parabol Tepe Noktası',
    formula: 'T(r, k)  →  r = -b / 2a ,   k = f(r)',
    note: 'a > 0 ise kollar yukarı (en küçük değer k), a < 0 ise kollar aşağıdır.',
  },
  {
    group: 'yks',
    title: 'Logaritma Kuralları',
    formula: 'logₐ(x·y) = logₐx + logₐy   |   logₐ(xⁿ) = n·logₐx',
    note: 'Tanım koşulu: taban a > 0, a ≠ 1 ve içi x > 0 olmalıdır.',
  },
  {
    group: 'yks',
    title: 'Temel Trigonometri',
    formula: 'sin²x + cos²x = 1   |   tan x = sin x / cos x',
    note: 'sin(2x) = 2·sin x·cos x  |  cos(2x) = cos²x - sin²x.',
  },
  {
    group: 'yks',
    title: 'Diziler (Aritmetik & Geometrik)',
    formula: 'aₙ = a₁ + (n - 1)d   |   gₙ = g₁ · rⁿ⁻¹',
    note: 'Aritmetik dizide ortak fark d, geometrik dizide ortak çarpan r’dir.',
  },
  {
    group: 'yks',
    title: 'Türev & İntegral Temeli',
    formula: '(xⁿ)′ = n·xⁿ⁻¹   |   ∫ xⁿ dx = xⁿ⁺¹ / (n + 1) + C',
    note: 'Bir fonksiyonun bir noktadaki türevi o noktadaki teğetin eğimidir.',
  },
];

export default function FormulaSheetModal({ open, onClose, grade }) {
  const defaultGroup = useMemo(() => {
    const num = parseInt(String(grade || ''), 10);
    return !Number.isNaN(num) && num >= 9 ? 'yks' : 'lgs';
  }, [grade]);

  const [group, setGroup] = useState(defaultGroup);
  const [query, setQuery] = useState('');

  if (!open) return null;

  const normalized = query.trim().toLocaleLowerCase('tr-TR');
  const filtered = FORMULAS.filter((item) => {
    if (!normalized && item.group !== group) return false;
    if (!normalized) return true;
    return `${item.title} ${item.formula} ${item.note}`
      .toLocaleLowerCase('tr-TR')
      .includes(normalized);
  });

  return (
    <div
      className="hh-fade-anim fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="hh-sheet-anim bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[88dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200 pwa-safe-bottom"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-sm">
              <BookOpen className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900">Hızlı Formül Kutusu</h3>
              <p className="text-[11px] font-semibold text-slate-500">Sınav öncesi en temel kurallar</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 border-b border-slate-100 shrink-0">
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1">
            {[
              { id: 'lgs', label: 'Ortaokul & LGS' },
              { id: 'yks', label: 'Lise & TYT-AYT' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGroup(tab.id)}
                className={`rounded-xl py-2 text-xs font-extrabold transition ${
                  group === tab.id
                    ? 'bg-[#0b1230] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Formül veya konu ara (Örn: pisagor, parabol)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs font-semibold focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="rounded-2xl bg-slate-50 border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              Aradığınız ifadeyle eşleşen formül bulunamadı.
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-slate-50 border border-slate-200/90 p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-indigo-700">{item.title}</span>
                  <span className="rounded-full bg-indigo-100 text-indigo-700 px-2 py-0.5 text-[10px] font-extrabold uppercase">
                    {item.group}
                  </span>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 px-3 py-2 font-mono text-xs sm:text-sm font-bold text-slate-900 overflow-x-auto">
                  {item.formula}
                </div>
                <p className="text-[11px] font-medium text-slate-600 leading-relaxed">{item.note}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

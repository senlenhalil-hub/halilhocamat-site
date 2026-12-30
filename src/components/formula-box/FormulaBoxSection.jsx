import React, { useMemo, useState } from 'react';
import { BookOpen, Eye, Flame, Printer, Search, Sparkles } from 'lucide-react';
import { ALL_FORMULAS, FORMULA_GRADE_TABS } from '../../data/formulas';
import FormulaCard from './FormulaCard';
import FormulaDetailModal from './FormulaDetailModal';

const FAV_STORAGE_KEY = 'hh_formula_favs_v1';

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

function readFavorites() {
  try {
    const raw = localStorage.getItem(FAV_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeFavorites(list) {
  try {
    localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

function parseInitialGradeTab(gradeText) {
  const m = String(gradeText || '').match(/\b([5-8])\b/);
  return m ? Number(m[1]) : 'all';
}

export default function FormulaBoxSection({ initialGrade = '' }) {
  const [gradeTab, setGradeTab] = useState(() => parseInitialGradeTab(initialGrade));
  const [unitFilter, setUnitFilter] = useState('Tümü');
  const [search, setSearch] = useState('');
  const [highPriorityOnly, setHighPriorityOnly] = useState(false);
  const [only3dVisuals, setOnly3dVisuals] = useState(false);
  const [memorizeMode, setMemorizeMode] = useState(false);
  const [studyStatus, setStudyStatus] = useState({}); // { [id]: 'known' | 'review' }
  const [favorites, setFavorites] = useState(() => readFavorites());
  const [detailCard, setDetailCard] = useState(null);

  const toggleFavorite = (id) => {
    const next = favorites.includes(id)
      ? favorites.filter((f) => f !== id)
      : [...favorites, id];
    setFavorites(next);
    writeFavorites(next);
  };

  const baseByGrade = useMemo(() => {
    if (gradeTab === 'favorites') {
      return ALL_FORMULAS.filter((c) => favorites.includes(c.id));
    }
    if (gradeTab === 'all') return ALL_FORMULAS;
    return ALL_FORMULAS.filter((c) => c.grade === gradeTab);
  }, [gradeTab, favorites]);

  const units = useMemo(() => {
    const set = new Set(baseByGrade.map((c) => c.unit));
    return ['Tümü', ...Array.from(set)];
  }, [baseByGrade]);

  const filteredCards = useMemo(() => {
    const q = normalizeTr(search);
    return baseByGrade.filter((c) => {
      if (unitFilter !== 'Tümü' && c.unit !== unitFilter) return false;
      if (highPriorityOnly && !c.isHighPriority) return false;
      if (only3dVisuals && !c.is3D) return false;
      if (q) {
        const hay = normalizeTr(
          [c.title, c.unit, c.formulaLatex, c.halilHocaNote, c.examTrap, ...(c.keywords || [])].join(' ')
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [baseByGrade, unitFilter, highPriorityOnly, only3dVisuals, search]);

  const knownCount = useMemo(
    () => filteredCards.filter((c) => studyStatus[c.id] === 'known').length,
    [filteredCards, studyStatus]
  );

  return (
    <section className="space-y-4">
      {/* Üst Başlık & Kontroller */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0B1120] via-[#101942] to-[#1E1B4B] text-white p-4 sm:p-5 border border-indigo-400/25 shadow-xl space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-300 uppercase tracking-wide">
              <BookOpen className="w-3.5 h-3.5" />
              <span>3B Etkileşimli Formül Kutusu • {ALL_FORMULAS.length} Kart</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black mt-0.5">
              Ezberleme, Mantığını 3B Gör!
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMemorizeMode((v) => !v)}
              className={`min-h-[38px] rounded-xl px-3 text-xs font-extrabold border inline-flex items-center gap-1.5 transition ${
                memorizeMode
                  ? 'bg-emerald-400 border-emerald-400 text-slate-950'
                  : 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Kendini Test Et (Ezber Modu)</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[38px] rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 px-3 text-xs font-extrabold text-white inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Yazdır / A4</span>
            </button>
          </div>
        </div>

        {/* Ezber Modu İlerleme Çubuğu */}
        {memorizeMode && (
          <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5 space-y-1.5">
            <div className="flex justify-between text-xs font-extrabold">
              <span className="text-emerald-300">Ezber Oturumu İlerlemesi</span>
              <span>
                {knownCount} / {filteredCards.length} kartı bildin
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all"
                style={{
                  width: `${
                    filteredCards.length > 0 ? Math.round((knownCount / filteredCards.length) * 100) : 0
                  }%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Sınıf Sekmeleri */}
        <div className="flex flex-wrap gap-1.5">
          {FORMULA_GRADE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setGradeTab(t.id);
                setUnitFilter('Tümü');
              }}
              className={`shrink-0 min-h-[38px] rounded-xl px-3 text-xs font-extrabold border transition ${
                gradeTab === t.id
                  ? 'bg-emerald-400 border-emerald-400 text-slate-950'
                  : 'bg-white/10 hover:bg-white/20 border-white/15 text-slate-100'
              }`}
            >
              {t.label}
              {t.id === 'favorites' ? ` (${favorites.length})` : ''}
            </button>
          ))}
        </div>

        {/* Arama + Hızlı Filtreler */}
        <div className="grid sm:grid-cols-12 gap-2">
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ara: pisagor, ebob, silindir, yüzde, eğim..."
              className="w-full min-h-[40px] rounded-xl bg-slate-950/60 border border-white/20 pl-9 pr-3 text-xs text-white placeholder:text-slate-300"
            />
          </div>
          <div className="sm:col-span-6 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setHighPriorityOnly((v) => !v)}
              className={`min-h-[40px] rounded-xl px-3 text-xs font-extrabold border inline-flex items-center gap-1 transition ${
                highPriorityOnly
                  ? 'bg-amber-400 border-amber-400 text-slate-950'
                  : 'bg-white/10 border-white/15 text-white'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Sınavda Çok Çıkar 🔥</span>
            </button>
            <button
              type="button"
              onClick={() => setOnly3dVisuals((v) => !v)}
              className={`min-h-[40px] rounded-xl px-3 text-xs font-extrabold border inline-flex items-center gap-1 transition ${
                only3dVisuals
                  ? 'bg-sky-400 border-sky-400 text-slate-950'
                  : 'bg-white/10 border-white/15 text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sadece 3B Cisimler 🧊 ({ALL_FORMULAS.filter((c) => c.is3D).length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Ünite Çipleri (Taşmayan flex-wrap düzeni) */}
      <div className="flex flex-wrap gap-1.5">
        {units.map((u) => (
          <button
            key={u}
            type="button"
            onClick={() => setUnitFilter(u)}
            className={`rounded-full px-3 py-1.5 text-xs font-extrabold border transition ${
              unitFilter === u
                ? 'bg-slate-900 text-white border-slate-900 dark:bg-indigo-600 dark:border-indigo-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
            }`}
          >
            {u}
          </button>
        ))}
      </div>

      {/* Kart Listesi */}
      {filteredCards.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Seçilen filtreye uygun formül kartı bulunamadı.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filteredCards.map((card) => (
            <FormulaCard
              key={card.id}
              card={card}
              isFavorite={favorites.includes(card.id)}
              onToggleFavorite={toggleFavorite}
              memorizeMode={memorizeMode}
              studyResult={studyStatus[card.id]}
              onMarkStudy={(id, res) => setStudyStatus((p) => ({ ...p, [id]: res }))}
              onOpenDetail={(c) => setDetailCard(c)}
            />
          ))}
        </div>
      )}

      <FormulaDetailModal card={detailCard} onClose={() => setDetailCard(null)} />
    </section>
  );
}

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Box,
  CheckCircle2,
  Eye,
  EyeOff,
  Lightbulb,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import { ALL_FORMULAS } from '../../data/formulas';
import { LAB_GRADE_TABS, LAB_MODULES } from '../../data/formulas/labModules';
import { KatexBlock, KatexText } from './KatexMath';
import LabDetailModal from './LabDetailModal';
import LabPreviewThumb from './visuals/LabPreviewThumb';

const FAV_STORAGE_KEY = 'hh_formula_favs_v2';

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

function cleanCardTitle(raw) {
  return String(raw || '').replace(/\$/g, '').trim();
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
  const [sectionTab, setSectionTab] = useState('lab'); // 'lab' | 'rules'
  const [gradeTab, setGradeTab] = useState(() => parseInitialGradeTab(initialGrade));
  const [only3dWebGL, setOnly3dWebGL] = useState(false);
  const [search, setSearch] = useState('');
  const [memorizeMode, setMemorizeMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState({});
  const [favorites, setFavorites] = useState(() => readFavorites());
  const [activeLabModule, setActiveLabModule] = useState(null);

  const toggleFavorite = (id) => {
    const next = favorites.includes(id)
      ? favorites.filter((f) => f !== id)
      : [...favorites, id];
    setFavorites(next);
    writeFavorites(next);
  };

  // Sekme 1: 24 MEB/TYMM Laboratuvar Modülü filtresi
  const filteredLabModules = useMemo(() => {
    const q = normalizeTr(search);
    return LAB_MODULES.filter((m) => {
      if (gradeTab !== 'all' && m.grade !== gradeTab) return false;
      if (only3dWebGL && !m.is3D) return false;
      if (q) {
        const hay = normalizeTr(
          `${m.title} ${m.subtitle} ${m.outcomeCode} ${m.outcomeName} ${m.curriculumBadge} ${m.halilHocaNote}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [gradeTab, only3dWebGL, search]);

  // Sekme 2: Hızlı Formül & Kural Kartları (zorlama SVG/sürgü yok)
  const filteredRuleCards = useMemo(() => {
    const q = normalizeTr(search);
    return ALL_FORMULAS.filter((c) => {
      if (gradeTab !== 'all' && c.grade !== gradeTab) return false;
      if (q) {
        const hay = normalizeTr(
          [c.title, c.unit, c.formulaLatex, c.halilHocaNote, c.examTrap, ...(c.keywords || [])].join(' ')
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [gradeTab, search]);

  return (
    <section className="space-y-4">
      {/* Üst Başlık & İki Ana Sekme */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0B1120] via-indigo-950 to-slate-900 border border-indigo-500/30 p-4 sm:p-5 text-white shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 px-2.5 py-0.5 text-[11px] font-extrabold text-cyan-200 mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>2026–2027 TYMM & LGS Uyumlu Matematik Laboratuvarı</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black tracking-tight">
              3B Geometri Laboratuvarı & Formül Kutusu
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Gerçek 3B WebGL cisimler, doğrudan sürüklenebilir 2B görsel ispatlar ve aktif mini görevler.
            </p>
          </div>
        </div>

        {/* 2 Ana Alt Sekme */}
        <div className="grid sm:grid-cols-2 gap-2 rounded-2xl bg-slate-950/65 p-1.5 border border-slate-800">
          <button
            type="button"
            onClick={() => setSectionTab('lab')}
            className={`min-h-[46px] rounded-xl px-4 py-2 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 transition ${
              sectionTab === 'lab'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-300 hover:bg-slate-800/80'
            }`}
          >
            <Box className="w-4 h-4 text-cyan-300" />
            <span>🧊 3B & Dinamik Laboratuvar (24 Modül)</span>
          </button>
          <button
            type="button"
            onClick={() => setSectionTab('rules')}
            className={`min-h-[46px] rounded-xl px-4 py-2 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 transition ${
              sectionTab === 'rules'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-300 hover:bg-slate-800/80'
            }`}
          >
            <BookOpen className="w-4 h-4 text-emerald-300" />
            <span>📘 Hızlı Formül & Kural Kartları ({ALL_FORMULAS.length})</span>
          </button>
        </div>

        {/* Sınıf Filtreleri & Arama */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {LAB_GRADE_TABS.map((t) => (
              <button
                key={String(t.id)}
                type="button"
                onClick={() => setGradeTab(t.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                  gradeTab === t.id
                    ? 'bg-cyan-400 text-slate-950'
                    : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {sectionTab === 'lab' ? (
              <button
                type="button"
                onClick={() => setOnly3dWebGL((v) => !v)}
                className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border transition ${
                  only3dWebGL
                    ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                🧊 Sadece 3B WebGL (7)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMemorizeMode((v) => !v);
                  setRevealedIds({});
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border inline-flex items-center gap-1.5 transition ${
                  memorizeMode
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                }`}
              >
                {memorizeMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>Ezber Modu {memorizeMode ? '(Açık)' : ''}</span>
              </button>
            )}

            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Konu, kazanım veya formül ara..."
                className="w-full rounded-xl bg-slate-900/90 border border-slate-700 pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          SEKME 1: 3B & DİNAMİK LABORATUVAR (24 MODÜL)
      ===================================================================== */}
      {sectionTab === 'lab' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLabModules.map((mod) => (
            <article
              key={mod.id}
              className="rounded-3xl bg-slate-900/95 border border-slate-800 hover:border-indigo-400/60 p-4 flex flex-col justify-between gap-3 shadow-lg transition"
            >
              <div className="space-y-2.5">
                <LabPreviewThumb visualType={mod.visualType} is3D={mod.is3D} />

                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="rounded-full bg-indigo-500/20 border border-indigo-400/30 px-2.5 py-0.5 text-[10px] font-extrabold text-indigo-200">
                    {mod.grade}. Sınıf • {mod.outcomeCode}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400">
                    {mod.curriculumBadge}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm sm:text-base font-black text-white leading-snug">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 line-clamp-2">{mod.subtitle}</p>
                </div>

                <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-3 py-2 text-xs text-cyan-200 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <KatexBlock latex={mod.formulaLatex} />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] font-bold text-emerald-300">
                  🎯 {mod.missions?.length || 2} Aktif Görev
                </span>
                <button
                  type="button"
                  onClick={() => setActiveLabModule(mod)}
                  className={`min-h-[40px] rounded-xl px-4 py-2 text-xs font-black inline-flex items-center gap-1.5 transition active:scale-[0.97] ${
                    mod.is3D
                      ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white shadow-md shadow-indigo-600/25'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  }`}
                >
                  <span>{mod.is3D ? '🧊 3B İncele' : '📐 Geniş İncele'}</span>
                </button>
              </div>
            </article>
          ))}

          {filteredLabModules.length === 0 && (
            <div className="sm:col-span-2 lg:col-span-3 rounded-2xl bg-slate-900 border border-slate-800 p-8 text-center text-sm font-bold text-slate-400">
              Aradığınız filtreye uygun laboratuvar modülü bulunamadı.
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          SEKME 2: HIZLI FORMÜL & KURAL KARTLARI (Zorlama SVG/Sürgü Yok)
      ===================================================================== */}
      {sectionTab === 'rules' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredRuleCards.map((card) => {
            const isFav = favorites.includes(card.id);
            const isBlurred = memorizeMode && !revealedIds[card.id];
            return (
              <article
                key={card.id}
                className="rounded-3xl bg-slate-900/95 border border-slate-800 p-4 space-y-3 shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className="rounded-full bg-indigo-500/20 border border-indigo-400/30 px-2 py-0.5 text-[10px] font-extrabold text-indigo-200">
                        {card.grade}. Sınıf
                      </span>
                      <span className="text-[11px] font-bold text-slate-400">{card.unit}</span>
                    </div>
                    <h3 className="text-sm sm:text-base font-black text-white">
                      {cleanCardTitle(card.title)}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(card.id)}
                    aria-label="Favorilere ekle"
                    className={`p-2 rounded-xl border transition ${
                      isFav
                        ? 'bg-amber-400/20 border-amber-400 text-amber-300'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-amber-300'
                    }`}
                  >
                    <Star className={`w-4 h-4 ${isFav ? 'fill-amber-300' : ''}`} />
                  </button>
                </div>

                {/* KaTeX Formül Kutusu (Ezber Modu destekli) */}
                <button
                  type="button"
                  onClick={() =>
                    memorizeMode &&
                    setRevealedIds((prev) => ({ ...prev, [card.id]: !prev[card.id] }))
                  }
                  className="w-full text-left rounded-2xl bg-slate-950 border border-indigo-500/30 px-4 py-3 text-sm text-cyan-200 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  <div className={isBlurred ? 'blur-md select-none transition' : 'transition'}>
                    <KatexBlock latex={card.formulaLatex} />
                  </div>
                  {isBlurred && (
                    <div className="text-[11px] font-extrabold text-amber-300 mt-1">
                      Formülü görmek için dokun
                    </div>
                  )}
                </button>

                {/* Halil Hoca Mantığı */}
                {card.halilHocaNote && (
                  <div className="rounded-xl bg-indigo-950/45 border border-indigo-500/25 px-3 py-2 text-xs text-slate-200">
                    <span className="font-extrabold text-indigo-300 inline-flex items-center gap-1 mr-1.5">
                      <Lightbulb className="w-3.5 h-3.5" />
                      Halil Hoca Mantığı:
                    </span>
                    <KatexText text={card.halilHocaNote} />
                  </div>
                )}

                {/* 10 sn Örnek */}
                {(card.quickExample || card.example) && (
                  <div className="rounded-xl bg-emerald-950/35 border border-emerald-500/25 px-3 py-2 text-xs text-emerald-100">
                    <span className="font-extrabold text-emerald-300 inline-flex items-center gap-1 mr-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      10 sn Örnek:
                    </span>
                    <KatexText text={card.quickExample || card.example} />
                  </div>
                )}

                {/* Sınav Tuzağı */}
                {card.examTrap && (
                  <div className="rounded-xl bg-amber-950/35 border border-amber-500/25 px-3 py-2 text-xs text-amber-100">
                    <span className="font-extrabold text-amber-300 inline-flex items-center gap-1 mr-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Sınav Tuzağı:
                    </span>
                    <KatexText text={card.examTrap} />
                  </div>
                )}
              </article>
            );
          })}

          {filteredRuleCards.length === 0 && (
            <div className="md:col-span-2 rounded-2xl bg-slate-900 border border-slate-800 p-8 text-center text-sm font-bold text-slate-400">
              Aradığınız filtreye uygun formül kartı bulunamadı.
            </div>
          )}
        </div>
      )}

      {/* PORTAL MODAL (document.body içinde viewport merkezinde açılır) */}
      <LabDetailModal module={activeLabModule} onClose={() => setActiveLabModule(null)} />
    </section>
  );
}

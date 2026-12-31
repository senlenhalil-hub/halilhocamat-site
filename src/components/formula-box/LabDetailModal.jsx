import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { KatexBlock } from './KatexMath';
import Interactive2DLab from './visuals/Interactive2DLab';

const ThreeMathCanvas = lazy(() => import('./visuals/ThreeMathCanvas'));

export default function LabDetailModal({ module: mod, onClose }) {
  const [params, setParams] = useState(() => ({ ...(mod?.defaultParams || {}) }));
  const [extra, setExtra] = useState(() => ({ ...(mod?.defaultExtra || {}) }));
  const [proofActive, setProofActive] = useState(false);
  const [missionIdx, setMissionIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);

  // Modül değişince state'i sıfırla
  useEffect(() => {
    if (!mod) return;
    setParams({ ...(mod.defaultParams || {}) });
    setExtra({ ...(mod.defaultExtra || {}) });
    setProofActive(false);
    setMissionIdx(0);
    setShowHint(false);
  }, [mod?.id]);

  // Escape ile kapatma + body scroll kilidi
  useEffect(() => {
    if (!mod) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mod, onClose]);

  const algebra = useMemo(() => {
    if (!mod?.computeAlgebra) return null;
    try {
      return mod.computeAlgebra(params, extra, proofActive);
    } catch {
      return null;
    }
  }, [mod, params, extra, proofActive]);

  if (!mod || typeof document === 'undefined') return null;

  const missions = Array.isArray(mod.missions) ? mod.missions : [];
  const currentMission = missions[missionIdx] || null;
  const missionSolved = currentMission ? Boolean(currentMission.check?.(params, extra, proofActive)) : false;

  const handleProofToggle = () => {
    const next = !proofActive;
    setProofActive(next);
    // Birim küp atölyesinde L-şekli hazır yapıyı yükle
    if (mod.visualType === 'unit_cubes_3d' && next) {
      setExtra((prev) => ({
        ...prev,
        cubes: [
          [0, 0, 0],
          [1, 0, 0],
          [2, 0, 0],
          [0, 1, 0],
          [0, 2, 0],
          [2, 0, 1],
          [2, 0, 2],
        ],
      }));
    }
  };

  const handleReset = () => {
    setParams({ ...(mod.defaultParams || {}) });
    setExtra({ ...(mod.defaultExtra || {}) });
    setProofActive(false);
    setShowHint(false);
  };

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mod.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      className="fixed inset-0 z-[999] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
    >
      <div className="w-full max-w-6xl max-h-[94dvh] bg-slate-950 text-slate-100 rounded-3xl border border-indigo-500/35 shadow-2xl flex flex-col overflow-hidden">
        {/* Üst Başlık */}
        <div className="shrink-0 px-4 sm:px-6 py-3.5 bg-gradient-to-r from-[#0B1120] via-indigo-950 to-slate-900 border-b border-indigo-400/20 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
              <span className="rounded-full bg-cyan-500/20 border border-cyan-400/40 px-2.5 py-0.5 text-[10px] font-extrabold text-cyan-200">
                {mod.grade}. Sınıf • {mod.curriculumBadge}
              </span>
              <span className="rounded-full bg-indigo-500/25 border border-indigo-400/40 px-2.5 py-0.5 text-[10px] font-extrabold text-indigo-200">
                {mod.outcomeCode}
              </span>
              <span className="rounded-full bg-slate-800 border border-slate-700 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                {mod.is3D ? '🧊 Gerçek 3B WebGL' : '📐 Dinamik 2B Laboratuvar'}
              </span>
            </div>
            <h2 className="text-sm sm:text-lg font-black text-white truncate">
              {mod.title}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5"
              title="Parametreleri Sıfırla"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sıfırla</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 hover:bg-rose-500/30 text-white flex items-center justify-center transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* İki Sütunlu Gövde: Sol %60 Sahne, Sağ %40 Canlı Cebir + İspat + Mini Görev */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* SOL SÜTUN (%60 → 7/12) */}
            <div className="lg:col-span-7 space-y-3">
              {mod.is3D ? (
                <Suspense
                  fallback={
                    <div className="h-[380px] sm:h-[440px] rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-xs font-bold text-cyan-300">
                      3B WebGL Laboratuvarı hazırlanıyor...
                    </div>
                  }
                >
                  <ThreeMathCanvas
                    visualType={mod.visualType}
                    params={params}
                    proofActive={proofActive}
                    extra={extra}
                    onExtraChange={setExtra}
                  />
                </Suspense>
              ) : (
                <Interactive2DLab
                  visualType={mod.visualType}
                  params={params}
                  onChangeParams={setParams}
                  proofActive={proofActive}
                  extra={extra}
                  onExtraChange={setExtra}
                />
              )}

              {/* Halil Hoca Mantığı & Sınav Tuzağı */}
              <div className="grid sm:grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-indigo-950/50 border border-indigo-500/30 p-3 text-xs">
                  <div className="font-extrabold text-indigo-300 inline-flex items-center gap-1.5 mb-1">
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>Halil Hoca Mantığı</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed">{mod.halilHocaNote}</p>
                </div>
                <div className="rounded-2xl bg-amber-950/35 border border-amber-500/30 p-3 text-xs">
                  <div className="font-extrabold text-amber-300 inline-flex items-center gap-1.5 mb-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Sınav Tuzağı</span>
                  </div>
                  <p className="text-amber-100/90 leading-relaxed">{mod.examTrap}</p>
                </div>
              </div>
            </div>

            {/* SAĞ SÜTUN (%40 → 5/12) */}
            <div className="lg:col-span-5 space-y-3.5">
              {/* 1) Öğrenme Çıktısı Rozeti */}
              <div className="rounded-2xl bg-slate-900 border border-slate-800 px-3.5 py-2.5">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-400">
                  Resmî Öğrenme Çıktısı • {mod.outcomeCode}
                </div>
                <div className="text-xs font-bold text-slate-200 mt-0.5">{mod.outcomeName}</div>
              </div>

              {/* 2) Etiketli Parametre Sürgüleri */}
              {mod.sliders && mod.sliders.length > 0 && (
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-3.5 space-y-3">
                  <div className="text-xs font-extrabold text-slate-200">Parametre Kontrolleri</div>
                  {mod.sliders.map((sl) => {
                    const val = params[sl.key] ?? sl.min;
                    return (
                      <div key={sl.key} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-300">
                            {sl.label}{' '}
                            {sl.symbol && (
                              <span className="text-cyan-300">({sl.symbol})</span>
                            )}
                          </span>
                          <span className="rounded-md bg-slate-800 px-2 py-0.5 text-cyan-200 font-black">
                            {val} {sl.unit}
                          </span>
                        </div>
                        <input
                          type="range"
                          aria-label={`${sl.label} (${sl.symbol})`}
                          min={sl.min}
                          max={sl.max}
                          step={sl.step || 1}
                          value={val}
                          onChange={(e) =>
                            setParams((prev) => ({ ...prev, [sl.key]: Number(e.target.value) }))
                          }
                          className="w-full accent-indigo-400 cursor-pointer"
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 3) Canlı Cebir & Adım Adım Hesaplama Paneli */}
              {algebra && (
                <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950/60 border border-indigo-500/35 p-3.5 space-y-2.5">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-300">
                    Canlı Cebir & Adım Adım Hesap
                  </div>
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 px-3 py-2 text-xs text-slate-300 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <div className="text-[10px] font-bold text-slate-400 mb-0.5">1. Sembolik Formül</div>
                    <KatexBlock latex={algebra.symbolic} />
                  </div>
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 px-3 py-2 text-xs text-cyan-200 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <div className="text-[10px] font-bold text-slate-400 mb-0.5">2. Değerleri Yerine Koy</div>
                    <KatexBlock latex={algebra.substituted} />
                  </div>
                  <div className="rounded-xl bg-emerald-950/50 border border-emerald-500/40 px-3 py-2.5 text-sm font-black text-emerald-200 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <div className="text-[10px] font-bold text-emerald-300/80 mb-0.5">3. Canlı Sonuç</div>
                    <KatexBlock latex={algebra.result} />
                  </div>
                </div>
              )}

              {/* 4) Görsel İspat Anahtarı */}
              {mod.proofLabel && (
                <button
                  type="button"
                  onClick={handleProofToggle}
                  className={`w-full min-h-[44px] rounded-2xl px-4 py-2.5 text-xs font-extrabold inline-flex items-center justify-center gap-2 transition border ${
                    proofActive
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/20'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-400/50'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{proofActive ? `✓ ${mod.proofLabel} (Aktif)` : mod.proofLabel}</span>
                </button>
              )}

              {/* 5) Aktif Mini Görev (2-3 Kademeli) */}
              {currentMission && (
                <div
                  className={`rounded-2xl border p-3.5 space-y-2.5 transition ${
                    missionSolved
                      ? 'bg-emerald-950/45 border-emerald-400/60'
                      : 'bg-slate-900 border-slate-700/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
                      <Target className="w-4 h-4" />
                      <span>
                        Aktif Görev ({missionIdx + 1} / {missions.length})
                      </span>
                    </div>
                    {missionSolved && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 text-slate-950 px-2.5 py-0.5 text-[11px] font-black">
                        <Award className="w-3.5 h-3.5" />
                        Başardın!
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                    {currentMission.prompt}
                  </p>

                  {missionSolved ? (
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-xs font-bold text-emerald-300 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        Harika! Hedefi tam tutturdun.
                      </span>
                      {missionIdx < missions.length - 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            setMissionIdx((i) => i + 1);
                            setShowHint(false);
                          }}
                          className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-1.5 text-xs font-black inline-flex items-center gap-1"
                        >
                          <span>Sonraki Görev</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        onClick={() => setShowHint((v) => !v)}
                        className="text-[11px] font-bold text-cyan-300 hover:underline inline-flex items-center gap-1"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>{showHint ? 'İpucunu gizle' : '1 cümle ipucu göster'}</span>
                      </button>
                      {showHint && (
                        <div className="rounded-xl bg-slate-950/80 border border-cyan-500/30 px-3 py-2 text-xs text-cyan-100">
                          {currentMission.hint}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

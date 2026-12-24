import React, { useEffect, useRef, useState } from 'react';
import { Check, Moon, Palette, Sparkles, Sun } from 'lucide-react';

export const APP_THEMES = [
  {
    id: 'light',
    label: 'Açık Akademi',
    desc: 'Ferah kareli defter & mavi',
    isDark: false,
    themeColor: '#0b1230',
    swatch: 'linear-gradient(135deg, #f3f6ff 0%, #dbeafe 55%, #6366f1 100%)',
    symbol: 'π',
  },
  {
    id: 'dark',
    label: 'Gece Laciverti',
    desc: 'Derin lacivert & elektrik mavi',
    isDark: true,
    themeColor: '#050a18',
    swatch: 'linear-gradient(135deg, #050a18 0%, #1d4ed8 60%, #7c3aed 100%)',
    symbol: '∑',
  },
  {
    id: 'chalkboard',
    label: 'Kara Tahta',
    desc: 'Matematik tahtası & tebeşir',
    isDark: true,
    themeColor: '#081b18',
    swatch: 'linear-gradient(135deg, #081b18 0%, #115e59 60%, #34d399 100%)',
    symbol: '√x',
  },
  {
    id: 'nebula',
    label: 'Kozmik Mor',
    desc: 'Gece moru & geometrik parıltı',
    isDark: true,
    themeColor: '#0e0720',
    swatch: 'linear-gradient(135deg, #0e0720 0%, #6d28d9 60%, #38bdf8 100%)',
    symbol: '∫',
  },
];

export const VALID_THEME_IDS = new Set(APP_THEMES.map((t) => t.id));

export function readStoredTheme() {
  try {
    const saved = localStorage.getItem('hh_theme_v1');
    if (saved && VALID_THEME_IDS.has(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function applyAppTheme(themeId) {
  const theme = APP_THEMES.find((t) => t.id === themeId) || APP_THEMES[0];
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.classList.toggle('dark', theme.isDark);
    root.setAttribute('data-theme', theme.id);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme.themeColor);
  }
  try {
    localStorage.setItem('hh_theme_v1', theme.id);
  } catch {
    // ignore storage errors
  }
}

export default function ThemeSwitcher({ theme, onChange, align = 'right' }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const current = APP_THEMES.find((t) => t.id === theme) || APP_THEMES[0];

  const renderIcon = () => {
    if (current.id === 'light') return <Sun className="w-4 h-4 text-amber-500" />;
    if (current.id === 'dark') return <Moon className="w-4 h-4 text-sky-300" />;
    if (current.id === 'chalkboard') return <Palette className="w-4 h-4 text-emerald-300" />;
    return <Sparkles className="w-4 h-4 text-fuchsia-300" />;
  };

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Tema seçimi (Aktif: ${current.label})`}
        title={`Tema: ${current.label}`}
        className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 text-xs font-bold active:scale-[0.96] transition border border-transparent hover:border-slate-300"
      >
        {renderIcon()}
      </button>

      {open && (
        <div
          role="menu"
          className={`hh-fade-anim absolute top-full mt-2 w-60 rounded-2xl bg-white border border-slate-200 shadow-2xl p-2 z-[75] ${
            align === 'left' ? 'left-0' : 'right-0'
          }`}
        >
          <div className="px-2.5 pt-1 pb-2 flex items-center justify-between border-b border-slate-100 mb-1.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
              Tema Seçimi
            </span>
            <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-300">
              π · ∑ · ∫
            </span>
          </div>

          <div className="space-y-1">
            {APP_THEMES.map((item) => {
              const active = item.id === current.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    onChange(item.id);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition active:scale-[0.98] ${
                    active
                      ? 'bg-indigo-50 border border-indigo-200 text-indigo-800'
                      : 'hover:bg-slate-50 border border-transparent text-slate-800'
                  }`}
                >
                  <span
                    className="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-xs font-black text-white shadow-sm ring-1 ring-black/10"
                    style={{ background: item.swatch }}
                  >
                    <span className={item.isDark ? 'text-white drop-shadow' : 'text-slate-900'}>
                      {item.symbol}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-extrabold truncate">{item.label}</span>
                    <span className="block text-[10.5px] text-slate-500 truncate">{item.desc}</span>
                  </span>
                  {active && <Check className="w-4 h-4 text-indigo-600 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

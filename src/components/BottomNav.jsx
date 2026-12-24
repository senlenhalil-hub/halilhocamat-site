import React from 'react';
import {
  BookMarked,
  CalendarDays,
  ClipboardList,
  LayoutGrid,
  TrendingUp,
  User,
} from 'lucide-react';

const ITEMS = [
  { id: 'summary', label: 'Ana Sayfa', Icon: LayoutGrid },
  { id: 'assignments', label: 'Ödevler', Icon: ClipboardList },
  { id: 'lessons', label: 'Dersler', Icon: CalendarDays },
  { id: 'mistakes', label: 'Hata Defteri', Icon: BookMarked },
  { id: 'progress', label: 'Gelişim', Icon: TrendingUp },
  { id: 'profile', label: 'Profil', Icon: User },
];

export function BottomNav({ activeTab, onChange }) {
  return (
    <nav
      aria-label="Panel navigasyonu"
      className="shrink-0 relative z-40 border-t border-indigo-400/20 bg-[#0b1230]/95 backdrop-blur pwa-safe-bottom"
    >
      <div className="mx-auto flex max-w-3xl items-center justify-around px-1.5 py-2 gap-0.5">
        {ITEMS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-1 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] sm:text-[11px] font-bold transition active:scale-[0.96] ${
                active
                  ? 'bg-gradient-to-b from-indigo-500/40 to-violet-500/30 text-sky-300'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="truncate max-w-full">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

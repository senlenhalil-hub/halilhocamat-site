import React from 'react';
import { LayoutGrid, ClipboardList, CalendarDays, TrendingUp, User } from 'lucide-react';

const ITEMS = [
  { id: 'summary', label: 'Ana Sayfa', Icon: LayoutGrid },
  { id: 'assignments', label: 'Ödevler', Icon: ClipboardList },
  { id: 'lessons', label: 'Dersler', Icon: CalendarDays },
  { id: 'progress', label: 'Gelişim', Icon: TrendingUp },
  { id: 'profile', label: 'Profil', Icon: User },
];

export function BottomNav({ activeTab, onChange }) {
  return (
    <nav
      aria-label="Panel navigasyonu"
      className="shrink-0 relative z-40 border-t border-indigo-400/20 bg-[#0b1230]/95 backdrop-blur pwa-safe-bottom"
    >
      <div className="mx-auto flex max-w-3xl items-center justify-around px-2 py-2">
        {ITEMS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-1 flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-bold transition ${
                active
                  ? 'bg-gradient-to-b from-indigo-500/40 to-violet-500/30 text-sky-300'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

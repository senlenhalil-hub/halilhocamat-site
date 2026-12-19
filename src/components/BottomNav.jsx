import React from 'react';
import { LayoutGrid, ClipboardList, CalendarDays, TrendingUp, User } from 'lucide-react';

const ITEMS = [
  { id: 'summary', label: 'Özet', Icon: LayoutGrid },
  { id: 'assignments', label: 'Ödevler', Icon: ClipboardList },
  { id: 'lessons', label: 'Dersler', Icon: CalendarDays },
  { id: 'progress', label: 'Gelişim', Icon: TrendingUp },
  { id: 'profile', label: 'Profil', Icon: User },
];

export function BottomNav({ activeTab, onChange }) {
  return (
    <nav
      aria-label="Panel navigasyonu"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-white/10 bg-[#0b0d12]/95 backdrop-blur md:static md:rounded-2xl md:border md:mb-6"
    >
      <div className="mx-auto flex max-w-3xl items-center justify-around px-2 py-2">
        {ITEMS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? 'bg-white/10 text-white'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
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

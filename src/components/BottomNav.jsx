import React from 'react';
import {
  CalendarDays,
  ClipboardList,
  Gamepad2,
  HelpCircle,
  LayoutGrid,
  MessageSquare,
  TrendingUp,
  User,
} from 'lucide-react';

export const PARENT_NAV_ITEMS = [
  { id: 'summary', label: 'Özet', Icon: LayoutGrid },
  { id: 'lessons', label: 'Dersler', Icon: CalendarDays },
  { id: 'progress', label: 'Gelişim', Icon: TrendingUp },
  { id: 'profile', label: 'İletişim', Icon: MessageSquare },
];

export const STUDENT_NAV_ITEMS = [
  { id: 'summary', label: 'Bugün', Icon: LayoutGrid },
  { id: 'assignments', label: 'Görevler', Icon: ClipboardList },
  { id: 'questions', label: 'Sorumu Sor', Icon: HelpCircle },
  { id: 'games', label: 'Oyun', Icon: Gamepad2 },
  { id: 'profile', label: 'Ben', Icon: User },
];

export function BottomNav({ activeTab, onChange, items = STUDENT_NAV_ITEMS }) {
  return (
    <nav
      aria-label="Panel navigasyonu"
      className="shrink-0 relative z-40 border-t border-indigo-400/20 bg-[#0b1230]/95 backdrop-blur pwa-safe-bottom"
    >
      <div className="mx-auto flex max-w-3xl items-center justify-around px-1.5 py-2 gap-0.5">
        {items.map(({ id, label, Icon }) => {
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

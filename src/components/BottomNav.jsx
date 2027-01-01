import React from 'react';
import {
  CalendarDays,
  ClipboardCheck,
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
  { id: 'homeworks', label: 'Ödevler', Icon: ClipboardCheck },
  { id: 'progress', label: 'Gelişim', Icon: TrendingUp },
  { id: 'profile', label: 'İletişim', Icon: MessageSquare },
];

export const STUDENT_NAV_ITEMS = [
  { id: 'summary', label: 'Bugün', Icon: LayoutGrid },
  { id: 'assignments', label: 'Görevler', Icon: ClipboardList },
  { id: 'questions', label: 'Sorular', Icon: HelpCircle },
  { id: 'games', label: 'Oyun', Icon: Gamepad2 },
  { id: 'profile', label: 'Ben', Icon: User },
];

export function BottomNav({ activeTab, onChange, items = STUDENT_NAV_ITEMS }) {
  return (
    <nav
      aria-label="Panel navigasyonu"
      className="shrink-0 relative z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 6px)' }}
    >
      <div className="mx-auto flex max-w-3xl items-center justify-around px-1.5 pt-1.5 pb-1 gap-0.5">
        {items.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[44px] flex flex-1 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] sm:text-[11px] font-bold transition active:scale-[0.96] ${
                active
                  ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
              <span className="truncate max-w-full leading-tight">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

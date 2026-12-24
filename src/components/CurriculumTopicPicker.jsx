import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Check, Plus } from 'lucide-react';
import { loadMebCurriculum, resolveStudentCurriculumTrack } from '../lib/curriculum';

/**
 * İşlenen Konu seçici: öğrencinin MEB müfredat programındaki temalar ve kazanımlar listelenir,
 * kazanıma tek tıkla dokunulunca onPick çağrılır (konu olarak eklenir).
 */
export default function CurriculumTopicPicker({ student, onUpdateStudentCurriculum, onPick }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState({});
  const [busyKey, setBusyKey] = useState('');

  useEffect(() => {
    let alive = true;
    loadMebCurriculum()
      .then((d) => alive && setData(d))
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const tracks = data?.tracks || [];
  const track = useMemo(() => resolveStudentCurriculumTrack(student, tracks), [student, tracks]);
  const outcomesDone = student?.curriculumProgress?.outcomes || {};

  if (loading) return <p className="text-xs text-slate-500">Müfredat yükleniyor...</p>;

  if (!track) {
    return (
      <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-3 space-y-2">
        <p className="text-xs text-slate-600">
          Öğrencinin ({student?.grade || 'sınıf belirtilmedi'}) müfredat programını seçin:
        </p>
        <select
          value={student?.curriculumTrack || ''}
          onChange={(e) =>
            e.target.value &&
            onUpdateStudentCurriculum?.({
              curriculumTrack: e.target.value,
              curriculumProgress: student?.curriculumProgress || { themes: {}, outcomes: {} },
            })
          }
          className="w-full rounded-xl border border-indigo-300 bg-white px-3 py-2 text-xs font-bold"
        >
          <option value="">Program seçin...</option>
          {tracks.map((t) => (
            <option key={t.trackKey} value={t.trackKey}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  const pick = async (theme, oc) => {
    const key = oc ? oc.outcomeKey : theme.themeKey;
    setBusyKey(key);
    try {
      await onPick({
        track,
        theme,
        outcome: oc || null,
        title: oc ? `${oc.code} ${oc.title}`.trim() : theme.name,
      });
    } finally {
      setBusyKey('');
    }
  };

  return (
    <div className="space-y-2">
      <div className="text-[11px] font-bold text-indigo-700">{track.label}</div>
      {track.themes.map((theme) => {
        const isOpen = !!open[theme.themeKey];
        const done = theme.outcomes.filter((o) => outcomesDone[o.outcomeKey]).length;
        return (
          <div key={theme.themeKey} className="rounded-xl border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setOpen((p) => ({ ...p, [theme.themeKey]: !isOpen }))}
              className="w-full flex items-center gap-2 px-3 py-2.5 text-left"
            >
              {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              <span className="flex-1 text-xs font-extrabold text-slate-800">
                {theme.order}. {theme.name}
              </span>
              <span className="text-[10px] font-bold text-slate-500">
                {done}/{theme.outcomes.length}
              </span>
            </button>
            {isOpen && (
              <div className="border-t border-slate-100 p-2 space-y-1.5">
                <button
                  type="button"
                  disabled={busyKey === theme.themeKey}
                  onClick={() => pick(theme, null)}
                  className="w-full rounded-lg bg-slate-900 text-white text-[11px] font-bold py-1.5"
                >
                  + Tüm temayı konu olarak ekle
                </button>
                {theme.outcomes.map((oc) => {
                  const added = !!outcomesDone[oc.outcomeKey];
                  return (
                    <button
                      key={oc.outcomeKey}
                      type="button"
                      disabled={busyKey === oc.outcomeKey}
                      onClick={() => pick(theme, oc)}
                      className={`w-full flex items-start gap-2 rounded-lg border px-2.5 py-2 text-left text-[11px] transition ${
                        added
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-slate-50 border-slate-200 hover:bg-indigo-50'
                      }`}
                    >
                      {added ? <Check className="w-4 h-4 shrink-0" /> : <Plus className="w-4 h-4 shrink-0" />}
                      <span>
                        <strong>{oc.code}</strong> {oc.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

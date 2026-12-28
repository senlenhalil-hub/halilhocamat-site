import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Check, Plus } from 'lucide-react';
import { loadMebCurriculum, resolveStudentCurriculumTrack } from '../lib/curriculum';

/**
 * İşlenen Konu seçici:
 * - Hem { student, onUpdateStudentCurriculum, onPick } hem de { studentGrade, onSelectTopic } prop'larını destekler.
 * - Seçilen kazanımdan sonraki kazanımı (nextOutcome) otomatik hesaplayıp döndürür.
 */
export default function CurriculumTopicPicker({
  student,
  studentGrade,
  onUpdateStudentCurriculum,
  onPick,
  onSelectTopic,
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState({});
  const [busyKey, setBusyKey] = useState('');
  const [localTrackKey, setLocalTrackKey] = useState('');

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
  const effectiveStudent = useMemo(() => {
    if (student) {
      return localTrackKey ? { ...student, curriculumTrack: localTrackKey } : student;
    }
    return {
      grade: studentGrade || '',
      curriculumTrack: localTrackKey || '',
    };
  }, [student, studentGrade, localTrackKey]);

  const track = useMemo(
    () => resolveStudentCurriculumTrack(effectiveStudent, tracks),
    [effectiveStudent, tracks]
  );
  const outcomesDone = student?.curriculumProgress?.outcomes || {};

  if (loading) {
    return <p className="text-xs text-slate-500 dark:text-slate-400">Müfredat yükleniyor...</p>;
  }

  if (!track) {
    return (
      <div className="rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 p-3 space-y-2">
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Öğrencinin ({effectiveStudent?.grade || 'sınıf belirtilmedi'}) müfredat programını seçin:
        </p>
        <select
          value={localTrackKey || effectiveStudent?.curriculumTrack || ''}
          onChange={(e) => {
            const val = e.target.value;
            if (!val) return;
            setLocalTrackKey(val);
            onUpdateStudentCurriculum?.({
              curriculumTrack: val,
              curriculumProgress: student?.curriculumProgress || { themes: {}, outcomes: {} },
            });
          }}
          className="w-full min-h-[42px] rounded-xl border border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-900 px-3 text-xs font-bold text-slate-900 dark:text-white"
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

  const findNextOutcome = (currentTheme, currentOc) => {
    const themesList = track.themes || [];
    const tIdx = themesList.findIndex((th) => th.themeKey === currentTheme.themeKey);
    if (tIdx === -1) return null;

    if (currentOc) {
      const ocs = currentTheme.outcomes || [];
      const oIdx = ocs.findIndex((o) => o.outcomeKey === currentOc.outcomeKey);
      if (oIdx >= 0 && oIdx + 1 < ocs.length) {
        const nextOc = ocs[oIdx + 1];
        return {
          code: nextOc.code,
          title: `${nextOc.code} ${nextOc.title}`.trim(),
          themeName: currentTheme.name,
        };
      }
    }

    const nextTheme = themesList[tIdx + 1];
    if (nextTheme) {
      const firstOc = nextTheme.outcomes?.[0];
      if (firstOc) {
        return {
          code: firstOc.code,
          title: `${firstOc.code} ${firstOc.title}`.trim(),
          themeName: nextTheme.name,
        };
      }
      return { code: nextTheme.code, title: nextTheme.name, themeName: nextTheme.name };
    }
    return null;
  };

  const pick = async (theme, oc) => {
    const key = oc ? oc.outcomeKey : theme.themeKey;
    const title = oc ? `${oc.code} ${oc.title}`.trim() : theme.name;
    const code = oc ? oc.code : theme.code;
    const nextOutcome = findNextOutcome(theme, oc);
    const payload = {
      track,
      theme,
      outcome: oc || null,
      code,
      title,
      nextOutcome,
    };

    setBusyKey(key);
    try {
      if (onPick) await onPick(payload);
      if (onSelectTopic) await onSelectTopic(payload);
    } finally {
      setBusyKey('');
    }
  };

  return (
    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">{track.label}</div>
        <button
          type="button"
          onClick={() => setLocalTrackKey('')}
          className="text-[10px] font-bold text-slate-500 hover:text-indigo-600 underline"
        >
          Program Değiştir
        </button>
      </div>
      {track.themes.map((theme) => {
        const isOpen = !!open[theme.themeKey];
        const done = theme.outcomes.filter((o) => outcomesDone[o.outcomeKey]).length;
        return (
          <div key={theme.themeKey} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setOpen((p) => ({ ...p, [theme.themeKey]: !isOpen }))}
              className="w-full flex items-center gap-2 px-3 py-2.5 text-left"
            >
              {isOpen ? <ChevronDown className="w-4 h-4 shrink-0" /> : <ChevronRight className="w-4 h-4 shrink-0" />}
              <span className="flex-1 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                {theme.order}. {theme.name}
              </span>
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                {done}/{theme.outcomes.length}
              </span>
            </button>
            {isOpen && (
              <div className="border-t border-slate-100 dark:border-slate-800 p-2 space-y-1.5">
                <button
                  type="button"
                  disabled={busyKey === theme.themeKey}
                  onClick={() => pick(theme, null)}
                  className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold py-2"
                >
                  + Tüm temayı konu olarak seç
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
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                          : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-indigo-50 dark:hover:bg-indigo-950/50'
                      }`}
                    >
                      {added ? <Check className="w-4 h-4 shrink-0 mt-0.5" /> : <Plus className="w-4 h-4 shrink-0 mt-0.5" />}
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

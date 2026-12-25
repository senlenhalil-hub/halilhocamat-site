import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Loader2, Plus, Sparkles, Wand2, X } from 'lucide-react';
import { loadMebCurriculum } from '../../lib/curriculum';

export default function AiQuestionGeneratorModal({
  open,
  onClose,
  adminToken,
  questionPool,
  onSavePool,
  onOpenWorksheetGenerator,
  onNotify,
}) {
  const [tracks, setTracks] = useState([]);
  const [grade, setGrade] = useState(8);
  const [outcomeCode, setOutcomeCode] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [difficulty, setDifficulty] = useState('Yeni Nesil');
  const [count, setCount] = useState(3);
  const [outputType, setOutputType] = useState('Test');
  const [withVisuals, setWithVisuals] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [savedToPool, setSavedToPool] = useState(false);

  useEffect(() => {
    if (!open) return;
    loadMebCurriculum()
      .then((res) => setTracks(res?.tracks || []))
      .catch(() => setTracks([]));
  }, [open]);

  const activeTrack = useMemo(
    () =>
      tracks.find((t) => t.grade === Number(grade) && t.activeIn2026) ||
      tracks.find((t) => t.grade === Number(grade)) ||
      null,
    [tracks, grade]
  );

  const outcomes = useMemo(() => {
    if (!activeTrack) return [];
    const list = [];
    for (const th of activeTrack.themes || []) {
      for (const oc of th.outcomes || []) {
        list.push({ code: oc.code, title: oc.title });
      }
    }
    return list;
  }, [activeTrack]);

  if (!open) return null;

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!adminToken) {
      onNotify?.('Lütfen önce öğretmen paneline PIN ile giriş yapın.', 'error');
      return;
    }
    const chosenOutcome = outcomes.find((o) => o.code === outcomeCode);
    const topicText = customTopic.trim() || chosenOutcome?.title || `${grade}. Sınıf Matematik`;

    setLoading(true);
    setSavedToPool(false);
    try {
      const resp = await fetch('/api/soru-uret', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          grade,
          outcomeCode: chosenOutcome?.code || '',
          topic: topicText,
          difficulty,
          count,
          outputType,
          withVisuals,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || 'Soru üretilemedi.');
      }
      setResult({
        title: data.title,
        questions: data.questions || [],
        grade,
        outcomeCode: chosenOutcome?.code || `MAT.${grade}.1`,
        outcomeTitle: topicText,
        difficulty,
      });
      onNotify?.(`${(data.questions || []).length} adet soru başarıyla üretildi!`);
    } catch (err) {
      onNotify?.(err?.message || 'AI soru üretimi başarısız oldu.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAllToPool = async () => {
    if (!result?.questions?.length) return;
    const newItems = result.questions.map((q, idx) => ({
      id: `ai-${Date.now()}-${idx}`,
      grade: Number(result.grade),
      outcomeCode: q.outcomeCode || result.outcomeCode,
      outcomeTitle: result.outcomeTitle,
      difficulty: result.difficulty,
      text: q.stem,
      options: Array.isArray(q.options) ? q.options : [],
      answer: `${q.correctAnswer}${q.solution ? ` — ${q.solution}` : ''}`,
      imageData: q.diagramDataUrl || '',
    }));
    const currentPool = Array.isArray(questionPool) ? questionPool : [];
    await onSavePool([...newItems, ...currentPool]);
    setSavedToPool(true);
    onNotify?.('Üretilen sorular Soru Havuzunuza kaydedildi! PDF Üretici ile yazdırabilirsiniz.');
  };

  return (
    <div
      className="hh-fade-anim fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="hh-sheet-anim bg-white rounded-t-3xl sm:rounded-3xl max-w-3xl w-full max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200 pwa-safe-bottom"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-600 to-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900">
                AI Soru Üretim Merkezi (Gemini)
              </h3>
              <p className="text-[11px] font-semibold text-slate-500">
                MEB müfredatına uygun özgün sorular üretin, havuza kaydedip PDF çıkarın
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
          <form onSubmit={handleGenerate} className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
            <div className="grid sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Sınıf</label>
                <select
                  value={grade}
                  onChange={(e) => {
                    setGrade(Number(e.target.value));
                    setOutcomeCode('');
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold"
                >
                  {[5, 6, 7, 8, 9, 10, 11, 12].map((g) => (
                    <option key={g} value={g}>
                      {g}. Sınıf
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Zorluk</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold"
                >
                  <option>Temel</option>
                  <option>Orta</option>
                  <option>Yeni Nesil</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Soru Sayısı</label>
                <select
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold"
                >
                  <option value={3}>3 Soru</option>
                  <option value={5}>5 Soru</option>
                  <option value={8}>8 Soru</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Çıktı Türü</label>
                <select
                  value={outputType}
                  onChange={(e) => setOutputType(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold"
                >
                  <option>Test</option>
                  <option>Yazılı</option>
                  <option>Ders Notu</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">MEB Kazanımı</label>
                <select
                  value={outcomeCode}
                  onChange={(e) => setOutcomeCode(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                >
                  <option value="">Kazanım seçin (veya sağa konu yazın)</option>
                  {outcomes.map((oc) => (
                    <option key={oc.code} value={oc.code}>
                      {oc.code} — {oc.title.slice(0, 65)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Özel Konu / Yönerge (Ops.)</label>
                <input
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="Örn: Kareköklü sayılarda günlük hayat problemi..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={withVisuals}
                onChange={(e) => setWithVisuals(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Görsel Diyagram / Şekil Üret (Üçgen, Grafik, Kesir, Sayı Doğrusu vb.)</span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 disabled:opacity-60 text-white font-black py-2.5 text-xs sm:text-sm shadow"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
              <span>{loading ? 'Sorular Üretiliyor...' : 'Soru Üret'}</span>
            </button>
          </form>

          {result && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs sm:text-sm font-black text-slate-900">{result.title}</div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={savedToPool}
                    onClick={handleSaveAllToPool}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-black px-3 py-1.5 text-xs shadow"
                  >
                    {savedToPool ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    <span>{savedToPool ? 'Havuza Kaydedildi' : 'Havuza Kaydet'}</span>
                  </button>
                  {savedToPool && onOpenWorksheetGenerator && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenWorksheetGenerator();
                      }}
                      className="rounded-xl bg-indigo-600 text-white font-extrabold px-3 py-1.5 text-xs"
                    >
                      PDF Üreticiye Geç →
                    </button>
                  )}
                </div>
              </div>

              {result.questions.map((q, idx) => (
                <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 text-xs">
                  <div className="font-black text-indigo-700">
                    Soru {idx + 1} {q.outcomeCode ? `• [${q.outcomeCode}]` : ''}
                  </div>
                  <p className="font-bold text-slate-900 text-sm leading-relaxed">{q.stem}</p>
                  {q.diagramDataUrl && (
                    <div className="py-1">
                      <img
                        src={q.diagramDataUrl}
                        alt={`Soru ${idx + 1} görsel diyagramı`}
                        className="max-h-52 w-auto max-w-full rounded-xl border border-slate-200 bg-white p-1"
                      />
                    </div>
                  )}
                  {Array.isArray(q.options) && q.options.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5 font-semibold">
                          {['A', 'B', 'C', 'D'][oIdx]}) {opt}
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 text-emerald-900 space-y-0.5">
                    <div className="font-black">Doğru Cevap: {q.correctAnswer}</div>
                    <div className="font-medium">{q.solution}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

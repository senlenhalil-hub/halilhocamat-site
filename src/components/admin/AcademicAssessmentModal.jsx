import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, Plus, Trash2, X } from 'lucide-react';
import { DIFFICULTY_META, ERROR_REASONS } from '../../lib/academicAnalysisEngine';
import { getIstanbulTodayIso } from '../../lib/dateTr';

function createEmptyQuestion(idx, defaultTopic = '', defaultOutcome = '') {
  return {
    id: `q-${Date.now()}-${idx}`,
    questionNo: idx + 1,
    topic: defaultTopic,
    outcomeCode: defaultOutcome,
    difficulty: 'medium',
    result: 'correct',
    teacherErrorReason: 'unknown',
    studentErrorReason: 'unknown',
    durationSec: '',
  };
}

export default function AcademicAssessmentModal({
  open,
  onClose,
  students = [],
  defaultStudentCode = '',
  editingAssessment = null, // { studentCode, assessment }
  onSave,
}) {
  const [studentCode, setStudentCode] = useState(defaultStudentCode || students[0]?.code || '');
  const [mode, setMode] = useState('quick'); // 'quick' | 'detailed'
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(() => getIstanbulTodayIso());
  const [grade, setGrade] = useState('8. Sınıf');
  const [comparableGroup, setComparableGroup] = useState('deneme');
  const [questionCount, setQuestionCount] = useState(20);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [blank, setBlank] = useState(0);
  const [topic, setTopic] = useState('');
  const [outcomeCode, setOutcomeCode] = useState('');
  const [difficulty, setDifficulty] = useState('unknown');
  const [durationMin, setDurationMin] = useState('');
  const [questions, setQuestions] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    if (editingAssessment?.assessment) {
      const a = editingAssessment.assessment;
      setStudentCode(editingAssessment.studentCode || defaultStudentCode || students[0]?.code || '');
      setMode(a.mode || (a.questions?.length ? 'detailed' : 'quick'));
      setTitle(a.title || '');
      setDate(a.date || getIstanbulTodayIso());
      setGrade(a.grade || '8. Sınıf');
      setComparableGroup(a.comparableGroup || 'deneme');
      setQuestionCount(Number(a.questionCount || 20));
      setCorrect(Number(a.correct || 0));
      setWrong(Number(a.wrong || 0));
      setBlank(Number(a.blank || 0));
      setTopic(a.topic || '');
      setOutcomeCode(a.outcomeCode || '');
      setDifficulty(a.difficulty || 'unknown');
      setDurationMin(a.durationMin ? String(a.durationMin) : '');
      setQuestions(Array.isArray(a.questions) ? a.questions : []);
    } else {
      const selCode = defaultStudentCode || students[0]?.code || '';
      const selStudent = students.find((s) => s.code === selCode);
      setStudentCode(selCode);
      setMode('quick');
      setTitle('');
      setDate(getIstanbulTodayIso());
      setGrade(selStudent?.grade || '8. Sınıf');
      setComparableGroup('deneme');
      setQuestionCount(20);
      setCorrect(0);
      setWrong(0);
      setBlank(0);
      setTopic('');
      setOutcomeCode('');
      setDifficulty('unknown');
      setDurationMin('');
      setQuestions([]);
    }
  }, [open, editingAssessment, defaultStudentCode, students]);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const quickSum = Number(correct || 0) + Number(wrong || 0) + Number(blank || 0);
  const quickMismatch = mode === 'quick' && quickSum !== Number(questionCount || 0);

  const detailedCorrect = questions.filter((q) => q.result === 'correct').length;
  const detailedWrong = questions.filter((q) => q.result === 'wrong').length;
  const detailedBlank = questions.filter((q) => q.result === 'blank').length;

  const handleAddQuestionRow = () => {
    setQuestions((prev) => [...prev, createEmptyQuestion(prev.length, topic, outcomeCode)]);
  };

  const handleGenerateQuestionRows = (n) => {
    const count = Math.max(1, Math.min(40, Number(n) || 5));
    setQuestions(Array.from({ length: count }, (_, i) => createEmptyQuestion(i, topic, outcomeCode)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!studentCode) {
      setErrorMsg('Lütfen öğrenci seçin.');
      return;
    }
    if (!title.trim()) {
      setErrorMsg('Lütfen sınav veya ölçüm adını yazın.');
      return;
    }

    if (mode === 'quick') {
      const total = Number(questionCount || 0);
      if (total <= 0) {
        setErrorMsg('Soru sayısı en az 1 olmalıdır.');
        return;
      }
      if (quickSum !== total) {
        setErrorMsg(
          `Doğru (${correct}) + Yanlış (${wrong}) + Boş (${blank}) = ${quickSum}, soru sayısı (${total}) ile uyuşmuyor.`
        );
        return;
      }
    } else if (questions.length === 0) {
      setErrorMsg('Detaylı kayıtta en az 1 soru satırı eklemelisiniz.');
      return;
    }

    const payload = {
      id: editingAssessment?.assessment?.id || `asm-${Date.now()}`,
      title: title.trim(),
      date: date || getIstanbulTodayIso(),
      grade: grade.trim(),
      mode,
      comparableGroup,
      questionCount: mode === 'detailed' ? questions.length : Number(questionCount),
      correct: mode === 'detailed' ? detailedCorrect : Number(correct),
      wrong: mode === 'detailed' ? detailedWrong : Number(wrong),
      blank: mode === 'detailed' ? detailedBlank : Number(blank),
      topic: topic.trim(),
      outcomeCode: outcomeCode.trim(),
      difficulty: mode === 'detailed' ? 'unknown' : difficulty,
      durationMin: durationMin ? Number(durationMin) : null,
      questions: mode === 'detailed' ? questions : [],
      updatedAt: new Date().toISOString(),
    };

    setSaving(true);
    try {
      await onSave?.(studentCode, payload, Boolean(editingAssessment?.assessment));
      onClose?.();
    } catch (err) {
      setErrorMsg(err?.message || 'Sınav kaydı kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sınav ve Ölçüm Kaydı"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      className="fixed inset-0 z-[999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
    >
      <div className="w-full max-w-3xl max-h-[92dvh] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              {editingAssessment?.assessment ? 'Sınav Kaydını Düzenle' : 'Yeni Sınav / Ölçüm Kaydı'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hızlı özet veya soru bazlı detaylı analiz kaydı oluşturun.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {errorMsg && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-800 px-3.5 py-2.5 text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Mod Seçici */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 dark:bg-slate-800 p-1">
            {[
              { id: 'quick', label: 'Hızlı Kayıt (Özet)' },
              { id: 'detailed', label: 'Detaylı Kayıt (Soru Bazlı)' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`min-h-[42px] rounded-xl text-xs font-extrabold transition ${
                  mode === m.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Temel Alanlar */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Öğrenci *
              </label>
              <select
                value={studentCode}
                disabled={Boolean(editingAssessment?.assessment)}
                onChange={(e) => {
                  const code = e.target.value;
                  setStudentCode(code);
                  const st = students.find((s) => s.code === code);
                  if (st?.grade) setGrade(st.grade);
                }}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white"
              >
                {students.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.name} ({s.grade || s.code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Sınav / Ölçüm Adı *
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn: LGS Matematik Deneme 4"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Tarih *
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Ölçüm Türü
                </label>
                <select
                  value={comparableGroup}
                  onChange={(e) => setComparableGroup(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs font-bold text-slate-900 dark:text-white"
                >
                  <option value="deneme">Deneme Sınavı</option>
                  <option value="yazili">Okul Yazılısı</option>
                  <option value="tarama">Konu Tarama</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Süre (dk)
                </label>
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={durationMin}
                  onChange={(e) => setDurationMin(e.target.value)}
                  placeholder="İsteğe bağlı"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Konu (Opsiyonel)
              </label>
              <input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Örn: Kareköklü İfadeler"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Kazanım Kodu (Opsiyonel)
              </label>
              <input
                value={outcomeCode}
                onChange={(e) => setOutcomeCode(e.target.value)}
                placeholder="Örn: M.8.1.3.2"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
              />
            </div>
            {mode === 'quick' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Genel Zorluk
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs font-bold text-slate-900 dark:text-white"
                >
                  {Object.values(DIFFICULTY_META).map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* HIZLI KAYIT D/Y/B */}
          {mode === 'quick' ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-3.5 space-y-2.5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Soru Sayısı *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm font-extrabold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-emerald-700 dark:text-emerald-300 mb-1">
                    Doğru
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={correct}
                    onChange={(e) => setCorrect(Number(e.target.value))}
                    className="w-full min-h-[44px] rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 px-3 text-sm font-extrabold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-rose-700 dark:text-rose-300 mb-1">
                    Yanlış
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={wrong}
                    onChange={(e) => setWrong(Number(e.target.value))}
                    className="w-full min-h-[44px] rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-slate-900 px-3 text-sm font-extrabold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-amber-700 dark:text-amber-300 mb-1">
                    Boş
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={blank}
                    onChange={(e) => setBlank(Number(e.target.value))}
                    className="w-full min-h-[44px] rounded-xl border border-amber-200 dark:border-amber-800 bg-white dark:bg-slate-900 px-3 text-sm font-extrabold text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              {quickMismatch ? (
                <div className="text-xs font-bold text-rose-600 dark:text-rose-400">
                  ⚠ D ({correct}) + Y ({wrong}) + B ({blank}) = {quickSum} ≠ Soru Sayısı ({questionCount})
                </div>
              ) : (
                <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    Toplam uyumlu • Ham Başarı: %
                    {questionCount > 0 ? Math.round((correct / questionCount) * 1000) / 10 : 0}
                  </span>
                </div>
              )}
            </div>
          ) : (
            /* DETAYLI SORU BAZLI KAYIT */
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  Soru Satırları ({questions.length} soru • D:{detailedCorrect} Y:{detailedWrong} B:{detailedBlank})
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleGenerateQuestionRows(5)}
                    className="rounded-lg bg-slate-200 dark:bg-slate-700 px-2.5 py-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-100"
                  >
                    +5 Satır Kur
                  </button>
                  <button
                    type="button"
                    onClick={handleAddQuestionRow}
                    className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-2.5 py-1.5 text-[11px] font-bold text-white inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Soru Ekle</span>
                  </button>
                </div>
              </div>

              {questions.length === 0 ? (
                <div className="text-xs text-slate-500 text-center py-4">
                  Henüz soru satırı eklenmedi. Yukarıdaki &quot;Soru Ekle&quot; butonuna basın.
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {questions.map((q, idx) => (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 grid grid-cols-2 sm:grid-cols-6 gap-2 items-center"
                    >
                      <input
                        value={q.topic}
                        onChange={(e) =>
                          setQuestions((p) =>
                            p.map((x, i) => (i === idx ? { ...x, topic: e.target.value } : x))
                          )
                        }
                        placeholder={`S${idx + 1} Konu`}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-2 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                      <input
                        value={q.outcomeCode}
                        onChange={(e) =>
                          setQuestions((p) =>
                            p.map((x, i) => (i === idx ? { ...x, outcomeCode: e.target.value } : x))
                          )
                        }
                        placeholder="Kazanım"
                        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-2 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                      <select
                        value={q.difficulty}
                        onChange={(e) =>
                          setQuestions((p) =>
                            p.map((x, i) => (i === idx ? { ...x, difficulty: e.target.value } : x))
                          )
                        }
                        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-xs text-slate-900 dark:text-white"
                      >
                        {Object.values(DIFFICULTY_META).map((d) => (
                          <option key={d.id} value={d.id}>{d.label}</option>
                        ))}
                      </select>
                      <select
                        value={q.result}
                        onChange={(e) =>
                          setQuestions((p) =>
                            p.map((x, i) => (i === idx ? { ...x, result: e.target.value } : x))
                          )
                        }
                        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-xs font-bold text-slate-900 dark:text-white"
                      >
                        <option value="correct">Doğru</option>
                        <option value="wrong">Yanlış</option>
                        <option value="blank">Boş</option>
                      </select>
                      <select
                        disabled={q.result !== 'wrong'}
                        value={q.teacherErrorReason}
                        onChange={(e) =>
                          setQuestions((p) =>
                            p.map((x, i) =>
                              i === idx ? { ...x, teacherErrorReason: e.target.value } : x
                            )
                          )
                        }
                        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-xs text-slate-900 dark:text-white disabled:opacity-40"
                      >
                        {ERROR_REASONS.map((r) => (
                          <option key={r.id} value={r.id}>{r.label}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setQuestions((p) => p.filter((_, i) => i !== idx))}
                        className="min-h-[34px] rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center"
                        aria-label="Soru sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="pt-2 flex justify-end gap-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={saving || quickMismatch}
              className="min-h-[44px] px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-extrabold"
            >
              {saving ? 'Kaydediliyor...' : 'Sınav Kaydını Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  HelpCircle,
  Loader2,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import CurriculumTopicPicker from '../CurriculumTopicPicker';
import { DEFAULT_COMMENT_PRESETS } from './TeacherTemplatesModal';
import {
  DEFAULT_PUBLISHERS,
  formatIsoDateTr,
  loadCustomPublishers,
  saveCustomPublisher,
} from '../../data/homeworkPublishers';
import {
  buildFinishLessonWhatsAppMessage,
  getParentPhone,
} from '../../lib/whatsappTemplates';

const DRAFT_PREFIX = 'halilhocamat_finish_lesson_draft_v1_';

const STATUS_CHOICES = [
  { id: 'green', label: 'İyi', activeClass: 'bg-emerald-600 text-white border-emerald-600' },
  { id: 'yellow', label: 'Orta', activeClass: 'bg-amber-500 text-slate-950 border-amber-500' },
  { id: 'red', label: 'Gelişmeli', activeClass: 'bg-rose-600 text-white border-rose-600' },
];

import { addDaysIstanbulIso, getIstanbulTodayIso } from '../../lib/dateTr';

function getTodayIso() {
  return getIstanbulTodayIso();
}

function addDaysIso(iso, days) {
  return addDaysIstanbulIso(iso || getTodayIso(), days);
}

export default function FinishLessonModal({
  open,
  student,
  onClose,
  templates,
  onSaveAndNotify,
  onQuickPlanNextTopic,
  onNotify,
  buildWhatsAppUrl,
  settings,
}) {
  const [attendance, setAttendance] = useState('');
  const [understanding, setUnderstanding] = useState('');
  const [lessonDate, setLessonDate] = useState(getTodayIso());
  const [topicTitle, setTopicTitle] = useState('');
  const [topicOutcomeCode, setTopicOutcomeCode] = useState('');
  const [modeKonu, setModeKonu] = useState(true);
  const [modeSoru, setModeSoru] = useState(false);
  const [showCurriculum, setShowCurriculum] = useState(false);
  const [suggestedNext, setSuggestedNext] = useState(null);
  const [nextAdded, setNextAdded] = useState(false);

  const [homeworkTitle, setHomeworkTitle] = useState('');
  const [homeworkDue, setHomeworkDue] = useState('Bir sonraki derse kadar');
  const [customPublishers, setCustomPublishers] = useState(() => loadCustomPublishers());
  const [showAddPublisher, setShowAddPublisher] = useState(false);
  const [newPublisherName, setNewPublisherName] = useState('');

  const [parentComment, setParentComment] = useState('');
  const [eveningQuestion, setEveningQuestion] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const lastTopic = useMemo(() => {
    const list = Array.isArray(student?.topics) ? student.topics : [];
    return list[0] || null;
  }, [student]);

  const lastLog = useMemo(() => {
    const logs = Array.isArray(student?.lessonLogs) ? student.lessonLogs : [];
    return logs[0] || null;
  }, [student]);

  const hwTemplates = useMemo(
    () => (Array.isArray(templates) ? templates.filter((t) => t.type === 'homework') : []),
    [templates]
  );
  const commentTemplates = useMemo(
    () => (Array.isArray(templates) ? templates.filter((t) => t.type === 'comment') : []),
    [templates]
  );

  const allPublishers = useMemo(
    () => [...DEFAULT_PUBLISHERS, ...customPublishers],
    [customPublishers]
  );

  useEffect(() => {
    if (!open || !student?.code) return;
    setErrorMsg('');
    setShowCurriculum(false);
    setSuggestedNext(null);
    setNextAdded(false);
    const draftKey = `${DRAFT_PREFIX}${student.code}`;
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        const d = JSON.parse(raw);
        setAttendance(d.attendance || '');
        setUnderstanding(d.understanding || '');
        setLessonDate(d.lessonDate || getTodayIso());
        setTopicTitle(d.topicTitle ?? (lastTopic?.title || ''));
        setTopicOutcomeCode(d.topicOutcomeCode ?? (lastTopic?.outcomeCode || ''));
        setModeKonu(d.modeKonu !== undefined ? Boolean(d.modeKonu) : true);
        setModeSoru(Boolean(d.modeSoru));
        setHomeworkTitle(d.homeworkTitle || '');
        setHomeworkDue(d.homeworkDue || 'Bir sonraki derse kadar');
        setParentComment(d.parentComment || '');
        setEveningQuestion(d.eveningQuestion || '');
        return;
      }
    } catch {
      // ignore draft parse errors
    }
    setAttendance('');
    setUnderstanding('');
    setLessonDate(getTodayIso());
    setTopicTitle(lastTopic?.title || '');
    setTopicOutcomeCode(lastTopic?.outcomeCode || '');
    setModeKonu(true);
    setModeSoru(false);
    setHomeworkTitle('');
    setHomeworkDue('Bir sonraki derse kadar');
    setParentComment('');
    setEveningQuestion('');
  }, [open, student?.code, lastTopic?.title, lastTopic?.outcomeCode]);

  useEffect(() => {
    if (!open || !student?.code) return;
    const draftKey = `${DRAFT_PREFIX}${student.code}`;
    try {
      localStorage.setItem(
        draftKey,
        JSON.stringify({
          attendance,
          understanding,
          lessonDate,
          topicTitle,
          topicOutcomeCode,
          modeKonu,
          modeSoru,
          homeworkTitle,
          homeworkDue,
          parentComment,
          eveningQuestion,
        })
      );
    } catch {
      // ignore quota
    }
  }, [
    open,
    student?.code,
    attendance,
    understanding,
    lessonDate,
    topicTitle,
    topicOutcomeCode,
    modeKonu,
    modeSoru,
    homeworkTitle,
    homeworkDue,
    parentComment,
    eveningQuestion,
  ]);

  if (!open || !student) return null;

  const handleCopyLastLesson = () => {
    const prevTopic = lastLog?.topicSummary || lastTopic?.title || '';
    const prevComment = lastLog?.teacherNote || student.weeklyNote || '';
    const prevHw = lastLog?.homeworkGiven || (student.homeworks?.[0]?.title || '');
    if (prevTopic) setTopicTitle(prevTopic);
    if (prevComment) setParentComment(prevComment);
    if (prevHw) setHomeworkTitle(prevHw);
    if (!eveningQuestion && prevTopic) {
      setEveningQuestion(`Bugün işlediğimiz "${prevTopic}" konusunda en çok hangi örnek ilgini çekti?`);
    }
    onNotify?.('Son ders bilgileri kopyalandı.');
  };

  const suggestEveningQuestion = () => {
    const base = topicTitle.trim() || 'bugünkü matematik konusu';
    setEveningQuestion(
      `Bugün ${student?.name?.split(' ')[0] || 'öğrencimiz'} ile "${base}" konusunu işledik. Akşam ona "Bu konudaki en önemli mantık adımı neydi, bir örnekle anlatır mısın?" diye sorabilirsiniz.`
    );
  };

  useEffect(() => {
    if (!open || !topicTitle.trim() || eveningQuestion.trim()) return;
    const base = topicTitle.trim();
    setEveningQuestion(
      `Bugün "${base}" konusunu işledik. Akşam ona "Bu konuda öğrendiğin en pratik kuralı bir örnekle anlatır mısın?" diye sorabilirsiniz.`
    );
  }, [open, topicTitle]);

  const handleSelectPublisher = (pub) => {
    setHomeworkTitle((prev) => {
      const clean = prev.trim();
      if (!clean) return `${pub} — `;
      if (clean.toLowerCase().startsWith(pub.toLowerCase())) return prev;
      return `${pub} — ${clean}`;
    });
  };

  const handleAddCustomPublisher = () => {
    const name = newPublisherName.trim();
    if (!name) return;
    const next = saveCustomPublisher(name);
    setCustomPublishers(next);
    handleSelectPublisher(name);
    setNewPublisherName('');
    setShowAddPublisher(false);
    onNotify?.(`"${name}" yayın listesine eklendi.`);
  };

  const handleQuickAddNextTopic = async () => {
    if (!suggestedNext?.title) return;
    const nextDate = addDaysIso(lessonDate || getTodayIso(), 7);
    if (onQuickPlanNextTopic) {
      await onQuickPlanNextTopic(student, {
        date: nextDate,
        time: student?.plannedLessons?.[0]?.time || '18:00',
        title: `Sonraki Konu: ${suggestedNext.title}`,
      });
    }
    setNextAdded(true);
    onNotify?.(`Haftaya (${formatIsoDateTr(nextDate)}) için "${suggestedNext.title}" eklendi.`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!attendance || !understanding) {
      setErrorMsg('Lütfen katılım ve anlama düzeyini seçin.');
      return;
    }
    if (!topicTitle.trim()) {
      setErrorMsg('Lütfen işlenen konuyu yazın veya müfredattan seçin.');
      return;
    }

    const modeTags = [];
    if (modeKonu) modeTags.push('Konu Anlatımı');
    if (modeSoru) modeTags.push('Soru Çözümü');
    const cleanBaseTopic = topicTitle.trim();
    const finalTopic =
      modeTags.length > 0 && !cleanBaseTopic.includes('Konu Anlatımı') && !cleanBaseTopic.includes('Soru Çözümü')
        ? `${cleanBaseTopic} (${modeTags.join(' + ')})`
        : cleanBaseTopic;

    const finalDue = /^\d{4}-\d{2}-\d{2}$/.test(homeworkDue)
      ? formatIsoDateTr(homeworkDue)
      : homeworkDue.trim() || 'Bir sonraki derse kadar';

    setSaving(true);
    try {
      await onSaveAndNotify({
        student,
        lessonDate: lessonDate || getTodayIso(),
        attendance,
        understanding,
        topicTitle: finalTopic,
        topicOutcomeCode: topicOutcomeCode.trim(),
        homeworkTitle: homeworkTitle.trim(),
        homeworkDue: finalDue,
        parentComment: parentComment.trim(),
        eveningQuestion: eveningQuestion.trim(),
      });
      try {
        localStorage.removeItem(`${DRAFT_PREFIX}${student.code}`);
      } catch {
        // ignore
      }
      onClose();
    } catch (err) {
      const msg = err?.message || 'Ders kaydedilirken bir hata oluştu.';
      setErrorMsg(msg);
      onNotify?.(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-2xl bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300">
                Dersi Bitir
              </span>
              <span className="text-xs text-slate-400">Otomatik taslak açık</span>
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate mt-0.5">
              {student.name} ({student.grade || student.code})
            </h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyLastLesson}
              className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Son dersi kopyala</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200"
              aria-label="Kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-900 px-3.5 py-2.5 text-xs font-bold text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          {/* 1. Katılım & Anlama */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                Derse Katılım *
              </label>
              <div className="grid grid-cols-3 gap-2">
                {STATUS_CHOICES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setAttendance(c.id)}
                    className={`min-h-[44px] rounded-xl border text-xs font-bold transition ${
                      attendance === c.id
                        ? c.activeClass
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                Konu Anlama Düzeyi *
              </label>
              <div className="grid grid-cols-3 gap-2">
                {STATUS_CHOICES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setUnderstanding(c.id)}
                    className={`min-h-[44px] rounded-xl border text-xs font-bold transition ${
                      understanding === c.id
                        ? c.activeClass
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 2. İşlenen Konu + Konu Anlatımı / Soru Çözümü + Müfredat */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                İşlenen Konu *
              </label>
              <button
                type="button"
                onClick={() => setShowCurriculum((v) => !v)}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                {showCurriculum ? 'Müfredat listesini gizle' : 'Müfredattan konu seç'}
              </button>
            </div>

            <div className="grid sm:grid-cols-[150px_1fr] gap-2">
              <input
                type="date"
                value={lessonDate}
                onChange={(e) => setLessonDate(e.target.value)}
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-slate-900 dark:text-white"
              />
              <input
                value={topicTitle}
                onChange={(e) => setTopicTitle(e.target.value)}
                placeholder="Örn: Kareköklü İfadeler ve Yaklaşık Değer"
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-white"
              />
            </div>

            {/* Konu Anlatımı & Soru Çözümü seçenekleri */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setModeKonu((v) => !v)}
                className={`min-h-[38px] px-3 rounded-xl border text-xs font-bold transition ${
                  modeKonu
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {modeKonu ? '✓ ' : ''}Konu Anlatımı
              </button>
              <button
                type="button"
                onClick={() => setModeSoru((v) => !v)}
                className={`min-h-[38px] px-3 rounded-xl border text-xs font-bold transition ${
                  modeSoru
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {modeSoru ? '✓ ' : ''}Soru Çözümü
              </button>
            </div>

            {showCurriculum && (
              <div className="pt-1">
                <CurriculumTopicPicker
                  student={student}
                  studentGrade={student.grade}
                  onPick={(payload) => {
                    setTopicTitle(payload.title);
                    setTopicOutcomeCode(payload.code || '');
                    setSuggestedNext(payload.nextOutcome || null);
                    setNextAdded(false);
                    setShowCurriculum(false);
                  }}
                />
              </div>
            )}

            {/* Haftaya için otomatik önerilen sonraki konu */}
            {suggestedNext && (
              <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 p-3 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10.5px] font-extrabold text-indigo-700 dark:text-indigo-300 uppercase">
                    Haftaya Önerilen Sonraki Konu
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {suggestedNext.title}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={nextAdded}
                  onClick={handleQuickAddNextTopic}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-extrabold shrink-0 inline-flex items-center gap-1 ${
                    nextAdded
                      ? 'bg-emerald-600 text-white'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{nextAdded ? 'Haftaya Eklendi ✓' : '+ Haftaya Ekle'}</span>
                </button>
              </div>
            )}
          </div>

          {/* 3. İsteğe Bağlı Ödev + Yayınlar + Son Tarih */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <ClipboardCheck className="w-3.5 h-3.5 text-indigo-600" />
              Ödev (İsteğe Bağlı)
            </label>

            {/* Popüler & Özel Yayınlar */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {allPublishers.map((pub) => (
                  <button
                    key={pub}
                    type="button"
                    onClick={() => handleSelectPublisher(pub)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-indigo-400 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-200"
                  >
                    + {pub}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowAddPublisher((v) => !v)}
                  className="rounded-lg border border-dashed border-indigo-300 dark:border-indigo-700 px-2.5 py-1 text-[11px] font-extrabold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Ek Yayın Ekle</span>
                </button>
              </div>

              {showAddPublisher && (
                <div className="flex gap-2">
                  <input
                    value={newPublisherName}
                    onChange={(e) => setNewPublisherName(e.target.value)}
                    placeholder="Yayın adı (Örn: Arı Yayıncılık)"
                    className="flex-1 min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomPublisher}
                    className="min-h-[38px] px-3 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                  >
                    Ekle
                  </button>
                </div>
              )}
            </div>

            {hwTemplates.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {hwTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setHomeworkTitle(tpl.content)}
                    className="rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/50 px-2.5 py-1.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-300"
                  >
                    ★ {tpl.title}
                  </button>
                ))}
              </div>
            )}

            <input
              value={homeworkTitle}
              onChange={(e) => setHomeworkTitle(e.target.value)}
              placeholder="Örn: Fenomen — Test 4-5 (24 soru)"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-white"
            />

            {/* Son Tarih: Bir sonraki derse kadar VEYA Takvim */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setHomeworkDue('Bir sonraki derse kadar')}
                className={`min-h-[42px] px-3 rounded-xl border text-xs font-bold transition ${
                  homeworkDue === 'Bir sonraki derse kadar'
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                Bir sonraki derse kadar
              </button>
              <div className="flex items-center gap-1.5 flex-1 min-w-[160px]">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 shrink-0">
                  veya Takvim:
                </span>
                <input
                  type="date"
                  value={/^\d{4}-\d{2}-\d{2}$/.test(homeworkDue) ? homeworkDue : ''}
                  onChange={(e) => setHomeworkDue(e.target.value || 'Bir sonraki derse kadar')}
                  className="flex-1 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* 4. Veliye Yorum & Akşam Sorusu */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Veliye Ders Yorumu
            </label>
            <div className="flex flex-wrap gap-1.5">
              {DEFAULT_COMMENT_PRESETS.map((txt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setParentComment(txt)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300 text-left"
                >
                  {txt}
                </button>
              ))}
              {commentTemplates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setParentComment(tpl.content)}
                  className="rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/50 px-2.5 py-1.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-300"
                >
                  ★ {tpl.title}
                </button>
              ))}
            </div>
            <textarea
              rows={2}
              value={parentComment}
              onChange={(e) => setParentComment(e.target.value)}
              placeholder="Veliye kısa ders değerlendirmesi..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
                Velinin Akşam Sorabileceği Soru
              </label>
              <button
                type="button"
                onClick={suggestEveningQuestion}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Otomatik öner
              </button>
            </div>
            <input
              value={eveningQuestion}
              onChange={(e) => setEveningQuestion(e.target.value)}
              placeholder="Örn: Bugün öğrendiğin kuralı bana bir örnekle anlatır mısın?"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-200"
            >
              Vazgeç
            </button>
            {buildWhatsAppUrl && (
              <a
                href={buildWhatsAppUrl(
                  getParentPhone(student, settings?.whatsappNumber),
                  buildFinishLessonWhatsAppMessage(student, {
                    topicTitle: topicTitle.trim(),
                    attendance,
                    understanding,
                    homeworkTitle: homeworkTitle.trim(),
                    homeworkDue: /^\d{4}-\d{2}-\d{2}$/.test(homeworkDue)
                      ? formatIsoDateTr(homeworkDue)
                      : homeworkDue.trim(),
                    parentComment: parentComment.trim(),
                    eveningQuestion: eveningQuestion.trim(),
                  })
                )}
                target="_blank"
                rel="noreferrer"
                className="min-h-[48px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp&apos;tan Veliye Gönder</span>
              </a>
            )}
            <button
              type="submit"
              disabled={saving}
              className="min-h-[48px] px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{saving ? 'Kaydediliyor...' : 'Kaydet ve Veliye Gönder'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

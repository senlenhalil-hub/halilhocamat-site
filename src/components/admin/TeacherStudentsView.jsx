import React, { useMemo, useState } from 'react';
import {
  Archive,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  ClipboardCheck,
  Copy,
  CreditCard,
  Eye,
  LineChart,
  MessageSquare,
  Phone,
  Pin,
  Plus,
  Printer,
  Search,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import LessonPackageTracker from '../LessonPackageTracker';
import CurriculumProgressMap from '../CurriculumProgressMap';
import LevelProgressCard from '../gamification/LevelProgressCard';
import TeacherXpAwardForm from '../gamification/TeacherXpAwardForm';
import AdminQuestionInbox from './AdminQuestionInbox';
import TeacherPaymentTracker from './TeacherPaymentTracker';
import {
  DEFAULT_PUBLISHERS,
  formatIsoDateTr,
  loadCustomPublishers,
  saveCustomPublisher,
} from '../../data/homeworkPublishers';
import {
  buildParentStatusMessage,
  formatParentSalutation,
  getParentPhone,
} from '../../lib/whatsappTemplates';

function trNorm(str) {
  return String(str || '')
    .toLocaleLowerCase('tr-TR')
    .trim();
}

function getNextLesson(student) {
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = (student?.plannedLessons || [])
    .filter((ls) => !ls.date || ls.date >= today)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  return upcoming[0] || null;
}

function getStatusBadge(student) {
  const u = student?.understanding;
  if (u === 'red') return { dot: 'bg-rose-500', text: 'İlgi Gerekli' };
  if (u === 'yellow') return { dot: 'bg-amber-500', text: 'Orta' };
  return { dot: 'bg-emerald-500', text: 'İyi' };
}

function formatGradeLabel(grade) {
  const s = String(grade || '').trim();
  if (!s) return '';
  if (/^\d{1,2}$/.test(s)) return `${s}. Sınıf`;
  return s;
}

export default function TeacherStudentsView({
  students,
  setStudents,
  editingStudentCode,
  setEditingStudentCode,
  studentSubTab,
  setStudentSubTab,
  adminSession,
  payments,
  needsMigration,
  templates,
  onSavePayments,
  onScheduleUndo,
  onOpenAddStudent,
  onOpenFinishLesson,
  ScoreChart,
  onOpenWorksheetGenerator,
  onOpenAiGenerator,
  onPreviewStudentPortal,
  onUpdateStudent,
  onNotifyParentPush,
  onApproveHomework,
  onAddHomework,
  onDeleteHomework,
  onAddPlannedLesson,
  onDeletePlannedLesson,
  onAddScore,
  onDeleteScore,
  onSaveProfilePatch,
  buildWhatsAppUrl,
  settings,
  onNotify,
}) {
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [tasksSavedAt, setTasksSavedAt] = useState(0);
  const [showArchived, setShowArchived] = useState(false);
  const [mobileShowDetail, setMobileShowDetail] = useState(Boolean(editingStudentCode));
  const [xpRefreshKey, setXpRefreshKey] = useState(0);

  // Accordion states (details kept collapsed by default to keep screens uncluttered)
  const [openPackage, setOpenPackage] = useState(false);
  const [openPayment, setOpenPayment] = useState(false);
  const [openCurriculum, setOpenCurriculum] = useState(false);
  const [openXp, setOpenXp] = useState(false);
  const [openQuestions, setOpenQuestions] = useState(false);

  // Quick inline forms
  const [hwTitle, setHwTitle] = useState('');
  const [hwDue, setHwDue] = useState('Bir sonraki derse kadar');
  const [customPublishers, setCustomPublishers] = useState(() => loadCustomPublishers());
  const [showAddPub, setShowAddPub] = useState(false);
  const [newPubName, setNewPubName] = useState('');
  const [planDate, setPlanDate] = useState('');
  const [planTime, setPlanTime] = useState('');
  const [planTitle, setPlanTitle] = useState('');
  const [scoreLabel, setScoreLabel] = useState('');
  const [scoreValue, setScoreValue] = useState('');
  const [profileName, setProfileName] = useState('');
  const [profileGrade, setProfileGrade] = useState('');
  const [profileTarget, setProfileTarget] = useState('');
  const [profileParentName, setProfileParentName] = useState('');
  const [profileParentTitle, setProfileParentTitle] = useState('Hanım');
  const [profileParentPhone, setProfileParentPhone] = useState('');
  const [profileStudentPhone, setProfileStudentPhone] = useState('');
  const [editingProfile, setEditingProfile] = useState(false);

  const grades = useMemo(() => {
    const set = new Set();
    for (const s of students || []) {
      if (s.grade) set.add(s.grade);
    }
    return Array.from(set);
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = trNorm(search);
    const list = (students || []).filter((s) => {
      if (!showArchived && s.archived) return false;
      if (showArchived && !s.archived) return false;
      if (gradeFilter !== 'all' && s.grade !== gradeFilter) return false;
      if (q) {
        const hay = `${trNorm(s.name)} ${trNorm(s.code)} ${trNorm(s.grade)}`;
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    // Sabitlenenler üstte
    list.sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
    return list;
  }, [students, search, gradeFilter, showArchived]);

  const activeStudent = useMemo(
    () =>
      (students || []).find((s) => s.code === editingStudentCode) ||
      filteredStudents[0] ||
      null,
    [students, editingStudentCode, filteredStudents]
  );

  // Birleşik Zaman Çizelgesi (Ders + Ödev + Deneme + Mesaj)
  const timeline = useMemo(() => {
    if (!activeStudent) return [];
    const items = [];
    for (const l of activeStudent.lessonLogs || []) {
      items.push({
        id: `log-${l.id}`,
        kind: 'Ders',
        date: l.date || '',
        title: l.topicSummary || 'Yapılan Ders',
        subtitle: l.teacherNote || (l.homeworkGiven ? `Ödev: ${l.homeworkGiven}` : ''),
        badgeClass: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
      });
    }
    for (const h of activeStudent.homeworks || []) {
      items.push({
        id: `hw-${h.id}`,
        kind: 'Ödev',
        date: h.due || '',
        title: h.title,
        subtitle: `Durum: ${h.status || 'Bekliyor'}`,
        badgeClass:
          h.status === 'Tamamlandı'
            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
      });
    }
    for (const sc of activeStudent.scores || []) {
      items.push({
        id: `sc-${sc.id || sc.label}`,
        kind: 'Deneme',
        date: sc.date || '',
        title: `${sc.label}: ${sc.value} ${activeStudent.scoreUnit || 'Puan'}`,
        subtitle: '',
        badgeClass: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
      });
    }
    if (activeStudent.teacherMessage) {
      items.push({
        id: 'msg-teacher',
        kind: 'Mesaj',
        date: '',
        title: 'Öğrenciye Not',
        subtitle: activeStudent.teacherMessage,
        badgeClass: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
      });
    }
    return items.slice(0, 20);
  }, [activeStudent]);

  const selectStudent = (code) => {
    setEditingStudentCode(code);
    setMobileShowDetail(true);
    setEditingProfile(false);
  };

  const togglePin = async (student) => {
    await onUpdateStudent(student.code, (s) => ({ ...s, pinned: !s.pinned }), {
      message: student.pinned ? 'Sabitleme kaldırıldı.' : 'Öğrenci en üste sabitlendi.',
    });
  };

  const toggleArchive = async (student) => {
    await onUpdateStudent(student.code, (s) => ({ ...s, archived: !s.archived }), {
      message: student.archived ? 'Öğrenci arşivden çıkarıldı.' : 'Öğrenci arşivlendi.',
    });
  };

  const hwTemplates = (templates || []).filter((t) => t.type === 'homework');

  return (
    <div className="grid lg:grid-cols-[320px_1fr] gap-5 items-start">
      {/* SOL: ÖĞRENCİ LİSTESİ */}
      <div className={`space-y-3 lg:sticky lg:top-0 lg:max-h-[calc(100dvh-130px)] lg:overflow-y-auto lg:pr-1 ${mobileShowDetail ? 'hidden lg:block' : 'block'}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Öğrenci ara..."
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-9 pr-3 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <button
            type="button"
            onClick={onOpenAddStudent}
            className="min-h-[44px] px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Öğrenci</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="flex-1 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-xs font-bold text-slate-700 dark:text-slate-200"
          >
            <option value="all">Tüm Sınıflar</option>
            {grades.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowArchived((v) => !v)}
            className={`min-h-[40px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 ${
              showArchived
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            <span>{showArchived ? 'Arşivdekiler' : 'Arşiv'}</span>
          </button>
        </div>

        {filteredStudents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Eşleşen öğrenci bulunamadı.
          </div>
        ) : (
          <div className="space-y-2">
            {filteredStudents.map((s) => {
              const selected = activeStudent?.code === s.code;
              const nextLs = getNextLesson(s);
              const badge = getStatusBadge(s);
              const pendingCount =
                (s.askedQuestions || []).filter((q) => q.status === 'waiting').length +
                (s.homeworks || []).filter((h) => h.studentSubmitted && h.status !== 'Tamamlandı').length;

              return (
                <button
                  key={s.code}
                  type="button"
                  onClick={() => selectStudent(s.code)}
                  className={`w-full text-left rounded-2xl border p-3.5 transition ${
                    selected
                      ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {s.pinned && <Pin className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                      <span className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                        {s.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {pendingCount > 0 && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          {pendingCount}
                        </span>
                      )}
                      <span className={`w-2 h-2 rounded-full ${badge.dot}`} title={badge.text} />
                    </div>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{formatGradeLabel(s.grade)}</span>
                    <span>
                      {nextLs ? `Sıradaki: ${nextLs.date} ${nextLs.time}` : badge.text}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* SAĞ: ÖĞRENCİ DETAY */}
      <div className={`space-y-4 ${mobileShowDetail ? 'block' : 'hidden lg:block'}`}>
        {!activeStudent ? (
          <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
            <Users className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Soldan bir öğrenci seçin veya yeni öğrenci ekleyin.
            </p>
          </div>
        ) : (
          <>
            {/* Mobil Geri + Üst Özet & Hızlı Düğmeler */}
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileShowDetail(false)}
                    className="lg:hidden min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200"
                    aria-label="Listeye dön"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white truncate">
                        {activeStudent.name}
                      </h3>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {activeStudent.code}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {formatGradeLabel(activeStudent.grade)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      Hedef: {activeStudent.target || 'Belirtilmemiş'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => togglePin(activeStudent)}
                    className={`min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center ${
                      activeStudent.pinned
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-950/60 dark:border-indigo-800 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                    title={activeStudent.pinned ? 'Sabitlemeyi kaldır' : 'En üste sabitle'}
                  >
                    <Pin className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleArchive(activeStudent)}
                    className="min-w-[44px] min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center"
                    title={activeStudent.archived ? 'Arşivden çıkar' : 'Arşivle'}
                  >
                    <Archive className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onOpenFinishLesson(activeStudent)}
                  className="min-h-[44px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Dersi Bitir</span>
                </button>
                <a
                  href={buildWhatsAppUrl(
                    getParentPhone(activeStudent, settings?.whatsappNumber),
                    buildParentStatusMessage(activeStudent)
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 ${
                    activeStudent.parentPhone
                      ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Veliye WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => onOpenWorksheetGenerator(activeStudent)}
                  className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>PDF Üret</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenAiGenerator}
                  className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>AI Soru Üret</span>
                </button>
                {onPreviewStudentPortal && (
                  <>
                    <button
                      type="button"
                      onClick={() => onPreviewStudentPortal(activeStudent, 'parent')}
                      className="min-h-[44px] px-3.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 text-xs font-bold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1.5"
                      title="Cihaz kaydedilmeden velinin gördüğü ekranı aç"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Veli Önizle</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onPreviewStudentPortal(activeStudent, 'student')}
                      className="min-h-[44px] px-3.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 text-xs font-bold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1.5"
                      title="Cihaz kaydedilmeden öğrencinin gördüğü ekranı aç"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Öğrenci Önizle</span>
                    </button>
                  </>
                )}
              </div>

              {/* 3 Bölüm Sekmesi */}
              <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800 p-1">
                {[
                  { id: 'ders', label: 'Ders' },
                  { id: 'odev', label: 'Ödev & Gelişim' },
                  { id: 'veli', label: 'Veli & Profil' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStudentSubTab(tab.id)}
                    className={`min-h-[40px] rounded-xl text-xs font-extrabold transition ${
                      studentSubTab === tab.id
                        ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* BÖLÜM 1: DERS (Zaman Çizelgesi + Ders Planla + Paket/Ödeme) */}
            {studentSubTab === 'ders' && (
              <div className="space-y-4">
                {/* Hızlı Ders Planla */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!planDate || !planTime) {
                      onNotify?.('Tarih ve saat seçin.', 'error');
                      return;
                    }
                    await onAddPlannedLesson(activeStudent, {
                      date: planDate,
                      time: planTime,
                      title: planTitle.trim() || 'Birebir Matematik Dersi',
                    });
                    setPlanDate('');
                    setPlanTime('');
                    setPlanTitle('');
                  }}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5"
                >
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-indigo-600" />
                    <span>Ders Planla (30 dk önce otomatik hatırlatma)</span>
                  </div>
                  <div className="grid sm:grid-cols-4 gap-2">
                    <input
                      type="date"
                      value={planDate}
                      onChange={(e) => setPlanDate(e.target.value)}
                      className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="time"
                      value={planTime}
                      onChange={(e) => setPlanTime(e.target.value)}
                      className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      value={planTitle}
                      onChange={(e) => setPlanTitle(e.target.value)}
                      placeholder="Ders başlığı"
                      className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                    >
                      + Planla
                    </button>
                  </div>
                  {(activeStudent.plannedLessons || []).length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {(activeStudent.plannedLessons || []).map((ls) => (
                        <div
                          key={ls.id}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 flex items-center justify-between text-xs"
                        >
                          <span className="font-bold text-slate-800 dark:text-slate-200">
                            {ls.date} • {ls.time} — {ls.title}
                          </span>
                          <button
                            type="button"
                            onClick={() => onDeletePlannedLesson(activeStudent, ls)}
                            className="min-w-[36px] min-h-[36px] rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </form>

                {/* Birleşik Zaman Çizelgesi */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">
                    Zaman Çizelgesi (Ders, Ödev, Deneme, Mesaj)
                  </h4>
                  {timeline.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                      Henüz kayıt yok. &ldquo;Dersi Bitir&rdquo; ile ilk kaydı oluşturabilirsiniz.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {timeline.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3 flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.badgeClass}`}>
                                {item.kind}
                              </span>
                              <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                                {item.title}
                              </span>
                            </div>
                            {item.subtitle && (
                              <p className="text-xs text-slate-600 dark:text-slate-300">
                                {item.subtitle}
                              </p>
                            )}
                          </div>
                          {item.date && (
                            <span className="text-[11px] font-semibold text-slate-400 shrink-0">
                              {item.date}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Açılır Paket & Ders Geçmişi */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenPackage((v) => !v)}
                    className="w-full min-h-[48px] px-4 flex items-center justify-between text-xs font-extrabold text-slate-900 dark:text-white"
                  >
                    <span className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-indigo-600" />
                      Yapılan Dersler & Paket Detayı
                    </span>
                    {openPackage ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {openPackage && (
                    <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800">
                      <LessonPackageTracker
                        mode="admin"
                        student={activeStudent}
                        onSavePackageData={async (patch, opts = {}) =>
                          onUpdateStudent(activeStudent.code, (s) => ({ ...s, ...patch }), opts)
                        }
                        onNotifyParentLessonLog={onNotifyParentPush}
                      />
                    </div>
                  )}
                </div>

                {/* Açılır Özel Ödeme Takibi (Yalnızca Öğretmen) */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenPayment((v) => !v)}
                    className="w-full min-h-[48px] px-4 flex items-center justify-between text-xs font-extrabold text-slate-900 dark:text-white"
                  >
                    <span className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-indigo-600" />
                      Ders ve Ödeme Takibi (Gizli)
                    </span>
                    {openPayment ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {openPayment && (
                    <div className="p-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <TeacherPaymentTracker
                        students={students}
                        payments={payments}
                        needsMigration={needsMigration}
                        onSavePayments={onSavePayments}
                        onScheduleUndo={onScheduleUndo}
                        onNotify={onNotify}
                        fixedStudentCode={activeStudent.code}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* BÖLÜM 2: ÖDEV & GELİŞİM */}
            {studentSubTab === 'odev' && (
              <div className="space-y-4">
                {/* Ödev Ver & Listele */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <ClipboardCheck className="w-4 h-4 text-indigo-600" />
                    <span>Ödevler</span>
                  </div>

                  {/* Yayın Seçimi */}
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[...DEFAULT_PUBLISHERS, ...customPublishers].map((pub) => (
                        <button
                          key={pub}
                          type="button"
                          onClick={() =>
                            setHwTitle((prev) => {
                              const c = prev.trim();
                              if (!c) return `${pub} — `;
                              if (c.toLowerCase().startsWith(pub.toLowerCase())) return prev;
                              return `${pub} — ${c}`;
                            })
                          }
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-indigo-400 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-200"
                        >
                          + {pub}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setShowAddPub((v) => !v)}
                        className="rounded-lg border border-dashed border-indigo-300 dark:border-indigo-700 px-2.5 py-1 text-[11px] font-extrabold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Ek Yayın Ekle</span>
                      </button>
                    </div>
                    {showAddPub && (
                      <div className="flex gap-2">
                        <input
                          value={newPubName}
                          onChange={(e) => setNewPubName(e.target.value)}
                          placeholder="Yayın adı (Örn: Arı Yayıncılık)"
                          className="flex-1 min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const clean = newPubName.trim();
                            if (!clean) return;
                            setCustomPublishers(saveCustomPublisher(clean));
                            setHwTitle((prev) => (prev.trim() ? `${clean} — ${prev.trim()}` : `${clean} — `));
                            setNewPubName('');
                            setShowAddPub(false);
                          }}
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
                          onClick={() => setHwTitle(tpl.content)}
                          className="rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/50 px-2.5 py-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-300"
                        >
                          ★ {tpl.title}
                        </button>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!hwTitle.trim()) return;
                      const finalDue = /^\d{4}-\d{2}-\d{2}$/.test(hwDue)
                        ? formatIsoDateTr(hwDue)
                        : hwDue.trim() || 'Bir sonraki derse kadar';
                      await onAddHomework(activeStudent, hwTitle.trim(), finalDue);
                      setHwTitle('');
                      setHwDue('Bir sonraki derse kadar');
                    }}
                    className="space-y-2"
                  >
                    <input
                      value={hwTitle}
                      onChange={(e) => setHwTitle(e.target.value)}
                      placeholder="Ödev (Örn: Fenomen — Test 4-5)"
                      className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setHwDue('Bir sonraki derse kadar')}
                        className={`min-h-[40px] px-3 rounded-xl border text-xs font-bold ${
                          hwDue === 'Bir sonraki derse kadar'
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        Bir sonraki derse kadar
                      </button>
                      <input
                        type="date"
                        value={/^\d{4}-\d{2}-\d{2}$/.test(hwDue) ? hwDue : ''}
                        onChange={(e) => setHwDue(e.target.value || 'Bir sonraki derse kadar')}
                        className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                      />
                      <button
                        type="submit"
                        className="min-h-[40px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1 ml-auto"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Ekle</span>
                      </button>
                    </div>
                  </form>

                  {(activeStudent.homeworks || []).length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-3">
                      Henüz ödev eklenmemiş.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {(activeStudent.homeworks || []).map((hw) => (
                        <div
                          key={hw.id}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 dark:text-white">
                              {hw.title}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {[hw.due, hw.status].filter(Boolean).join(' • ')}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {hw.status !== 'Tamamlandı' && (
                              <button
                                type="button"
                                onClick={() => onApproveHomework(activeStudent, hw)}
                                className="min-h-[38px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                              >
                                Onayla + XP
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onDeleteHomework(activeStudent, hw)}
                              className="min-w-[38px] min-h-[38px] rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Haftalık 3 Görev */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                      Öğrencinin Haftalık 3 Görevi
                    </span>
                    {Date.now() - tasksSavedAt < 4000 ? (
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        Kaydedildi ✓
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">Otomatik kaydedilir</span>
                    )}
                  </div>
                  <div className="grid sm:grid-cols-3 gap-2">
                    {[0, 1, 2].map((idx) => (
                      <input
                        key={idx}
                        value={(activeStudent.dailyTasks || [])[idx] || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          const nextTasks = Array.isArray(activeStudent.dailyTasks)
                            ? [...activeStudent.dailyTasks]
                            : ['', '', ''];
                          nextTasks[idx] = val;
                          setStudents((prev) =>
                            prev.map((s) =>
                              s.code === activeStudent.code ? { ...s, dailyTasks: nextTasks } : s
                            )
                          );
                        }}
                        onBlur={async () => {
                          await onUpdateStudent(
                            activeStudent.code,
                            (s) => ({ ...s, dailyTasks: s.dailyTasks || ['', '', ''] }),
                            { silent: true }
                          );
                          setTasksSavedAt(Date.now());
                        }}
                        placeholder={`${idx + 1}. görev`}
                        className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                      />
                    ))}
                  </div>
                </div>

                {/* Deneme / Yazılı Gelişimi & Grafik */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <LineChart className="w-4 h-4 text-indigo-600" />
                      <span>Net / Puan Gelişim Grafiği</span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {activeStudent.scoreUnit || 'Puan'} (Maks. {activeStudent.maxScore || 100})
                    </span>
                  </div>

                  {(() => {
                    const scList = Array.isArray(activeStudent.scores) ? activeStudent.scores : [];
                    if (scList.length === 0) return null;
                    const latest = scList[scList.length - 1];
                    const first = scList[0];
                    const best = Math.max(...scList.map((s) => Number(s.value) || 0));
                    const diff = scList.length > 1 ? Number((Number(latest.value) - Number(first.value)).toFixed(1)) : null;
                    return (
                      <>
                        <div className="grid grid-cols-3 gap-2">
                          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 p-2.5 text-center">
                            <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">Son Sonuç</div>
                            <div className="text-sm font-black text-indigo-600 dark:text-indigo-400 mt-0.5">{latest?.value}</div>
                          </div>
                          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 p-2.5 text-center">
                            <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">En Yüksek</div>
                            <div className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-0.5">{best}</div>
                          </div>
                          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 p-2.5 text-center">
                            <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">Toplam Artış</div>
                            <div className={`text-sm font-black mt-0.5 ${diff === null ? 'text-slate-400' : diff >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}`}>
                              {diff === null ? '—' : diff > 0 ? `+${diff}` : diff}
                            </div>
                          </div>
                        </div>
                        {ScoreChart && (
                          <ScoreChart
                            scores={scList}
                            maxScore={activeStudent.maxScore}
                            unit={activeStudent.scoreUnit}
                          />
                        )}
                      </>
                    );
                  })()}

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!scoreLabel.trim() || scoreValue === '') return;
                      await onAddScore(activeStudent, scoreLabel.trim(), Number(scoreValue));
                      setScoreLabel('');
                      setScoreValue('');
                    }}
                    className="grid sm:grid-cols-[1fr_120px_auto] gap-2"
                  >
                    <input
                      value={scoreLabel}
                      onChange={(e) => setScoreLabel(e.target.value)}
                      placeholder="Deneme / Yazılı adı (Örn: LGS Deneme 4)"
                      className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="number"
                      step="0.5"
                      value={scoreValue}
                      onChange={(e) => setScoreValue(e.target.value)}
                      placeholder={activeStudent.scoreUnit || 'Net / Puan'}
                      className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                    >
                      Ekle
                    </button>
                  </form>
                  {(activeStudent.scores || []).length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {(activeStudent.scores || []).map((sc, i) => {
                        const isExam = /yazılı/i.test(sc.label || '');
                        return (
                          <div
                            key={sc.id || i}
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs"
                          >
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${isExam ? 'bg-amber-100 text-amber-800' : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'}`}>
                              {isExam ? 'Yazılı' : 'Deneme'}
                            </span>
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              {sc.label}: {sc.value}
                            </span>
                            <button
                              type="button"
                              onClick={() => onDeleteScore(activeStudent, i)}
                              className="text-rose-600 hover:text-rose-700"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Açılır Bölümler: Sorumu Sor, Müfredat, XP */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenQuestions((v) => !v)}
                    className="w-full min-h-[48px] px-4 flex items-center justify-between text-xs font-extrabold text-slate-900 dark:text-white"
                  >
                    <span>
                      Öğrenci Soruları ({(activeStudent.askedQuestions || []).filter((q) => q.status === 'waiting').length} bekliyor)
                    </span>
                    {openQuestions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {openQuestions && (
                    <div className="p-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <AdminQuestionInbox
                        student={activeStudent}
                        students={students}
                        adminSession={adminSession}
                        onStudentsUpdated={(nextStudents) => setStudents(nextStudents)}
                        onNotify={onNotify}
                      />
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenCurriculum((v) => !v)}
                    className="w-full min-h-[48px] px-4 flex items-center justify-between text-xs font-extrabold text-slate-900 dark:text-white"
                  >
                    <span>MEB Müfredat İlerleme Haritası</span>
                    {openCurriculum ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {openCurriculum && (
                    <div className="p-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <CurriculumProgressMap
                        mode="admin"
                        student={activeStudent}
                        onSaveCurriculumProgress={(nextCurriculum) =>
                          onUpdateStudent(activeStudent.code, (s) => ({
                            ...s,
                            curriculumProgress: nextCurriculum,
                          }))
                        }
                      />
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenXp((v) => !v)}
                    className="w-full min-h-[48px] px-4 flex items-center justify-between text-xs font-extrabold text-slate-900 dark:text-white"
                  >
                    <span className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-indigo-600" />
                      Seviye, Rozet ve XP Ödülü
                    </span>
                    {openXp ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {openXp && (
                    <div className="p-4 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                      {adminSession?.token ? (
                        <>
                          <LevelProgressCard
                            token={adminSession.token}
                            studentCode={activeStudent.code}
                            studentName={activeStudent.name}
                            variant="teacher"
                            refreshKey={xpRefreshKey}
                          />
                          <TeacherXpAwardForm
                            adminToken={adminSession.token}
                            studentCode={activeStudent.code}
                            onSaved={() => setXpRefreshKey((k) => k + 1)}
                          />
                        </>
                      ) : (
                        <p className="text-xs text-rose-600 font-bold">
                          XP vermek için doğrulanmış yönetici oturumu gerekli.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* BÖLÜM 3: VELİ & PROFİL */}
            {studentSubTab === 'veli' && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                        Öğrenci / Veli Giriş Kodu
                      </div>
                      <div className="text-lg font-extrabold text-indigo-700 dark:text-indigo-300">
                        {activeStudent.code}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const url = `${window.location.origin}/veli?kod=${encodeURIComponent(activeStudent.code)}`;
                        navigator.clipboard?.writeText(url);
                        onNotify?.('Veli giriş bağlantısı kopyalandı.');
                      }}
                      className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
                    >
                      <Copy className="w-4 h-4" />
                      <span>Bağlantıyı Kopyala</span>
                    </button>
                  </div>

                  {!editingProfile ? (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                          <div><strong>Öğrenci:</strong> {activeStudent.name}</div>
                          <div><strong>Sınıf:</strong> {activeStudent.grade}</div>
                          <div><strong>Hedef:</strong> {activeStudent.target || '-'}</div>
                          <div><strong>Öğrenci Tel:</strong> {activeStudent.studentPhone || '-'}</div>
                          <div>
                            <strong>Veli:</strong>{' '}
                            {activeStudent.parentName
                              ? `${activeStudent.parentName}${activeStudent.parentTitle ? ` ${activeStudent.parentTitle}` : ''}`
                              : '-'}
                          </div>
                          <div><strong>Veli Tel:</strong> {activeStudent.parentPhone || '-'}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileName(activeStudent.name || '');
                            setProfileGrade(activeStudent.grade || '');
                            setProfileTarget(activeStudent.target || '');
                            setProfileParentName(activeStudent.parentName || '');
                            setProfileParentTitle(activeStudent.parentTitle || 'Hanım');
                            setProfileParentPhone(activeStudent.parentPhone || '');
                            setProfileStudentPhone(activeStudent.studentPhone || '');
                            setEditingProfile(true);
                          }}
                          className="min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 shrink-0"
                        >
                          Düzenle
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <a
                          href={buildWhatsAppUrl(
                            getParentPhone(activeStudent, settings?.whatsappNumber),
                            buildParentStatusMessage(activeStudent)
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="min-h-[42px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>
                            {activeStudent.parentPhone
                              ? `Veliye WhatsApp (${formatParentSalutation(activeStudent.parentName, activeStudent.parentTitle).replace(/^Merhaba\s*/, '') || 'Veli'})`
                              : 'Veliye WhatsApp'}
                          </span>
                        </a>
                        {activeStudent.studentPhone && (
                          <a
                            href={buildWhatsAppUrl(
                              activeStudent.studentPhone,
                              `Merhaba ${activeStudent.name}, matematik çalışmalarınla ilgili ulaşmak istedim. – Halil Hoca`
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
                          >
                            <Phone className="w-4 h-4" />
                            <span>Öğrenciye WhatsApp</span>
                          </a>
                        )}
                      </div>
                    </div>
                  ) : (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await onSaveProfilePatch(activeStudent, {
                          name: profileName.trim() || activeStudent.name,
                          grade: profileGrade.trim() || activeStudent.grade,
                          target: profileTarget.trim(),
                          parentName: profileParentName.trim(),
                          parentTitle: profileParentTitle || 'Hanım',
                          parentPhone: profileParentPhone.trim(),
                          studentPhone: profileStudentPhone.trim(),
                        });
                        setEditingProfile(false);
                      }}
                      className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5"
                    >
                      <div className="grid sm:grid-cols-2 gap-2">
                        <input
                          value={profileName}
                          onChange={(e) => setProfileName(e.target.value)}
                          placeholder="Öğrenci Ad Soyad"
                          className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                        />
                        <input
                          value={profileGrade}
                          onChange={(e) => setProfileGrade(e.target.value)}
                          placeholder="Sınıf (Örn: 8. Sınıf)"
                          className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                        />
                        <input
                          value={profileTarget}
                          onChange={(e) => setProfileTarget(e.target.value)}
                          placeholder="Hedef"
                          className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                        />
                        <input
                          type="tel"
                          value={profileStudentPhone}
                          onChange={(e) => setProfileStudentPhone(e.target.value)}
                          placeholder="Öğrenci Telefonu (05XX...)"
                          className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                        />
                      </div>

                      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-2.5 space-y-2">
                        <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                          Veli İletişim Bilgileri
                        </div>
                        <div className="grid sm:grid-cols-[1fr_auto] gap-2">
                          <input
                            value={profileParentName}
                            onChange={(e) => setProfileParentName(e.target.value)}
                            placeholder="Veli Adı Soyadı (Örn: Ayşe Yılmaz)"
                            className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                          />
                          <div className="grid grid-cols-2 gap-1.5">
                            {['Hanım', 'Bey'].map((t) => (
                              <button
                                key={t}
                                type="button"
                                onClick={() => setProfileParentTitle(t)}
                                className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold transition ${
                                  profileParentTitle === t
                                    ? 'bg-indigo-600 border-indigo-600 text-white'
                                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                                }`}
                              >
                                {t}
                              </button>
                            ))}
                          </div>
                        </div>
                        <input
                          type="tel"
                          value={profileParentPhone}
                          onChange={(e) => setProfileParentPhone(e.target.value)}
                          placeholder="Veli Telefonu (Örn: 05XX XXX XX XX)"
                          className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                        />
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="min-h-[40px] px-4 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                        >
                          Kaydet
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingProfile(false)}
                          className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
                        >
                          İptal
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                {/* Veli Ekranında Görünen Son Mesajlar */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                    Veli & Öğrenci Ekranı Özeti
                  </div>
                  <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-100">Veliye Son Not:</span>{' '}
                      {activeStudent.weeklyNote || 'Henüz eklenmedi.'}
                    </div>
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-100">Hocandan Sana Mesajı:</span>{' '}
                      {activeStudent.teacherMessage || 'Henüz eklenmedi.'}
                    </div>
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-100">Bu Akşam Sorabilirsiniz:</span>{' '}
                      {activeStudent.parentQuestion || 'Henüz eklenmedi.'}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Bell,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  ClipboardList,
  Edit3,
  FileText,
  Filter,
  MessageSquare,
  Plus,
  Search,
  Trash2,
  User,
  X,
} from 'lucide-react';

const TR_MONTHS = {
  ocak: 0,
  subat: 1,
  mart: 2,
  nisan: 3,
  mayis: 4,
  haziran: 5,
  temmuz: 6,
  agustos: 7,
  eylul: 8,
  ekim: 9,
  kasim: 10,
  aralik: 11,
};

export function normalizeTrSearch(text) {
  return String(text || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u')
    .trim();
}

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getNowTimeShort() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function parseLessonDateObj(entry) {
  const raw = String(entry?.isoDate || entry?.date || '').trim();
  // YYYY-MM-DD
  const isoMatch = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const dt = new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
    if (!Number.isNaN(dt.getTime())) return dt;
  }
  // DD.MM.YYYY
  const trDotMatch = raw.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (trDotMatch) {
    const dt = new Date(Number(trDotMatch[3]), Number(trDotMatch[2]) - 1, Number(trDotMatch[1]));
    if (!Number.isNaN(dt.getTime())) return dt;
  }
  // "18 Aralık" veya "18 Aralık 2026"
  const norm = normalizeTrSearch(raw);
  const trWordMatch = norm.match(/^(\d{1,2})\s+([a-z]+)(?:\s+(\d{4}))?/);
  if (trWordMatch && TR_MONTHS[trWordMatch[2]] !== undefined) {
    const fallbackYear = entry?.createdAt
      ? new Date(entry.createdAt).getFullYear()
      : new Date().getFullYear();
    const y = trWordMatch[3] ? Number(trWordMatch[3]) : fallbackYear;
    const dt = new Date(y, TR_MONTHS[trWordMatch[2]], Number(trWordMatch[1]));
    if (!Number.isNaN(dt.getTime())) return dt;
  }
  if (entry?.createdAt) {
    const dt = new Date(entry.createdAt);
    if (!Number.isNaN(dt.getTime())) {
      return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    }
  }
  return null;
}

function formatDisplayDate(entry) {
  const dt = parseLessonDateObj(entry);
  if (!dt) return entry?.date || 'Tarih belirtilmedi';
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(dt);
  } catch {
    return entry?.date || '';
  }
}

function formatDueDateDisplay(raw) {
  if (!raw) return '';
  const match = String(raw).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return raw;
  const dt = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(dt.getTime())) return raw;
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(dt);
  } catch {
    return raw;
  }
}

function getSortTimestamp(entry) {
  const dt = parseLessonDateObj(entry);
  let base = dt ? dt.getTime() : 0;
  if (entry?.time) {
    const tm = String(entry.time).match(/^(\d{1,2}):(\d{2})/);
    if (tm) {
      base += (Number(tm[1]) * 60 + Number(tm[2])) * 60 * 1000;
    }
  } else if (entry?.createdAt) {
    const c = new Date(entry.createdAt).getTime();
    if (!Number.isNaN(c)) base = Math.max(base, c);
  }
  return base;
}

// Geriye dönük uyumluluk için dışa aktarım korunur (kalan ders hakkı arayüzde GÖSTERİLMEZ).
export function computeLessonPackageStats(student) {
  const logs = Array.isArray(student?.lessonLogs) ? student.lessonLogs : [];
  const completedLogs = logs.filter((item) => {
    const st = String(item?.lessonStatus || item?.status || 'completed').toLocaleLowerCase('tr-TR').trim();
    return st === 'completed' || st === 'tamamlandı' || st === 'tamamlandi' || !st;
  });
  const now = new Date();
  const thisMonthLogs = completedLogs.filter((item) => {
    const dt = parseLessonDateObj(item);
    return dt && dt.getMonth() === now.getMonth() && dt.getFullYear() === now.getFullYear();
  });

  return {
    logs,
    completedLogs,
    totalCompleted: completedLogs.length,
    thisMonthCount: thisMonthLogs.length,
    hasAnyData: logs.length > 0,
  };
}

const DATE_PRESETS = [
  { id: 'all', label: 'Tüm Tarihler' },
  { id: 'today', label: 'Bugün' },
  { id: 'last7', label: 'Son 7 Gün' },
  { id: 'last30', label: 'Son 30 Gün' },
  { id: 'thisMonth', label: 'Bu Ay' },
  { id: 'lastMonth', label: 'Geçen Ay' },
  { id: 'custom', label: 'Özel Aralık' },
];

export const UNDERSTANDING_LEVELS = [
  'Çok İyi',
  'İyi',
  'Geliştirilmeli',
  'Tekrar Gerekli',
];

const EMPTY_FORM = () => ({
  date: getTodayIso(),
  time: getNowTimeShort(),
  subject: 'Matematik',
  topicSummary: '',
  subTopic: '',
  understandingLevel: 'İyi',
  homework: '',
  homeworkDueDate: '',
  teacherNote: '',
});

export default function LessonPackageTracker({
  mode = 'portal',
  student,
  availableStudents = [],
  onSavePackageData,
  onNotifyParentLessonLog,
}) {
  const isAdmin = mode === 'admin';

  // Arama, filtre ve sıralama state'leri
  const [searchQuery, setSearchQuery] = useState('');
  const [datePreset, setDatePreset] = useState('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [topicFilter, setTopicFilter] = useState('all');
  const [studentFilter, setStudentFilter] = useState('current');
  const [sortOrder, setSortOrder] = useState('newest');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  // Öğretmen ekleme / düzenleme state'leri
  const [showAddForm, setShowAddForm] = useState(false);
  const [formDraft, setFormDraft] = useState(EMPTY_FORM);
  const [sendPushToParent, setSendPushToParent] = useState(true);
  const [editingLogId, setEditingLogId] = useState(null);
  const [editDraft, setEditDraft] = useState(EMPTY_FORM);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Birden fazla öğrencisi olan veliler için kapsam listesi (yalnızca kendi öğrencileri)
  const portalStudents = useMemo(() => {
    if (isAdmin) return student ? [student] : [];
    const list = Array.isArray(availableStudents) && availableStudents.length > 0
      ? availableStudents
      : student
        ? [student]
        : [];
    const seen = new Set();
    return list.filter((s) => {
      const k = String(s?.code || '').toUpperCase();
      if (!k || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [isAdmin, availableStudents, student]);

  const hasMultipleStudents = !isAdmin && portalStudents.length > 1;

  // Ham kayıtları öğrenci bilgisiyle birleştir
  const allEntries = useMemo(() => {
    if (isAdmin) {
      const logs = Array.isArray(student?.lessonLogs) ? student.lessonLogs : [];
      return logs.map((item) => ({
        ...item,
        homework: item.homework || item.homeworkGiven || '',
        homeworkDueDate: item.homeworkDueDate || item.homeworkDue || '',
        _studentCode: student?.code || '',
        _studentName: student?.name || '',
      }));
    }

    const scopedStudents =
      !hasMultipleStudents || studentFilter === 'current'
        ? student
          ? [student]
          : []
        : studentFilter === 'all'
          ? portalStudents
          : portalStudents.filter(
              (s) => String(s.code).toUpperCase() === String(studentFilter).toUpperCase()
            );

    return scopedStudents.flatMap((st) =>
      (Array.isArray(st.lessonLogs) ? st.lessonLogs : []).map((item) => ({
        ...item,
        homework: item.homework || item.homeworkGiven || '',
        homeworkDueDate: item.homeworkDueDate || item.homeworkDue || '',
        _studentCode: st.code,
        _studentName: st.name,
      }))
    );
  }, [isAdmin, student, portalStudents, hasMultipleStudents, studentFilter]);

  // Konu filtresi için benzersiz konular
  const availableTopics = useMemo(() => {
    const set = new Set();
    for (const item of allEntries) {
      const t = String(item.topicSummary || '').trim();
      if (t) set.add(t);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'tr-TR'));
  }, [allEntries]);

  // Filtrelenmiş ve sıralanmış ders listesi
  const filteredEntries = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    const q = normalizeTrSearch(searchQuery);

    const list = allEntries.filter((item) => {
      // 1) Konu filtresi
      if (topicFilter !== 'all' && String(item.topicSummary || '').trim() !== topicFilter) {
        return false;
      }

      // 2) Tarih filtresi
      if (datePreset !== 'all') {
        const dt = parseLessonDateObj(item);
        if (!dt) return false;
        const itemTime = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()).getTime();

        if (datePreset === 'today') {
          if (itemTime < todayStart.getTime() || itemTime > todayEnd.getTime()) return false;
        } else if (datePreset === 'last7') {
          const from = new Date(todayStart);
          from.setDate(from.getDate() - 6);
          if (itemTime < from.getTime() || itemTime > todayEnd.getTime()) return false;
        } else if (datePreset === 'last30') {
          const from = new Date(todayStart);
          from.setDate(from.getDate() - 29);
          if (itemTime < from.getTime() || itemTime > todayEnd.getTime()) return false;
        } else if (datePreset === 'thisMonth') {
          if (dt.getMonth() !== now.getMonth() || dt.getFullYear() !== now.getFullYear()) {
            return false;
          }
        } else if (datePreset === 'lastMonth') {
          const lastM = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          if (dt.getMonth() !== lastM.getMonth() || dt.getFullYear() !== lastM.getFullYear()) {
            return false;
          }
        } else if (datePreset === 'custom') {
          if (customFrom) {
            const [fy, fm, fd] = customFrom.split('-').map(Number);
            const fromDt = new Date(fy, fm - 1, fd).getTime();
            if (itemTime < fromDt) return false;
          }
          if (customTo) {
            const [ty, tm, td] = customTo.split('-').map(Number);
            const toDt = new Date(ty, tm - 1, td, 23, 59, 59, 999).getTime();
            if (itemTime > toDt) return false;
          }
        }
      }

      // 3) Türkçe karakter + büyük/küçük harf uyumlu arama
      if (q) {
        const haystack = normalizeTrSearch(
          [
            item.subject,
            item.topicSummary,
            item.subTopic,
            item.homework,
            item.teacherNote,
            item.note,
            item.date,
            item._studentName,
          ]
            .filter(Boolean)
            .join(' ')
        );
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    list.sort((a, b) => {
      const diff = getSortTimestamp(a) - getSortTimestamp(b);
      return sortOrder === 'newest' ? -diff : diff;
    });

    return list;
  }, [allEntries, searchQuery, datePreset, customFrom, customTo, topicFilter, sortOrder]);

  const activeFilterCount =
    (searchQuery.trim() ? 1 : 0) +
    (datePreset !== 'all' ? 1 : 0) +
    (topicFilter !== 'all' ? 1 : 0) +
    (hasMultipleStudents && studentFilter !== 'current' ? 1 : 0) +
    (sortOrder !== 'newest' ? 1 : 0);

  const clearAllFilters = () => {
    setSearchQuery('');
    setDatePreset('all');
    setCustomFrom('');
    setCustomTo('');
    setTopicFilter('all');
    setStudentFilter('current');
    setSortOrder('newest');
  };

  // Öğretmen: Yeni ders kaydı ekle
  const handleAddLessonLog = async (e) => {
    e?.preventDefault();
    if (!isAdmin || !onSavePackageData) return;
    const cleanTopic = formDraft.topicSummary.trim();
    if (!cleanTopic) return;

    const existingLogs = Array.isArray(student?.lessonLogs) ? student.lessonLogs : [];
    const logId = `lslog-${Date.now()}`;
    const cleanDate = formDraft.date || getTodayIso();

    const newEntry = {
      id: logId,
      date: cleanDate,
      isoDate: cleanDate,
      time: formDraft.time.trim() || '',
      subject: formDraft.subject.trim() || 'Matematik',
      topicSummary: cleanTopic,
      subTopic: formDraft.subTopic.trim() || '',
      understandingLevel: formDraft.understandingLevel || 'İyi',
      homework: formDraft.homework.trim() || '',
      homeworkDueDate: formDraft.homeworkDueDate.trim() || '',
      teacherNote: formDraft.teacherNote.trim() || '',
      count: 1,
      createdAt: new Date().toISOString(),
    };

    const nextLogs = [newEntry, ...existingLogs];

    // İşlenen konuyu topics listesine de yansıt
    const prevTopics = Array.isArray(student?.topics) ? student.topics : [];
    const topicExists = prevTopics.some(
      (t) => String(t?.title || '').trim().toLowerCase() === cleanTopic.toLowerCase()
    );
    const nextTopics = topicExists
      ? prevTopics.map((t) =>
          String(t?.title || '').trim().toLowerCase() === cleanTopic.toLowerCase()
            ? { ...t, date: cleanDate, status: 'Tamamlandı' }
            : t
        )
      : [
          {
            id: `top-${Date.now()}`,
            date: cleanDate,
            title: cleanTopic,
            status: 'Tamamlandı',
          },
          ...prevTopics,
        ];

    // Girilen ödevi öğrencinin homeworks listesine de ekle
    const prevHomeworks = Array.isArray(student?.homeworks) ? student.homeworks : [];
    const hwText = newEntry.homework;
    const hwAlreadyExists =
      hwText &&
      prevHomeworks.some(
        (h) =>
          h.sourceLogId === logId ||
          (String(h?.title || '').trim().toLowerCase() === hwText.toLowerCase() &&
            h.status !== 'Tamamlandı')
      );
    const nextHomeworks =
      hwText && !hwAlreadyExists
        ? [
            {
              id: `hw-${Date.now()}`,
              sourceLogId: logId,
              title: hwText,
              due: newEntry.homeworkDueDate || 'Sonraki ders',
              topicSummary: cleanTopic,
              status: 'Bekliyor',
            },
            ...prevHomeworks,
          ]
        : prevHomeworks;

    const nextLastLessonSummary = {
      date: cleanDate,
      topic: cleanTopic,
      subTopic: newEntry.subTopic || '',
      understanding: newEntry.understandingLevel || 'İyi',
      homework: hwText || '',
      homeworkDueDate: newEntry.homeworkDueDate || '',
      teacherNote: newEntry.teacherNote || '',
    };

    setFormDraft(EMPTY_FORM());
    setShowAddForm(false);

    const nextStudents = await onSavePackageData(
      {
        lessonLogs: nextLogs,
        topics: nextTopics,
        homeworks: nextHomeworks,
        lastLessonSummary: nextLastLessonSummary,
      },
      { silent: sendPushToParent }
    );

    if (sendPushToParent && onNotifyParentLessonLog) {
      await onNotifyParentLessonLog({
        logId,
        lessonDate: formatDisplayDate(newEntry),
        lessonCount: 1,
        topicSummary: cleanTopic,
        homeworkTitle: hwText,
        homeworkDueDate: newEntry.homeworkDueDate || '',
        nextStudents,
      });
    }
  };

  // Öğretmen: Mevcut ders kaydını düzenle
  const startEditLog = (item) => {
    const parsed = parseLessonDateObj(item);
    const iso = parsed
      ? `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(
          parsed.getDate()
        ).padStart(2, '0')}`
      : item.isoDate || getTodayIso();

    setEditingLogId(item.id);
    setEditDraft({
      date: iso,
      time: item.time || '',
      subject: item.subject || 'Matematik',
      topicSummary: item.topicSummary || '',
      subTopic: item.subTopic || '',
      understandingLevel: item.understandingLevel || 'İyi',
      homework: item.homework || '',
      homeworkDueDate: item.homeworkDueDate || '',
      teacherNote: item.teacherNote || item.note || '',
    });
  };

  const handleSaveEditLog = async () => {
    if (!isAdmin || !onSavePackageData || !editingLogId) return;
    const existingLogs = Array.isArray(student?.lessonLogs) ? student.lessonLogs : [];
    const cleanHw = editDraft.homework.trim();
    const cleanDue = editDraft.homeworkDueDate.trim();
    const cleanTopic = editDraft.topicSummary.trim();

    const nextLogs = existingLogs.map((item) =>
      item.id === editingLogId
        ? {
            ...item,
            date: editDraft.date || item.date,
            isoDate: editDraft.date || item.isoDate,
            time: editDraft.time.trim(),
            subject: editDraft.subject.trim() || 'Matematik',
            topicSummary: cleanTopic || item.topicSummary,
            subTopic: editDraft.subTopic.trim(),
            understandingLevel: editDraft.understandingLevel || 'İyi',
            homework: cleanHw,
            homeworkDueDate: cleanDue,
            teacherNote: editDraft.teacherNote.trim(),
            updatedAt: new Date().toISOString(),
          }
        : item
    );

    const prevHomeworks = Array.isArray(student?.homeworks) ? student.homeworks : [];
    let nextHomeworks = prevHomeworks;
    if (cleanHw) {
      const linkedIdx = prevHomeworks.findIndex(
        (h) => h.sourceLogId === editingLogId || h.id === `loghw-${editingLogId}`
      );
      if (linkedIdx >= 0) {
        nextHomeworks = prevHomeworks.map((h, idx) =>
          idx === linkedIdx
            ? { ...h, title: cleanHw, due: cleanDue || h.due || 'Sonraki ders', topicSummary: cleanTopic || h.topicSummary }
            : h
        );
      } else if (
        !prevHomeworks.some(
          (h) => String(h?.title || '').trim().toLowerCase() === cleanHw.toLowerCase()
        )
      ) {
        nextHomeworks = [
          {
            id: `hw-${Date.now()}`,
            sourceLogId: editingLogId,
            title: cleanHw,
            due: cleanDue || 'Sonraki ders',
            topicSummary: cleanTopic,
            status: 'Bekliyor',
          },
          ...prevHomeworks,
        ];
      }
    }

    const patch = { lessonLogs: nextLogs, homeworks: nextHomeworks };
    if (nextLogs[0]?.id === editingLogId) {
      patch.lastLessonSummary = {
        date: nextLogs[0].date,
        topic: nextLogs[0].topicSummary,
        subTopic: nextLogs[0].subTopic || '',
        understanding: nextLogs[0].understandingLevel || 'İyi',
        homework: cleanHw,
        homeworkDueDate: cleanDue,
        teacherNote: nextLogs[0].teacherNote || '',
      };
    }

    setEditingLogId(null);
    await onSavePackageData(patch);
  };

  // Öğretmen: Ders kaydını sil
  const handleDeleteLog = async (logId) => {
    if (!isAdmin || !onSavePackageData) return;
    const existingLogs = Array.isArray(student?.lessonLogs) ? student.lessonLogs : [];
    const nextLogs = existingLogs.filter((item) => item.id !== logId);
    setConfirmDeleteId(null);
    await onSavePackageData({ lessonLogs: nextLogs });
  };

  return (
    <section
      className={
        isAdmin
          ? 'rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/60 via-white to-sky-50/40 p-4 sm:p-5 space-y-4'
          : 'rounded-3xl bg-white border border-slate-200/90 shadow-sm p-4 sm:p-6 space-y-4'
      }
    >
      {/* ÜST BAŞLIK */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                Yapılan Dersler Geçmişi
              </h3>
              <span className="rounded-full bg-indigo-100 text-indigo-800 px-2.5 py-0.5 text-[11px] font-extrabold">
                {filteredEntries.length} ders
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Tarih, konu, verilen ödev ve öğretmen değerlendirmelerini arayıp inceleyin.
            </p>
          </div>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0b1230] to-indigo-700 hover:from-indigo-900 hover:to-indigo-600 text-white font-extrabold px-3.5 py-2 text-xs shadow transition"
          >
            {showAddForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{showAddForm ? 'Formu Kapat' : 'Yapılan Ders Ekle'}</span>
          </button>
        )}
      </div>

      {/* ÖĞRETMEN: YENİ DERS KAYDI EKLEME FORMU */}
      {isAdmin && showAddForm && (
        <form
          onSubmit={handleAddLessonLog}
          className="rounded-2xl bg-white border-2 border-indigo-200 p-4 space-y-3 shadow-sm"
        >
          <div className="text-xs font-extrabold text-indigo-900">
            Yeni Yapılan Ders Kaydı Ekle
          </div>
          <div className="grid sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Ders Tarihi</label>
              <input
                type="date"
                required
                value={formDraft.date}
                onChange={(e) => setFormDraft((p) => ({ ...p, date: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Ders Saati</label>
              <input
                type="time"
                value={formDraft.time}
                onChange={(e) => setFormDraft((p) => ({ ...p, time: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Ders</label>
              <input
                type="text"
                value={formDraft.subject}
                onChange={(e) => setFormDraft((p) => ({ ...p, subject: e.target.value }))}
                placeholder="Matematik / Geometri"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                İşlenen Konu *
              </label>
              <input
                type="text"
                required
                value={formDraft.topicSummary}
                onChange={(e) => setFormDraft((p) => ({ ...p, topicSummary: e.target.value }))}
                placeholder="Örn: Üslü İfadeler"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Alt Konu</label>
              <input
                type="text"
                value={formDraft.subTopic}
                onChange={(e) => setFormDraft((p) => ({ ...p, subTopic: e.target.value }))}
                placeholder="Örn: Bilimsel Gösterim"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Anlama Seviyesi
              </label>
              <select
                value={formDraft.understandingLevel}
                onChange={(e) =>
                  setFormDraft((p) => ({ ...p, understandingLevel: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
              >
                {UNDERSTANDING_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-2.5">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Verilen Ödevler
              </label>
              <input
                type="text"
                value={formDraft.homework}
                onChange={(e) => setFormDraft((p) => ({ ...p, homework: e.target.value }))}
                placeholder="Örn: Sayfa 42–48 arası 30 soru çözülecek"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Ödev Teslim Tarihi (Opsiyonel)
              </label>
              <input
                type="date"
                value={formDraft.homeworkDueDate}
                onChange={(e) => setFormDraft((p) => ({ ...p, homeworkDueDate: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Öğretmen Değerlendirmesi / Notu
            </label>
            <textarea
              rows={2}
              value={formDraft.teacherNote}
              onChange={(e) => setFormDraft((p) => ({ ...p, teacherNote: e.target.value }))}
              placeholder="Dersteki katılım, kavrama durumu ve öneriler..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={sendPushToParent}
                onChange={(e) => setSendPushToParent(e.target.checked)}
                className="rounded border-slate-300"
              />
              <Bell className="w-3.5 h-3.5 text-emerald-600" />
              <span>Veliye ders özeti bildirimi gönder</span>
            </label>
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-5 py-2.5 text-xs shadow transition"
            >
              Dersi Kaydet
            </button>
          </div>
        </form>
      )}

      {/* ARAMA VE MOBİL AÇILIR/KAPANIR FİLTRE ÇUBUĞU */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Konu, ödev veya öğretmen notunda ara..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white pl-10 pr-9 py-2.5 text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:border-indigo-500 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Aramayı temizle"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFiltersMobile((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2.5 text-xs font-extrabold transition shrink-0 ${
              showFiltersMobile || activeFilterCount > 0
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Filtreler</span>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-white/25 px-1.5 py-0.5 text-[10px]">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* SADE AÇILIR/KAPANIR FİLTRE MENÜSÜ */}
        {showFiltersMobile && (
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-3">
            {/* Tarih hızlı seçimleri */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-extrabold text-slate-600">Tarih Aralığı</div>
              <div className="flex flex-wrap gap-1.5">
                {DATE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setDatePreset(preset.id)}
                    className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                      datePreset === preset.id
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {datePreset === 'custom' && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">
                    Başlangıç Tarihi
                  </label>
                  <input
                    type="date"
                    value={customFrom}
                    onChange={(e) => setCustomFrom(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">
                    Bitiş Tarihi
                  </label>
                  <input
                    type="date"
                    value={customTo}
                    onChange={(e) => setCustomTo(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                  />
                </div>
              </div>
            )}

            <div className="grid sm:grid-cols-3 gap-2">
              {/* Konuya göre filtre */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">
                  İşlenen Konu
                </label>
                <select
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-800"
                >
                  <option value="all">Tüm Konular</option>
                  {availableTopics.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </div>

              {/* Birden fazla öğrencisi olan veliler için öğrenci filtresi */}
              {hasMultipleStudents && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">
                    Öğrenci
                  </label>
                  <select
                    value={studentFilter}
                    onChange={(e) => setStudentFilter(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-800"
                  >
                    <option value="current">Aktif Öğrenci ({student?.name})</option>
                    <option value="all">Tüm Öğrencilerim ({portalStudents.length})</option>
                    {portalStudents.map((st) => (
                      <option key={st.code} value={st.code}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Sıralama */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">Sıralama</label>
                <div className="relative">
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white pl-8 pr-2.5 py-2 text-xs font-bold text-slate-800"
                  >
                    <option value="newest">En yeni dersler önce</option>
                    <option value="oldest">En eski dersler önce</option>
                  </select>
                </div>
              </div>
            </div>

            {activeFilterCount > 0 && (
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3 py-1.5 text-xs font-extrabold transition"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Filtreleri Temizle</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Bulunan ders sayısı & hızlı temizle satırı */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Gösterilen: <strong className="text-slate-900">{filteredEntries.length}</strong> /{' '}
            {allEntries.length} ders kaydı
          </span>
          {activeFilterCount > 0 && !showFiltersMobile && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-rose-600 hover:underline font-bold"
            >
              Filtreleri Temizle
            </button>
          )}
        </div>
      </div>

      {/* DERS GEÇMİŞİ LİSTESİ */}
      {filteredEntries.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 text-center space-y-2">
          <p className="text-sm font-bold text-slate-700">
            {allEntries.length === 0
              ? 'Henüz kayıtlı bir ders geçmişi bulunmuyor.'
              : 'Arama ve filtrelerinize uygun ders kaydı bulunamadı.'}
          </p>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-4 py-2 text-xs font-extrabold"
            >
              Filtreleri Temizle
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredEntries.map((item) => {
            const isExpanded = expandedId === item.id;
            const isEditing = isAdmin && editingLogId === item.id;
            const isConfirmingDel = isAdmin && confirmDeleteId === item.id;
            const noteText = item.teacherNote || item.note || '';

            if (isEditing) {
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border-2 border-indigo-400 bg-indigo-50/40 p-4 space-y-2.5"
                >
                  <div className="text-xs font-extrabold text-indigo-900">Ders Kaydını Düzenle</div>
                  <div className="grid sm:grid-cols-3 gap-2">
                    <input
                      type="date"
                      value={editDraft.date}
                      onChange={(e) => setEditDraft((p) => ({ ...p, date: e.target.value }))}
                      className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
                    />
                    <input
                      type="time"
                      value={editDraft.time}
                      onChange={(e) => setEditDraft((p) => ({ ...p, time: e.target.value }))}
                      className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      value={editDraft.subject}
                      onChange={(e) => setEditDraft((p) => ({ ...p, subject: e.target.value }))}
                      placeholder="Ders"
                      className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
                    />
                  </div>
                  <div className="grid sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={editDraft.topicSummary}
                      onChange={(e) =>
                        setEditDraft((p) => ({ ...p, topicSummary: e.target.value }))
                      }
                      placeholder="İşlenen Konu"
                      className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      value={editDraft.subTopic}
                      onChange={(e) => setEditDraft((p) => ({ ...p, subTopic: e.target.value }))}
                      placeholder="Alt Konu"
                      className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
                    />
                    <select
                      value={editDraft.understandingLevel}
                      onChange={(e) =>
                        setEditDraft((p) => ({ ...p, understandingLevel: e.target.value }))
                      }
                      className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold"
                    >
                      {UNDERSTANDING_LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          Anlama: {lvl}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={editDraft.homework}
                      onChange={(e) => setEditDraft((p) => ({ ...p, homework: e.target.value }))}
                      placeholder="Verilen Ödevler"
                      className="sm:col-span-2 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
                    />
                    <input
                      type="date"
                      value={editDraft.homeworkDueDate}
                      onChange={(e) =>
                        setEditDraft((p) => ({ ...p, homeworkDueDate: e.target.value }))
                      }
                      className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={editDraft.teacherNote}
                    onChange={(e) => setEditDraft((p) => ({ ...p, teacherNote: e.target.value }))}
                    placeholder="Öğretmen Değerlendirmesi"
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingLogId(null)}
                      className="rounded-xl bg-white border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700"
                    >
                      Vazgeç
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveEditLog}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-1.5 text-xs font-extrabold"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Kaydet</span>
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={`${item._studentCode}-${item.id}`}
                className="rounded-2xl border border-slate-200 bg-white hover:border-indigo-300 transition overflow-hidden shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  className="w-full text-left p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 text-indigo-800 px-2.5 py-0.5 text-[11px] font-extrabold">
                        <Calendar className="w-3 h-3" />
                        {formatDisplayDate(item)}
                      </span>
                      {item.time && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-[11px] font-bold">
                          <Clock className="w-3 h-3" />
                          {item.time}
                        </span>
                      )}
                      {item.subject && (
                        <span className="rounded-full bg-violet-50 text-violet-800 px-2.5 py-0.5 text-[10.5px] font-extrabold">
                          {item.subject}
                        </span>
                      )}
                      {item.understandingLevel && (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ${
                            item.understandingLevel === 'Çok İyi'
                              ? 'bg-emerald-100 text-emerald-800'
                              : item.understandingLevel === 'İyi'
                                ? 'bg-sky-100 text-sky-800'
                                : item.understandingLevel === 'Geliştirilmeli'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {item.understandingLevel}
                        </span>
                      )}
                      {hasMultipleStudents && studentFilter === 'all' && item._studentName && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 text-sky-800 px-2.5 py-0.5 text-[10.5px] font-extrabold">
                          <User className="w-3 h-3" />
                          {item._studentName}
                        </span>
                      )}
                    </div>
                    <span className="text-slate-400">
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </div>

                  <div className="font-extrabold text-sm text-slate-900">
                    {item.topicSummary ||
                      item.subTopic ||
                      (item.homework ? `Konu & Ödev: ${item.homework}` : '') ||
                      `${item.subject || 'Matematik'} Dersi`}
                    {item.subTopic && item.topicSummary && (
                      <span className="text-xs font-semibold text-indigo-600 ml-1.5">
                        • {item.subTopic}
                      </span>
                    )}
                  </div>

                  {/* Önizleme satırları: Verilen ödev + Öğretmen notu */}
                  {!isExpanded && (item.homework || noteText) && (
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                      {item.homework && (
                        <span className="inline-flex items-center gap-1 truncate max-w-full">
                          <ClipboardList className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate">Ödev: {item.homework}</span>
                        </span>
                      )}
                      {noteText && (
                        <span className="inline-flex items-center gap-1 truncate max-w-full">
                          <MessageSquare className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">{noteText}</span>
                        </span>
                      )}
                    </div>
                  )}
                </button>

                {/* DOKUNUNCA AÇILAN AYRINTILAR */}
                {isExpanded && (
                  <div className="hh-accordion-anim px-4 pb-4 pt-2 border-t border-slate-100 bg-slate-50/70 space-y-2.5 text-xs">
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      <div className="rounded-xl bg-white border border-slate-200 p-3">
                        <div className="text-[10.5px] font-bold text-slate-500">
                          İşlenen Ders & Konu
                        </div>
                        <div className="font-extrabold text-slate-900 mt-0.5">
                          {item.subject || 'Matematik'} — {item.topicSummary || 'Belirtilmedi'}
                        </div>
                        {item.subTopic && (
                          <div className="text-indigo-700 font-semibold mt-1">
                            Alt Konu: {item.subTopic}
                          </div>
                        )}
                      </div>

                      <div className="rounded-xl bg-white border border-slate-200 p-3">
                        <div className="text-[10.5px] font-bold text-slate-500 flex items-center gap-1">
                          <FileText className="w-3 h-3 text-emerald-600" />
                          Verilen Ödevler
                        </div>
                        <div className="font-semibold text-slate-800 mt-0.5">
                          {item.homework || 'Bu derste ayrıca ödev belirtilmedi.'}
                        </div>
                        {item.homeworkDueDate && (
                          <div className="text-[11px] font-extrabold text-amber-700 mt-1">
                            Teslim Tarihi: {formatDueDateDisplay(item.homeworkDueDate)}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl bg-white border border-slate-200 p-3">
                      <div className="text-[10.5px] font-bold text-slate-500 flex items-center gap-1">
                        <MessageSquare className="w-3 h-3 text-blue-600" />
                        Öğretmen Değerlendirmesi
                      </div>
                      <p className="text-slate-700 mt-1 leading-relaxed whitespace-pre-line">
                        {noteText || 'Bu ders için ek öğretmen notu girilmedi.'}
                      </p>
                    </div>

                    {isAdmin && (
                      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                        {isConfirmingDel ? (
                          <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-1.5">
                            <span className="font-bold text-rose-800">Bu ders kaydı silinsin mi?</span>
                            <button
                              type="button"
                              onClick={() => handleDeleteLog(item.id)}
                              className="rounded-lg bg-rose-600 text-white px-2.5 py-1 text-[11px] font-extrabold"
                            >
                              Evet, Sil
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700"
                            >
                              Vazgeç
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => startEditLog(item)}
                              className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3 py-1.5 text-xs font-extrabold"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Düzenle</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="inline-flex items-center gap-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3 py-1.5 text-xs font-extrabold"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Sil</span>
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

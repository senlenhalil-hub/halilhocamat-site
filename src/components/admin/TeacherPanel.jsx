import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Bell,
  Calendar,
  Check,
  ChevronLeft,
  ClipboardCheck,
  Cloud,
  CloudOff,
  CreditCard,
  Home,
  Lock,
  LogOut,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Sparkles,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import ThemeSwitcher from '../ThemeSwitcher';
import TeacherTodayView from './TeacherTodayView';
import TeacherStudentsView from './TeacherStudentsView';
import TeacherCalendarView from './TeacherCalendarView';
import TeacherMoreView from './TeacherMoreView';
import AcademicAnalysisCenter from './AcademicAnalysisCenter';
import FinishLessonModal from './FinishLessonModal';
import TeacherTemplatesModal from './TeacherTemplatesModal';
import {
  deleteLessonRequestViaApi,
  fetchTeacherPrivateData,
  saveAdminStateViaApi,
  saveTeacherPrivateData,
  updateLessonRequestViaApi,
} from '../../lib/teacherApi';
import {
  isAdminPushOptedIn,
  syncPushSubscriptionSilently,
  triggerAutomaticNotificationFromAdmin,
} from '../../lib/pwaClient';
import {
  loadTeacherWeeklyLessons,
  saveTeacherWeeklyLessons,
} from '../../data/teacherWeeklyLessons';
import { buildLessonRequestApprovalMessage } from '../../lib/whatsappTemplates';

const NAV_TABS = [
  { id: 'bugun', label: 'Bugün', icon: Home },
  { id: 'ogrenciler', label: 'Öğrenciler', icon: Users },
  { id: 'analiz', label: 'Analiz', icon: BarChart3 },
  { id: 'takvim', label: 'Takvim', icon: Calendar },
  { id: 'studio', label: 'Soru Stüdyosu', icon: Sparkles },
  { id: 'finans', label: 'Finans', icon: CreditCard },
  { id: 'daha', label: 'Daha', icon: MoreHorizontal },
];

export default function TeacherPanel({
  open,
  onClose,
  adminAuthenticated,
  adminSession,
  setAdminSession,
  adminServerError,
  setAdminServerError,
  pinInput,
  setPinInput,
  pinError,
  handleAdminLogin,
  handleAdminLogout,
  cloudConnected,
  isSupabaseConfigured,
  appTheme,
  setAppTheme,
  students,
  setStudents,
  schedule,
  setSchedule,
  normalizeAndSortSchedule,
  requests,
  setRequests,
  reviews,
  setReviews,
  resources,
  setResources,
  videos,
  setVideos,
  settings,
  setSettings,
  editingStudentCode,
  setEditingStudentCode,
  buildWhatsAppUrl,
  ScoreChart,
  notify,
  onOpenWorksheetGenerator,
  onOpenAiGenerator,
  onPreviewStudentPortal,
}) {
  const [activeTab, setActiveTab] = useState('bugun');
  const [moreSubSection, setMoreSubSection] = useState('menu');
  const [studentSubTab, setStudentSubTab] = useState('ders');
  const [tabHistory, setTabHistory] = useState([]);

  // Öğretmen özel verileri (ödeme takibi + şablonlar + gizli ders notları — ASLA site_state'e yazılmaz)
  const [payments, setPayments] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [privateNotes, setPrivateNotes] = useState([]);
  const [weeklyLessons, setWeeklyLessons] = useState(() => loadTeacherWeeklyLessons());
  const [needsMigration, setNeedsMigration] = useState(false);

  const handleUpdateWeeklyLessons = (nextList) => {
    setWeeklyLessons(nextList);
    saveTeacherWeeklyLessons(nextList);
  };

  // Birleşik Ders Yönetimi Modalı bağlamı: { student, plannedLesson, existingLog }
  const [finishLessonCtx, setFinishLessonCtx] = useState(null);
  const openUnifiedLessonModal = (student, opts = {}) => {
    if (!student) return;
    setFinishLessonCtx({
      student,
      plannedLesson: opts.plannedLesson || null,
      existingLog: opts.existingLog || null,
    });
  };
  const [templatesModalOpen, setTemplatesModalOpen] = useState(false);
  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const quickMenuRef = useRef(null);
  const [quickBulkMode, setQuickBulkMode] = useState(null); // 'homework' | 'lesson' | 'announcement'
  const [rescheduleTarget, setRescheduleTarget] = useState(null); // { student, lesson }

  // + Hızlı Ekle menüsü: sekme değişiminde, Escape tuşunda ve dışarı tıklamada otomatik kapan
  useEffect(() => {
    setQuickMenuOpen(false);
  }, [activeTab, moreSubSection]);

  // Öğretmen bir kez bildirim onayı verdiyse uygulamadan çıkıp girince veya ön plana dönünce aboneliği sessizce tazele
  useEffect(() => {
    const token = adminSession?.token;
    if (!open || !token) return undefined;

    const runSilentSync = () => {
      if (typeof window === 'undefined' || !('Notification' in window)) return;
      if (window.Notification.permission !== 'granted') return;
      if (!isAdminPushOptedIn()) return;
      syncPushSubscriptionSilently(token, { isAdmin: true }).catch(() => undefined);
    };

    runSilentSync();

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        runSilentSync();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [open, adminSession?.token]);

  useEffect(() => {
    if (!quickMenuOpen) return undefined;
    const onPointerDown = (e) => {
      if (quickMenuRef.current && !quickMenuRef.current.contains(e.target)) {
        setQuickMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setQuickMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [quickMenuOpen]);

  // Form durumları (hata halinde silinmez)
  const [newStudent, setNewStudent] = useState({
    code: '',
    name: '',
    grade: '8. Sınıf',
    target: '',
    parentName: '',
    parentTitle: 'Hanım',
    parentPhone: '',
    studentPhone: '',
  });
  const [addingStudent, setAddingStudent] = useState(false);

  const [bulkStudentCodes, setBulkStudentCodes] = useState([]);
  const [bulkTitle, setBulkTitle] = useState('');
  const [bulkDueOrDate, setBulkDueOrDate] = useState('');
  const [bulkTime, setBulkTime] = useState('17:00');
  const [bulkBody, setBulkBody] = useState('');
  const [bulkBusy, setBulkBusy] = useState(false);

  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');

  // Geri Al (Undo) kuyruğu
  const [undoItem, setUndoItem] = useState(null); // { id, label, undo, timerId }
  const undoTimerRef = useRef(null);

  useEffect(() => {
    if (!open || !adminAuthenticated) return;
    fetchTeacherPrivateData(adminSession?.token).then((res) => {
      setPayments(res.payments || []);
      setTemplates(res.templates || []);
      setPrivateNotes(res.privateNotes || []);
      setNeedsMigration(Boolean(res.needsMigration));
    });
  }, [open, adminAuthenticated, adminSession?.token]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    };
  }, []);

  const scheduleUndo = ({ label, applyImmediate, commitAfterUndo, undo }) => {
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
    }
    Promise.resolve(applyImmediate?.()).catch((err) => {
      notify(err?.message || 'İşlem başarısız oldu.', 'error');
    });
    const id = Date.now();
    const timerId = setTimeout(async () => {
      setUndoItem(null);
      try {
        await commitAfterUndo?.();
      } catch (err) {
        notify(err?.message || 'İşlem tamamlanırken hata oluştu.', 'error');
      }
    }, 4500);
    undoTimerRef.current = timerId;
    setUndoItem({
      id,
      label,
      onUndo: async () => {
        clearTimeout(timerId);
        setUndoItem(null);
        await undo?.();
        notify('İşlem geri alındı.');
      },
    });
  };

  const pendingBadgeCount = useMemo(() => {
    const reqCount = (requests || []).filter((r) => r.status !== 'onaylandi').length;
    const stuCount = (students || []).reduce(
      (acc, s) =>
        acc +
        (s.askedQuestions || []).filter((q) => q.status === 'waiting').length +
        (s.homeworks || []).filter((h) => h.studentSubmitted && h.status !== 'Tamamlandı').length,
      0
    );
    const revCount = (reviews || []).filter((r) => r.status === 'pending').length;
    return reqCount + stuCount + revCount;
  }, [requests, students, reviews]);

  const goTab = (nextTab) => {
    if (nextTab === 'studio') {
      if (activeTab !== 'daha') setTabHistory((prev) => [...prev.slice(-10), activeTab]);
      setActiveTab('daha');
      setMoreSubSection('soru-uret');
      return;
    }
    if (nextTab === 'finans') {
      if (activeTab !== 'daha') setTabHistory((prev) => [...prev.slice(-10), activeTab]);
      setActiveTab('daha');
      setMoreSubSection('odemeler');
      return;
    }
    if (nextTab !== activeTab) {
      setTabHistory((prev) => [...prev.slice(-10), activeTab]);
      setActiveTab(nextTab);
    }
    if (nextTab === 'daha') setMoreSubSection('menu');
  };

  const goBack = () => {
    if (activeTab === 'daha' && moreSubSection !== 'menu') {
      setMoreSubSection('menu');
      return;
    }
    if (tabHistory.length > 0) {
      const prev = tabHistory[tabHistory.length - 1];
      setTabHistory((h) => h.slice(0, -1));
      setActiveTab(prev);
    } else if (activeTab !== 'bugun') {
      setActiveTab('bugun');
    }
  };

  // Güvenli sunucu yazma yardımcıları
  const persistStudentsSafe = async (nextStudents) => {
    setStudents(nextStudents);
    await saveAdminStateViaApi(adminSession?.token, 'students', nextStudents);
    return nextStudents;
  };

  const persistScheduleSafe = async (nextSchedule) => {
    const normalized = normalizeAndSortSchedule(nextSchedule);
    setSchedule(normalized);
    await saveAdminStateViaApi(adminSession?.token, 'schedule', normalized);
    return normalized;
  };

  const updateStudent = async (code, updater, options = {}) => {
    const next = (students || []).map((s) => (s.code === code ? updater(s) : s));
    await persistStudentsSafe(next);
    if (!options.silent) {
      notify(options.message || 'Öğrenci kaydı güncellendi.');
    }
    return next;
  };

  const handleSavePayments = async (nextPayments) => {
    setPayments(nextPayments);
    const res = await saveTeacherPrivateData(adminSession?.token, { payments: nextPayments });
    setNeedsMigration(Boolean(res.needsMigration));
  };

  const handleSaveTemplates = async (nextTemplates) => {
    setTemplates(nextTemplates);
    const res = await saveTeacherPrivateData(adminSession?.token, { templates: nextTemplates });
    setNeedsMigration(Boolean(res.needsMigration));
  };

  const handleSavePrivateNotes = async (nextNotes) => {
    setPrivateNotes(nextNotes);
    const res = await saveTeacherPrivateData(adminSession?.token, { privateNotes: nextNotes });
    setNeedsMigration(Boolean(res.needsMigration));
  };

  // BİRLEŞİK DERS YÖNETİMİ (Tek seferde: ders durumu + takvim + paket + konu + ödev + gizli not + bildirim)
  const handleFinishLessonSave = async ({
    student,
    plannedLessonId = '',
    existingLogId = '',
    lessonStatus = 'completed',
    lessonDate,
    lessonTime = '',
    attendance,
    understanding,
    topicTitle,
    topicOutcomeCode,
    homeworkTitle,
    homeworkDue,
    parentComment,
    privateTeacherNote = '',
    eveningQuestion,
  }) => {
    const nowId = Date.now();
    const isEdit = Boolean(existingLogId);
    const logId = isEdit ? existingLogId : `log-${nowId}`;
    const normStatus = normalizeLessonStatus(lessonStatus);
    const isCompleted = normStatus === 'completed';

    const nextLog = {
      id: logId,
      plannedLessonId: plannedLessonId || '',
      lessonStatus: normStatus,
      status: normStatus,
      date: lessonDate,
      isoDate: lessonDate,
      time: lessonTime || '',
      topicSummary: topicTitle,
      outcomeCode: topicOutcomeCode || '',
      homework: homeworkTitle || '',
      homeworkGiven: homeworkTitle || '',
      homeworkDueDate: homeworkTitle ? homeworkDue || '' : '',
      teacherNote: parentComment || '',
      attendance: isCompleted ? attendance : '',
      understanding: isCompleted ? understanding : '',
      createdAt: isEdit ? undefined : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const nextStudents = await updateStudent(
      student.code,
      (s) => {
        // 1) lessonLogs güncelle (ekle veya düzenle)
        const prevLogs = Array.isArray(s.lessonLogs) ? s.lessonLogs : [];
        const nextLogs = isEdit
          ? prevLogs.map((l) => (l.id === logId ? { ...l, ...nextLog, createdAt: l.createdAt || new Date().toISOString() } : l))
          : [{ ...nextLog, createdAt: new Date().toISOString() }, ...prevLogs];

        // 2) Takvimde planlı dersin durumunu ve rengini güncelle
        const prevPlanned = Array.isArray(s.plannedLessons) ? s.plannedLessons : [];
        const nextPlanned = prevPlanned.map((ls) => {
          const matchById = plannedLessonId && ls.id === plannedLessonId;
          const matchByDate = !plannedLessonId && ls.date === lessonDate && (!lessonTime || normalizeSlotStartHHMM(ls.time) === normalizeSlotStartHHMM(lessonTime));
          if (matchById || matchByDate) {
            return { ...ls, status: normStatus };
          }
          return ls;
        });

        // 3) Konular & müfredat (yalnızca tamamlanan derslerde tamamlandı işaretle)
        const prevTopics = Array.isArray(s.topics) ? s.topics : [];
        let nextTopics = prevTopics;
        if (isCompleted && topicTitle) {
          const topicExists = prevTopics.some(
            (t) => String(t.title || '').trim().toLowerCase() === topicTitle.toLowerCase()
          );
          nextTopics = topicExists
            ? prevTopics.map((t) =>
                String(t.title || '').trim().toLowerCase() === topicTitle.toLowerCase()
                  ? { ...t, date: lessonDate, status: 'Tamamlandı', outcomeCode: topicOutcomeCode || t.outcomeCode || '' }
                  : t
              )
            : [
                {
                  id: `top-${nowId}`,
                  date: lessonDate,
                  title: topicTitle,
                  status: 'Tamamlandı',
                  outcomeCode: topicOutcomeCode || '',
                },
                ...prevTopics,
              ];
        }

        // 4) Ödevler (sourceLogId ile bağlı, düzenlemede güncellenir)
        const prevHomeworks = Array.isArray(s.homeworks) ? s.homeworks : [];
        let nextHomeworks = prevHomeworks;
        if (homeworkTitle) {
          const linkedIdx = prevHomeworks.findIndex((h) => h.sourceLogId === logId || h.id === `loghw-${logId}`);
          if (linkedIdx >= 0) {
            nextHomeworks = prevHomeworks.map((h, idx) =>
              idx === linkedIdx
                ? { ...h, title: homeworkTitle, due: homeworkDue || h.due || 'Sonraki ders', topicSummary: topicTitle }
                : h
            );
          } else {
            nextHomeworks = [
              {
                id: `hw-${nowId}`,
                sourceLogId: logId,
                title: homeworkTitle,
                due: homeworkDue || 'Sonraki ders',
                topicSummary: topicTitle,
                status: 'Bekliyor',
              },
              ...prevHomeworks,
            ];
          }
        }

        const prevProgress = s.curriculumProgress || { themes: {}, outcomes: {} };
        const nextOutcomes = { ...(prevProgress.outcomes || {}) };
        if (isCompleted && topicOutcomeCode) {
          nextOutcomes[topicOutcomeCode] = true;
        }

        // 5) En son tamamlanan ders özeti (paket sayacı yalnızca tamamlananları sayar)
        const latestCompleted = nextLogs.find(isCountableCompletedLesson) || null;
        const completedCount = nextLogs.filter(isCountableCompletedLesson).length;

        return {
          ...s,
          attendance: isCompleted && attendance ? attendance : s.attendance,
          attendanceStatus: isCompleted && attendance ? attendance : s.attendanceStatus,
          understanding: isCompleted && understanding ? understanding : s.understanding,
          weeklyNote: isCompleted && parentComment ? parentComment : s.weeklyNote || '',
          parentQuestion: isCompleted && eveningQuestion ? eveningQuestion : s.parentQuestion || '',
          packageUsed: completedCount,
          lastLessonSummary: latestCompleted
            ? {
                date: latestCompleted.date,
                topic: latestCompleted.topicSummary,
                understanding: latestCompleted.understanding || 'green',
                homework: latestCompleted.homework || latestCompleted.homeworkGiven || '',
                homeworkDueDate: latestCompleted.homeworkDueDate || '',
                teacherNote: latestCompleted.teacherNote || '',
              }
            : s.lastLessonSummary,
          curriculumProgress: {
            themes: prevProgress.themes || {},
            outcomes: nextOutcomes,
          },
          plannedLessons: nextPlanned,
          lessonLogs: nextLogs,
          topics: nextTopics,
          homeworks: nextHomeworks,
        };
      },
      { silent: true }
    );

    // 6) Öğretmene Özel Gizli Not — YALNIZCA teacher_private_state'e kaydedilir (ASLA site_state'e yazılmaz!)
    const cleanPrivate = String(privateTeacherNote || '').trim();
    const existingPrivateIdx = (privateNotes || []).findIndex(
      (n) => n.lessonId === logId && n.studentCode === student.code
    );
    let nextPrivateNotes = [...(privateNotes || [])];
    if (cleanPrivate) {
      const noteObj = {
        id: existingPrivateIdx >= 0 ? nextPrivateNotes[existingPrivateIdx].id : `pnote-${nowId}`,
        lessonId: logId,
        studentCode: student.code,
        date: lessonDate,
        topic: topicTitle,
        text: cleanPrivate,
        updatedAt: new Date().toISOString(),
      };
      if (existingPrivateIdx >= 0) {
        nextPrivateNotes[existingPrivateIdx] = noteObj;
      } else {
        nextPrivateNotes = [noteObj, ...nextPrivateNotes];
      }
      await handleSavePrivateNotes(nextPrivateNotes);
    } else if (existingPrivateIdx >= 0) {
      nextPrivateNotes.splice(existingPrivateIdx, 1);
      await handleSavePrivateNotes(nextPrivateNotes);
    }

    // 7) İptal veya Telafi durumunda eski hatırlatmayı iptal et ve booked_slots senkronize et
    if (adminSession?.token) {
      if (normStatus === 'cancelled' || normStatus === 'makeup') {
        await cancelScheduledReminderViaApi(adminSession.token, {
          studentCode: student.code,
          lessonId: plannedLessonId || logId,
        });
        if (lessonDate && lessonTime) {
          await syncBookedSlotViaApi(adminSession.token, {
            lessonDate,
            startTime: normalizeSlotStartHHMM(lessonTime),
            status: normStatus,
            slotAction: 'delete',
          });
        }
      } else if (isCompleted && !isEdit) {
        await triggerAutomaticNotificationFromAdmin(adminSession.token, {
          eventType: 'lesson_completed_log',
          studentCode: student.code,
          studentName: student.name,
          logId,
          lessonDate,
          topicSummary: topicTitle,
          homeworkTitle: homeworkTitle || '',
          homeworkDueDate: homeworkTitle ? homeworkDue || '' : '',
          clientHints: { students: nextStudents },
        });
      }
    }

    notify(
      isEdit
        ? `${student.name} ders kaydı güncellendi ve paket sayacı senkronize edildi.`
        : isCompleted
          ? `${student.name} dersi tamamlandı; veli ve öğrenciye bildirim gönderildi.`
          : `${student.name} ders durumu (${normStatus === 'cancelled' ? 'İptal' : normStatus === 'makeup' ? 'Telafi Gerekli' : 'Planlandı'}) kaydedildi.`
    );
  };

  // Ders Kaydını Sil (paket sayacını ve gizli notu otomatik geri alır)
  const handleDeleteLessonLog = async (student, log) => {
    if (!student?.code || !log?.id) return;
    await updateStudent(
      student.code,
      (s) => {
        const nextLogs = (s.lessonLogs || []).filter((l) => l.id !== log.id);
        const nextPlanned = (s.plannedLessons || []).map((ls) =>
          log.plannedLessonId && ls.id === log.plannedLessonId ? { ...ls, status: 'planned' } : ls
        );
        const completedCount = nextLogs.filter(isCountableCompletedLesson).length;
        return {
          ...s,
          lessonLogs: nextLogs,
          plannedLessons: nextPlanned,
          packageUsed: completedCount,
        };
      },
      { silent: true }
    );
    const nextPriv = (privateNotes || []).filter(
      (n) => !(n.lessonId === log.id && n.studentCode === student.code)
    );
    if (nextPriv.length !== (privateNotes || []).length) {
      await handleSavePrivateNotes(nextPriv);
    }
    notify('Ders kaydı silindi; paket sayacı otomatik güncellendi.');
  };

  // Ödev Onayla + XP + Tek Bildirim
  const handleApproveHomework = async (student, hw) => {
    const nextStudents = await updateStudent(
      student.code,
      (s) => ({
        ...s,
        homeworks: (s.homeworks || []).map((h) =>
          h.id === hw.id
            ? { ...h, status: 'Tamamlandı', studentSubmitted: false, approvedAt: new Date().toISOString() }
            : h
        ),
      }),
      { silent: true }
    );
    if (adminSession?.token) {
      await triggerAutomaticNotificationFromAdmin(adminSession.token, {
        eventType: 'homework_approved',
        studentCode: student.code,
        studentName: student.name,
        homeworkId: hw.id,
        homeworkTitle: hw.title,
        clientHints: { students: nextStudents },
      });
    }
    notify(`${student.name} ödevi onaylandı ve XP eklendi.`);
  };

  // Ödev Tekrar Gözden Geçir (Not ekleyerek öğrenci ve veliye geri bildir)
  const handleRequestHomeworkRevision = async (student, hw, feedbackText = '') => {
    const cleanFeedback = String(feedbackText || '').trim();
    const nextStudents = await updateStudent(
      student.code,
      (s) => ({
        ...s,
        homeworks: (s.homeworks || []).map((h) =>
          h.id === hw.id
            ? {
                ...h,
                status: 'Tekrar Gözden Geçir',
                studentSubmitted: false,
                teacherFeedback: cleanFeedback || 'Lütfen eksik veya hatalı kısımları tekrar kontrol et.',
              }
            : h
        ),
      }),
      { silent: true }
    );
    if (adminSession?.token) {
      await triggerAutomaticNotificationFromAdmin(adminSession.token, {
        eventType: 'homework_revision_requested',
        studentCode: student.code,
        studentName: student.name,
        homeworkId: hw.id,
        homeworkTitle: hw.title,
        teacherFeedback: cleanFeedback,
        clientHints: { students: nextStudents },
      });
    }
    notify(`${student.name} için tekrar gözden geçirme notu iletildi.`);
  };

  // Merkezi & Atomik Ders Talebi Onayı (Çakışma Kontrolü + Takvim + Öğrenci Sıradaki Ders + Hatırlatma)
  const handleApproveLessonRequest = async (req, { teacherNote = '', forceOnConflict = false } = {}) => {
    const targetDate = getNextDateForTurkishDay(req.day);
    const targetTime = normalizeSlotStartHHMM(req.timeSlot);

    // 1) Çakışma kontrolü
    if (!forceOnConflict) {
      const conflict = findLessonConflict({
        students,
        date: targetDate,
        time: targetTime,
        excludeLessonId: req.targetLessonId || '',
      });
      if (conflict) {
        const proceed =
          typeof window !== 'undefined'
            ? window.confirm(
                `Çakışma Uyarısı: ${targetDate} ${targetTime} saatinde ${conflict.student.name} ile onaylı başka bir ders görünüyor. Yine de onaylamak istiyor musunuz?`
              )
            : true;
        if (!proceed) return;
      }
    }

    // Eşleşen öğrenciyi bul (studentCode > telefon > ad)
    const cleanReqPhone = String(req.phone || '').replace(/\D/g, '').slice(-10);
    const matchedStudent =
      (students || []).find(
        (s) => req.studentCode && String(s.code || '').toUpperCase() === String(req.studentCode).toUpperCase()
      ) ||
      (students || []).find(
        (s) => cleanReqPhone && String(s.parentPhone || '').replace(/\D/g, '').slice(-10) === cleanReqPhone
      ) ||
      null;

    // WhatsApp onay mesajını senkron aç (iOS popup engelini aşar)
    if (req?.phone && req.phone !== 'Portal Talebi' && typeof window !== 'undefined' && typeof buildWhatsAppUrl === 'function') {
      const waUrl = buildWhatsAppUrl(req.phone, buildLessonRequestApprovalMessage(req, matchedStudent));
      if (waUrl && waUrl.startsWith('http')) {
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      }
    }

    const approvedLessonId = `ls-req-${Date.now()}`;
    const prevReqs = [...requests];
    const prevSched = [...schedule];
    const prevStudents = [...students];

    // 2) Talebi approved yap + takvimde slotu dolu işaretle
    setRequests((p) =>
      p.map((r) =>
        r.id === req.id
          ? { ...r, status: 'onaylandi', approvedLessonId, teacherNote: teacherNote || r.teacherNote || '' }
          : r
      )
    );
    await persistScheduleSafe(
      (schedule || []).map((d) =>
        d.day === req.day
          ? {
              ...d,
              slots: (d.slots || []).map((s) =>
                s.time === req.timeSlot ? { ...s, status: 'dolu' } : s
              ),
            }
          : d
      )
    );

    // 3) Öğrenci kaydı varsa Sıradaki Ders'i atomik güncelle (erteleme ise eskisini rescheduled yap)
    let updatedStudents = prevStudents;
    if (matchedStudent) {
      const newLessonObj = {
        id: approvedLessonId,
        date: targetDate,
        time: req.timeSlot || targetTime,
        title:
          req.requestType === 'makeup'
            ? 'Telafi Matematik Dersi'
            : req.requestType === 'reschedule'
              ? 'Ertelenen Matematik Dersi'
              : 'Onaylı Özel Ders',
        lessonType: req.lessonType || 'Online',
        status: 'planned',
      };
      updatedStudents = await updateStudent(
        matchedStudent.code,
        (s) => {
          const prevPlanned = Array.isArray(s.plannedLessons) ? s.plannedLessons : [];
          const mappedOld =
            req.requestType === 'reschedule' && req.targetLessonId
              ? prevPlanned.map((ls) =>
                  ls.id === req.targetLessonId ? { ...ls, status: 'rescheduled' } : ls
                )
              : prevPlanned;
          return {
            ...s,
            plannedLessons: [newLessonObj, ...mappedOld],
          };
        },
        { silent: true }
      );
    }

    // 4) Sunucu senkronizasyonu: lesson_requests + booked_slots + scheduled_notifications
    try {
      await updateLessonRequestViaApi(adminSession?.token, req.id, 'onaylandi', prevReqs, {
        approvedLessonId,
        teacherNote,
      });
      if (adminSession?.token) {
        await syncBookedSlotViaApi(adminSession.token, {
          lessonDate: targetDate,
          startTime: targetTime,
          status: 'booked',
          studentName: matchedStudent?.name || req.parentName,
        });
        if (matchedStudent) {
          if (req.requestType === 'reschedule' && req.targetLessonId) {
            await cancelScheduledReminderViaApi(adminSession.token, {
              studentCode: matchedStudent.code,
              lessonId: req.targetLessonId,
            });
          }
          await triggerAutomaticNotificationFromAdmin(adminSession.token, {
            eventType: 'lesson_scheduled',
            studentCode: matchedStudent.code,
            studentName: matchedStudent.name,
            lessonId: approvedLessonId,
            lessonDate: targetDate,
            lessonTime: targetTime,
            lessonTitle: `${req.day} ${req.timeSlot} Birebir Matematik Dersi`,
            clientHints: { students: updatedStudents },
          }).catch(() => {});
        }
      }
      notify(`${req.parentName} talebi onaylandı; takvim, öğrenci programı ve hatırlatma senkronize edildi.`);
    } catch (err) {
      setRequests(prevReqs);
      await persistScheduleSafe(prevSched);
      notify(err?.message || 'Talep onaylanırken hata oluştu.', 'error');
    }
  };

  // Talep durumu güncelleme (Alternatif Saat / Reddedildi)
  const handleUpdateRequestStatus = async (req, nextStatus, teacherNote = '') => {
    const prevReqs = [...requests];
    setRequests((p) =>
      p.map((r) => (r.id === req.id ? { ...r, status: nextStatus, teacherNote } : r))
    );
    try {
      await updateLessonRequestViaApi(adminSession?.token, req.id, nextStatus, prevReqs, {
        teacherNote,
      });
      notify(
        nextStatus === 'alternatif'
          ? 'Alternatif saat notu veliye iletildi.'
          : 'Talep durumu güncellendi.'
      );
    } catch (err) {
      setRequests(prevReqs);
      notify(err?.message || 'Talep güncellenemedi.', 'error');
    }
  };

  // Yerinde Soru Yanıtla
  const handleQuickAnswerQuestion = async (student, question, answerText) => {
    if (!adminSession?.token) {
      notify('Soru yanıtlamak için sunucu oturumu gerekli.', 'error');
      return;
    }
    const resp = await fetch('/api/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`,
      },
      body: JSON.stringify({
        action: 'admin_answer_question',
        studentCode: student.code,
        questionId: question.id,
        answerText,
        clientHints: { students },
      }),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data.ok) {
      notify(data.error || 'Soru yanıtlanamadı.', 'error');
      return;
    }
    const nextStudents = (students || []).map((s) =>
      s.code === student.code
        ? {
            ...s,
            askedQuestions: (s.askedQuestions || []).map((q) =>
              q.id === question.id
                ? { ...q, status: 'answered', answerText, answeredAt: new Date().toISOString() }
                : q
            ),
          }
        : s
    );
    await persistStudentsSafe(nextStudents);
    notify(`${student.name} sorusu yanıtlandı.`);
  };

  // Toplu Ders Planla (Grup dersi + Haftalık tekrar)
  const handlePlanLessonsBulk = async (studentCodes, entries, slotMeta = {}) => {
    const codeSet = new Set(studentCodes);
    const createdByStudent = {};
    const nextStudents = (students || []).map((s) => {
      if (!codeSet.has(s.code)) return s;
      const newLessons = entries.map((en, idx) => ({
        id: `ls-${Date.now()}-${idx}-${s.code}`,
        date: en.date,
        time: en.time,
        title: en.title,
      }));
      createdByStudent[s.code] = newLessons;
      return {
        ...s,
        plannedLessons: [...newLessons, ...(s.plannedLessons || [])],
      };
    });
    await persistStudentsSafe(nextStudents);

    if (slotMeta.markSlotDay && slotMeta.markSlotTime) {
      const nextSched = (schedule || []).map((d) =>
        d.day === slotMeta.markSlotDay
          ? {
              ...d,
              slots: (d.slots || []).map((sl) =>
                sl.time === slotMeta.markSlotTime ? { ...sl, status: 'dolu' } : sl
              ),
            }
          : d
      );
      await persistScheduleSafe(nextSched);
    }

    if (adminSession?.token) {
      for (const s of nextStudents) {
        const list = createdByStudent[s.code];
        if (!list?.length) continue;
        await triggerAutomaticNotificationFromAdmin(adminSession.token, {
          eventType: 'lesson_scheduled',
          studentCode: s.code,
          studentName: s.name,
          lessonId: list[0].id,
          lessonDate: list[0].date,
          lessonTime: list[0].time,
          lessonTitle: list[0].title,
          clientHints: { students: nextStudents },
        }).catch(() => {});
      }
    }
    notify(`${studentCodes.length} öğrenci için ${entries.length} ders planlandı.`);
  };

  // Yeni Öğrenci Ekle
  const handleAddStudentSubmit = async (e) => {
    e.preventDefault();
    const code = newStudent.code.trim().toUpperCase();
    const name = newStudent.name.trim();
    if (!code || !name) {
      notify('Öğrenci kodu ve adı zorunludur.', 'error');
      return;
    }
    if ((students || []).some((s) => s.code.toUpperCase() === code)) {
      notify('Bu öğrenci kodu zaten kayıtlı.', 'error');
      return;
    }
    setAddingStudent(true);
    try {
      const created = {
        code,
        name,
        grade: newStudent.grade.trim() || '8. Sınıf',
        target: newStudent.target.trim() || 'Matematik Başarısını Artırmak',
        parentName: newStudent.parentName.trim(),
        parentTitle: newStudent.parentTitle || 'Hanım',
        parentPhone: newStudent.parentPhone.trim(),
        studentPhone: newStudent.studentPhone.trim(),
        homeworkRate: 100,
        weeklyNote: 'Yeni kayıt oluşturuldu.',
        topics: [],
        homeworks: [],
        scores: [],
        plannedLessons: [],
        lessonLogs: [],
        maxScore: 100,
        scoreUnit: 'Puan',
      };
      await persistStudentsSafe([created, ...(students || [])]);
      setEditingStudentCode(code);
      setNewStudent({
        code: '',
        name: '',
        grade: '8. Sınıf',
        target: '',
        parentName: '',
        parentTitle: 'Hanım',
        parentPhone: '',
        studentPhone: '',
      });
      setAddStudentOpen(false);
      setActiveTab('ogrenciler');
      notify(`${name} (${code}) eklendi.`);
    } catch (err) {
      notify(err?.message || 'Öğrenci eklenemedi.', 'error');
    } finally {
      setAddingStudent(false);
    }
  };

  // Hızlandırıcı Toplu İşlem Submit
  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    if (bulkStudentCodes.length === 0 && quickBulkMode !== 'announcement') {
      notify('En az bir öğrenci seçin.', 'error');
      return;
    }
    setBulkBusy(true);
    try {
      if (quickBulkMode === 'homework') {
        if (!bulkTitle.trim()) {
          notify('Ödev metni zorunludur.', 'error');
          setBulkBusy(false);
          return;
        }
        const codeSet = new Set(bulkStudentCodes);
        const nowId = Date.now();
        const nextStudents = (students || []).map((s) =>
          codeSet.has(s.code)
            ? {
                ...s,
                homeworks: [
                  {
                    id: `hw-${nowId}-${s.code}`,
                    title: bulkTitle.trim(),
                    due: bulkDueOrDate.trim() || 'Sonraki ders',
                    status: 'Bekliyor',
                  },
                  ...(s.homeworks || []),
                ],
              }
            : s
        );
        await persistStudentsSafe(nextStudents);
        if (adminSession?.token) {
          for (const code of bulkStudentCodes) {
            const st = nextStudents.find((s) => s.code === code);
            if (!st) continue;
            await triggerAutomaticNotificationFromAdmin(adminSession.token, {
              eventType: 'homework_assigned',
              studentCode: st.code,
              studentName: st.name,
              homeworkId: `hw-${nowId}-${st.code}`,
              homeworkTitle: bulkTitle.trim(),
              homeworkDue: bulkDueOrDate.trim() || 'Sonraki ders',
              clientHints: { students: nextStudents },
            }).catch(() => {});
          }
        }
        notify(`${bulkStudentCodes.length} öğrenciye ödev verildi.`);
      } else if (quickBulkMode === 'lesson') {
        if (!bulkDueOrDate || !bulkTime) {
          notify('Tarih ve saat seçin.', 'error');
          setBulkBusy(false);
          return;
        }
        await handlePlanLessonsBulk(bulkStudentCodes, [
          {
            date: bulkDueOrDate,
            time: bulkTime,
            title: bulkTitle.trim() || 'Grup / Birebir Matematik Dersi',
          },
        ]);
      } else if (quickBulkMode === 'announcement') {
        if (!adminSession?.token) {
          notify('Duyuru göndermek için doğrulanmış sunucu oturumu gerekli.', 'error');
          setBulkBusy(false);
          return;
        }
        const titleText = bulkTitle.trim() || 'Halil Hoca Duyuru';
        const bodyText = bulkBody.trim();
        if (!bodyText) {
          notify('Duyuru mesajı boş olamaz.', 'error');
          setBulkBusy(false);
          return;
        }
        const targets = bulkStudentCodes.length > 0 ? bulkStudentCodes : [null];
        for (const code of targets) {
          const resp = await fetch('/api/notifications', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${adminSession.token}`,
            },
            body: JSON.stringify({
              action: 'send_manual',
              title: titleText,
              body: bodyText,
              targetAudience: code ? 'student_and_parent' : 'all',
              targetStudentCode: code,
              actionUrl: '/veli',
            }),
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok || !data.ok) {
            throw new Error(data.error || 'Duyuru gönderilemedi.');
          }
        }
        notify('Duyuru başarıyla gönderildi.');
      }
      setQuickBulkMode(null);
      setBulkTitle('');
      setBulkBody('');
      setBulkDueOrDate('');
      setBulkStudentCodes([]);
    } catch (err) {
      notify(err?.message || 'İşlem başarısız oldu.', 'error');
    } finally {
      setBulkBusy(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className={
        adminAuthenticated
          ? 'fixed inset-0 z-50 hh-shell hh-math-bg text-slate-900 dark:text-slate-100 flex flex-col overflow-hidden'
          : 'fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto'
      }
    >
      {!adminAuthenticated ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
          <form onSubmit={handleAdminLogin} className="py-4 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white mx-auto flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Öğretmen Yönetim Paneli
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Takvim, öğrenci takibi ve bekleyen işleri yönetmek için PIN kodunuzu girin.
            </p>
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="PIN Kodu"
              className="w-full min-h-[48px] text-center tracking-widest font-bold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 text-base text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {pinError && <p className="text-xs text-rose-600 font-bold">{pinError}</p>}
            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm transition"
            >
              Giriş Yap
            </button>
          </form>
        </div>
      ) : (
        <div className="flex flex-1 min-h-0 w-full overflow-hidden">
          {/* MASAÜSTÜ SOL MENÜ */}
          <aside className="hidden lg:flex lg:w-64 shrink-0 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 justify-between">
            <div className="space-y-6">
              <div className="px-2">
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Halilhocamat
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-white">
                  Öğretmen Paneli
                </div>
                <div className="mt-2">
                  {cloudConnected ? (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-full">
                      <Cloud className="w-3.5 h-3.5" />
                      Supabase Bağlı
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-1 rounded-full">
                      <CloudOff className="w-3.5 h-3.5" />
                      {isSupabaseConfigured ? 'Bağlantı bekleniyor' : 'Yerel Mod'}
                    </span>
                  )}
                </div>
              </div>

              <nav className="space-y-1.5">
                {NAV_TABS.map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  const showBadge = t.id === 'bugun' && pendingBadgeCount > 0;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => goTab(t.id)}
                      className={`w-full min-h-[46px] px-3.5 rounded-xl flex items-center justify-between text-sm font-bold transition ${
                        active
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{t.label}</span>
                      </span>
                      {showBadge && (
                        <span
                          className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                            active ? 'bg-white text-indigo-700' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {pendingBadgeCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={handleAdminLogout}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <LogOut className="w-4 h-4" />
                <span>Oturumu Kilitle</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                <span>Siteye Dön</span>
              </button>
            </div>
          </aside>

          {/* ANA İÇERİK ALANI */}
          <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
            {/* ÜST BAR */}
            <header className="shrink-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-2 pwa-safe-top">
              <div className="flex items-center gap-2 min-w-0">
                {(activeTab !== 'bugun' || (activeTab === 'daha' && moreSubSection !== 'menu')) && (
                  <button
                    type="button"
                    onClick={goBack}
                    className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0"
                    aria-label="Geri"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                )}
                <div className="min-w-0">
                  <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate">
                    {NAV_TABS.find((t) => t.id === activeTab)?.label || 'Öğretmen Paneli'}
                  </h1>
                </div>
              </div>

              <div ref={quickMenuRef} className="flex items-center gap-2 shrink-0 relative">
                <button
                  type="button"
                  onClick={() => setQuickMenuOpen((v) => !v)}
                  className="min-h-[44px] px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Hızlı Ekle</span>
                </button>
                <ThemeSwitcher theme={appTheme} onChange={setAppTheme} />
                <button
                  type="button"
                  onClick={onClose}
                  className="lg:hidden min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200"
                  aria-label="Paneli kapat"
                >
                  <X className="w-5 h-5" />
                </button>

                {quickMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-1.5 z-40 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setQuickMenuOpen(false);
                        setBulkStudentCodes(students?.[0]?.code ? [students[0].code] : []);
                        setQuickBulkMode('lesson');
                      }}
                      className="w-full min-h-[44px] px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2"
                    >
                      <Calendar className="w-4 h-4 text-indigo-600" />
                      <span>Ders / Grup Dersi Planla</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickMenuOpen(false);
                        setBulkStudentCodes([]);
                        setQuickBulkMode('homework');
                      }}
                      className="w-full min-h-[44px] px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2"
                    >
                      <ClipboardCheck className="w-4 h-4 text-indigo-600" />
                      <span>Toplu Ödev Ver</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickMenuOpen(false);
                        setAddStudentOpen(true);
                      }}
                      className="w-full min-h-[44px] px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2"
                    >
                      <UserPlus className="w-4 h-4 text-indigo-600" />
                      <span>Yeni Öğrenci Ekle</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickMenuOpen(false);
                        setBulkStudentCodes([]);
                        setQuickBulkMode('announcement');
                      }}
                      className="w-full min-h-[44px] px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2"
                    >
                      <Bell className="w-4 h-4 text-indigo-600" />
                      <span>Toplu Duyuru Gönder</span>
                    </button>
                  </div>
                )}
              </div>
            </header>

            {/* KAYDIRILABİLİR İÇERİK */}
            <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-4 sm:px-6 py-5">
              <div className="max-w-5xl mx-auto">
                {activeTab === 'bugun' && (
                  <TeacherTodayView
                    students={students}
                    weeklyLessons={weeklyLessons}
                    schedule={schedule}
                    requests={requests}
                    reviews={reviews}
                    buildWhatsAppUrl={buildWhatsAppUrl}
                    settings={settings}
                    onOpenFinishLesson={(st, opts = {}) => openUnifiedLessonModal(st, opts)}
                    onOpenAddStudentWithName={(name) => {
                      const codeBase = String(name || 'OGRENCI')
                        .toUpperCase()
                        .replace(/[^A-Z0-9]/g, '')
                        .slice(0, 8) || 'OGRENCI';
                      setNewStudent({
                        code: `${codeBase}-1`,
                        name: name || '',
                        grade: '8. Sınıf',
                        target: '',
                        parentName: '',
                        parentTitle: 'Hanım',
                        parentPhone: '',
                        studentPhone: '',
                      });
                      setAddStudentOpen(true);
                    }}
                    onRescheduleLesson={(st, ls) => {
                      setRescheduleTarget({ student: st, lesson: ls });
                      setRescheduleDate(ls.date || '');
                      setRescheduleTime(ls.time || '');
                    }}
                    onApproveRequest={handleApproveLessonRequest}
                    onUpdateRequestStatus={handleUpdateRequestStatus}
                    onDeleteRequest={(req) => {
                      const prevReqs = [...requests];
                      scheduleUndo({
                        label: `${req.parentName} talebi silindi`,
                        applyImmediate: () => setRequests((p) => p.filter((r) => r.id !== req.id)),
                        commitAfterUndo: () =>
                          deleteLessonRequestViaApi(adminSession?.token, req.id, prevReqs),
                        undo: () => setRequests(prevReqs),
                      });
                    }}
                    onQuickAnswerQuestion={handleQuickAnswerQuestion}
                    onApproveHomework={handleApproveHomework}
                    onRequestHomeworkRevision={handleRequestHomeworkRevision}
                    onApproveReview={async (rev) => {
                      const next = (reviews || []).map((r) =>
                        r.id === rev.id ? { ...r, status: 'approved' } : r
                      );
                      setReviews(next);
                      await saveAdminStateViaApi(adminSession?.token, 'reviews', next);
                      notify('Yorum onaylandı ve yayınlandı.');
                    }}
                    onDeleteReview={(rev) => {
                      const prev = [...(reviews || [])];
                      const next = prev.filter((r) => r.id !== rev.id);
                      scheduleUndo({
                        label: `${rev.author} yorumu silindi`,
                        applyImmediate: () => setReviews(next),
                        commitAfterUndo: () =>
                          saveAdminStateViaApi(adminSession?.token, 'reviews', next),
                        undo: () => setReviews(prev),
                      });
                    }}
                    onOpenStudent={(code, sub = 'ders') => {
                      setEditingStudentCode(code);
                      setStudentSubTab(sub);
                      goTab('ogrenciler');
                    }}
                  />
                )}

                {activeTab === 'ogrenciler' && (
                  <TeacherStudentsView
                    students={students}
                    setStudents={setStudents}
                    editingStudentCode={editingStudentCode}
                    setEditingStudentCode={setEditingStudentCode}
                    studentSubTab={studentSubTab}
                    setStudentSubTab={setStudentSubTab}
                    adminSession={adminSession}
                    payments={payments}
                    privateNotes={privateNotes}
                    onSavePrivateNotes={handleSavePrivateNotes}
                    needsMigration={needsMigration}
                    templates={templates}
                    onSavePayments={handleSavePayments}
                    onScheduleUndo={scheduleUndo}
                    onOpenAddStudent={() => setAddStudentOpen(true)}
                    onOpenFinishLesson={(st, opts = {}) => openUnifiedLessonModal(st, opts)}
                    onDeleteLessonLog={handleDeleteLessonLog}
                    ScoreChart={ScoreChart}
                    onOpenWorksheetGenerator={(st) => onOpenWorksheetGenerator(st)}
                    onOpenAiGenerator={onOpenAiGenerator}
                    onPreviewStudentPortal={onPreviewStudentPortal}
                    onUpdateStudent={updateStudent}
                    onNotifyParentPush={async ({
                      logId,
                      lessonDate,
                      topicSummary,
                      homeworkTitle,
                      homeworkDueDate,
                      nextStudents,
                    }) => {
                      if (!adminSession?.token) {
                        notify('Ders kaydı işlendi.');
                        return;
                      }
                      await triggerAutomaticNotificationFromAdmin(adminSession.token, {
                        eventType: 'lesson_completed_log',
                        studentCode: editingStudentCode,
                        studentName:
                          (students || []).find((s) => s.code === editingStudentCode)?.name || '',
                        logId,
                        lessonDate,
                        topicSummary,
                        homeworkTitle: homeworkTitle || '',
                        homeworkDueDate: homeworkDueDate || '',
                        clientHints: { students: nextStudents },
                      });
                      notify('Ders kaydı işlendi; veli ve öğrenciye bildirildi.');
                    }}
                    onApproveHomework={handleApproveHomework}
                    onRequestHomeworkRevision={handleRequestHomeworkRevision}
                    onAddHomework={async (st, title, due) => {
                      const hwId = `hw-${Date.now()}`;
                      const next = await updateStudent(
                        st.code,
                        (s) => ({
                          ...s,
                          homeworks: [{ id: hwId, title, due, status: 'Bekliyor' }, ...(s.homeworks || [])],
                        }),
                        { silent: true }
                      );
                      if (adminSession?.token) {
                        await triggerAutomaticNotificationFromAdmin(adminSession.token, {
                          eventType: 'homework_assigned',
                          studentCode: st.code,
                          studentName: st.name,
                          homeworkId: hwId,
                          homeworkTitle: title,
                          homeworkDue: due,
                          clientHints: { students: next },
                        }).catch(() => {});
                      }
                      notify('Ödev eklendi.');
                    }}
                    onDeleteHomework={(st, hw) => {
                      const prev = [...students];
                      const next = prev.map((s) =>
                        s.code === st.code
                          ? { ...s, homeworks: (s.homeworks || []).filter((h) => h.id !== hw.id) }
                          : s
                      );
                      scheduleUndo({
                        label: `"${hw.title}" ödevi silindi`,
                        applyImmediate: () => setStudents(next),
                        commitAfterUndo: () => persistStudentsSafe(next),
                        undo: () => persistStudentsSafe(prev),
                      });
                    }}
                    onAddPlannedLesson={async (st, entry) => {
                      await handlePlanLessonsBulk([st.code], [entry]);
                    }}
                    onDeletePlannedLesson={(st, ls) => {
                      const prev = [...students];
                      const next = prev.map((s) =>
                        s.code === st.code
                          ? {
                              ...s,
                              plannedLessons: (s.plannedLessons || []).filter((l) => l.id !== ls.id),
                            }
                          : s
                      );
                      scheduleUndo({
                        label: `${st.name} planlı dersi silindi`,
                        applyImmediate: () => setStudents(next),
                        commitAfterUndo: () => persistStudentsSafe(next),
                        undo: () => persistStudentsSafe(prev),
                      });
                    }}
                    onAddScore={async (st, label, value) => {
                      await updateStudent(
                        st.code,
                        (s) => ({
                          ...s,
                          scores: [
                            ...(s.scores || []),
                            { id: `sc-${Date.now()}`, label, value, date: new Date().toISOString().slice(0, 10) },
                          ],
                        }),
                        { message: 'Deneme sonucu eklendi.' }
                      );
                    }}
                    onDeleteScore={(st, index) => {
                      const prev = [...students];
                      const next = prev.map((s) =>
                        s.code === st.code
                          ? { ...s, scores: (s.scores || []).filter((_, i) => i !== index) }
                          : s
                      );
                      scheduleUndo({
                        label: 'Deneme sonucu silindi',
                        applyImmediate: () => setStudents(next),
                        commitAfterUndo: () => persistStudentsSafe(next),
                        undo: () => persistStudentsSafe(prev),
                      });
                    }}
                    onSaveProfilePatch={async (st, patch) => {
                      await updateStudent(st.code, (s) => ({ ...s, ...patch }), {
                        message: 'Öğrenci profili güncellendi.',
                      });
                    }}
                    buildWhatsAppUrl={buildWhatsAppUrl}
                    settings={settings}
                    onNotify={notify}
                  />
                )}

                {activeTab === 'takvim' && (
                  <TeacherCalendarView
                    schedule={schedule}
                    students={students}
                    requests={requests}
                    weeklyLessons={weeklyLessons}
                    onUpdateWeeklyLessons={handleUpdateWeeklyLessons}
                    onOpenFinishLesson={(st, opts = {}) => openUnifiedLessonModal(st, opts)}
                    onApproveRequest={handleApproveLessonRequest}
                    onToggleSlot={async (dayName, slotId) => {
                      const next = (schedule || []).map((d) =>
                        d.day === dayName
                          ? {
                              ...d,
                              slots: d.slots.map((s) =>
                                s.id === slotId
                                  ? { ...s, status: s.status === 'musait' ? 'dolu' : 'musait' }
                                  : s
                              ),
                            }
                          : d
                      );
                      await persistScheduleSafe(next);
                      notify('Saat durumu güncellendi.');
                    }}
                    onAddSlot={async (dayName, time) => {
                      const next = (schedule || []).map((d) =>
                        d.day === dayName
                          ? {
                              ...d,
                              slots: [...d.slots, { id: `${dayName}-${Date.now()}`, time, status: 'musait' }],
                            }
                          : d
                      );
                      await persistScheduleSafe(next);
                      notify('Yeni saat dilimi eklendi.');
                    }}
                    onDeleteSlot={(dayName, slotId) => {
                      const prev = [...schedule];
                      const next = prev.map((d) =>
                        d.day === dayName ? { ...d, slots: d.slots.filter((s) => s.id !== slotId) } : d
                      );
                      scheduleUndo({
                        label: `${dayName} saat dilimi silindi`,
                        applyImmediate: () => setSchedule(normalizeAndSortSchedule(next)),
                        commitAfterUndo: () => persistScheduleSafe(next),
                        undo: () => persistScheduleSafe(prev),
                      });
                    }}
                    onPlanLessonsBulk={handlePlanLessonsBulk}
                    onRescheduleLesson={(st, ls) => {
                      setRescheduleTarget({ student: st, lesson: ls });
                      setRescheduleDate(ls.date || '');
                      setRescheduleTime(ls.time || '');
                    }}
                    onDeletePlannedLesson={(st, ls) => {
                      const prev = [...students];
                      const next = prev.map((s) =>
                        s.code === st.code
                          ? {
                              ...s,
                              plannedLessons: (s.plannedLessons || []).filter((l) => l.id !== ls.id),
                            }
                          : s
                      );
                      scheduleUndo({
                        label: `${st.name} planlı dersi silindi`,
                        applyImmediate: () => setStudents(next),
                        commitAfterUndo: async () => {
                          await persistStudentsSafe(next);
                          if (adminSession?.token) {
                            await cancelScheduledReminderViaApi(adminSession.token, {
                              studentCode: st.code,
                              lessonId: ls.id,
                            });
                            if (ls.date && ls.time) {
                              await syncBookedSlotViaApi(adminSession.token, {
                                lessonDate: ls.date,
                                startTime: normalizeSlotStartHHMM(ls.time),
                                status: 'cancelled',
                                slotAction: 'delete',
                              });
                            }
                          }
                        },
                        undo: () => persistStudentsSafe(prev),
                      });
                    }}
                    onNotify={notify}
                  />
                )}

                {activeTab === 'daha' && (
                  <TeacherMoreView
                    subSection={moreSubSection}
                    setSubSection={setMoreSubSection}
                    adminSession={adminSession}
                    onAdminSessionEstablished={(sess) => {
                      setAdminSession(sess);
                      if (sess) setAdminServerError('');
                    }}
                    adminServerError={adminServerError}
                    students={students}
                    payments={payments}
                    needsMigration={needsMigration}
                    onSavePayments={handleSavePayments}
                    onScheduleUndo={scheduleUndo}
                    templates={templates}
                    onSaveTemplates={handleSaveTemplates}
                    onOpenTemplates={() => setMoreSubSection('sablonlar')}
                    onOpenWorksheetGenerator={onOpenWorksheetGenerator}
                    onOpenAiGenerator={onOpenAiGenerator}
                    resources={resources}
                    onAddResource={async (resObj, announce) => {
                      const created = {
                        id: `pdf-${Date.now()}`,
                        grade: resObj.grade,
                        category: resObj.category,
                        title: resObj.title.trim(),
                        url: resObj.url.trim(),
                        description: resObj.description?.trim() || '',
                      };
                      const next = [created, ...(resources || [])];
                      setResources(next);
                      await saveAdminStateViaApi(adminSession?.token, 'resources', next);
                      if (announce && adminSession?.token) {
                        await triggerAutomaticNotificationFromAdmin(adminSession.token, {
                          eventType: 'resource_added',
                          resourceId: created.id,
                          resourceTitle: created.title,
                          resourceGrade: created.grade,
                        }).catch(() => {});
                      }
                      notify('PDF kaynağı eklendi.');
                    }}
                    onDeleteResource={(id) => {
                      const prev = [...(resources || [])];
                      const next = prev.filter((r) => r.id !== id);
                      scheduleUndo({
                        label: 'PDF kaynağı silindi',
                        applyImmediate: () => setResources(next),
                        commitAfterUndo: () => saveAdminStateViaApi(adminSession?.token, 'resources', next),
                        undo: () => saveAdminStateViaApi(adminSession?.token, 'resources', prev).then(() => setResources(prev)),
                      });
                    }}
                    videos={videos}
                    onAddVideo={async (vid) => {
                      const created = {
                        id: `vid-${Date.now()}`,
                        title: vid.title.trim(),
                        duration: vid.duration.trim() || '00:55',
                        topic: vid.topic.trim() || 'Matematik',
                        instagramUrl: vid.instagramUrl.trim(),
                      };
                      const next = [created, ...(videos || [])];
                      setVideos(next);
                      await saveAdminStateViaApi(adminSession?.token, 'videos', next);
                      notify('Video eklendi.');
                    }}
                    onDeleteVideo={(id) => {
                      const prev = [...(videos || [])];
                      const next = prev.filter((v) => v.id !== id);
                      scheduleUndo({
                        label: 'Video silindi',
                        applyImmediate: () => setVideos(next),
                        commitAfterUndo: () => saveAdminStateViaApi(adminSession?.token, 'videos', next),
                        undo: () => saveAdminStateViaApi(adminSession?.token, 'videos', prev).then(() => setVideos(prev)),
                      });
                    }}
                    reviews={reviews}
                    onApproveReview={async (rev) => {
                      const next = (reviews || []).map((r) =>
                        r.id === rev.id ? { ...r, status: 'approved' } : r
                      );
                      setReviews(next);
                      await saveAdminStateViaApi(adminSession?.token, 'reviews', next);
                      notify('Yorum yayınlandı.');
                    }}
                    onDeleteReview={(rev) => {
                      const prev = [...(reviews || [])];
                      const next = prev.filter((r) => r.id !== rev.id);
                      scheduleUndo({
                        label: 'Yorum silindi',
                        applyImmediate: () => setReviews(next),
                        commitAfterUndo: () => saveAdminStateViaApi(adminSession?.token, 'reviews', next),
                        undo: () => saveAdminStateViaApi(adminSession?.token, 'reviews', prev).then(() => setReviews(prev)),
                      });
                    }}
                    settings={settings}
                    setSettings={setSettings}
                    onPersistSettings={async (nextSettings) => {
                      setSettings(nextSettings);
                      await saveAdminStateViaApi(adminSession?.token, 'settings', nextSettings);
                      notify('Ayarlar kaydedildi.');
                    }}
                    onNotify={notify}
                  />
                )}
                {activeTab === 'analiz' && (
                  <AcademicAnalysisCenter
                    students={students}
                    adminSession={adminSession}
                    onUpdateStudent={updateStudent}
                    onNotify={notify}
                    buildWhatsAppUrl={buildWhatsAppUrl}
                    settings={settings}
                  />
                )}
              </div>
            </main>

            {/* GERİ AL (UNDO) ÇUBUĞU */}
            {undoItem && (
              <div className="mx-4 mb-2 rounded-2xl bg-slate-900 text-white px-4 py-3 flex items-center justify-between gap-3 shadow-lg">
                <span className="text-xs font-bold truncate">{undoItem.label}</span>
                <button
                  type="button"
                  onClick={undoItem.onUndo}
                  className="min-h-[36px] px-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Geri Al</span>
                </button>
              </div>
            )}

            {/* MOBİL ALT MENÜ */}
            <nav className="lg:hidden shrink-0 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur pwa-safe-bottom">
              <div className="flex items-center justify-between overflow-x-auto px-2 py-1.5 gap-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {NAV_TABS.map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  const showBadge = t.id === 'bugun' && pendingBadgeCount > 0;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => goTab(t.id)}
                      className={`relative min-h-[48px] min-w-[66px] flex-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-bold transition shrink-0 px-1.5 ${
                        active
                          ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="truncate">{t.label}</span>
                      {showBadge && (
                        <span className="absolute top-1 right-2 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-slate-950 text-[10px] font-extrabold flex items-center justify-center">
                          {pendingBadgeCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>
        </div>
      )}

      {/* BİRLEŞİK DERS YÖNETİMİ MODALI */}
      <FinishLessonModal
        open={Boolean(finishLessonCtx?.student)}
        student={finishLessonCtx?.student || null}
        plannedLesson={finishLessonCtx?.plannedLesson || null}
        existingLog={finishLessonCtx?.existingLog || null}
        existingPrivateNote={
          finishLessonCtx?.existingLog?.id
            ? (privateNotes || []).find(
                (n) =>
                  n.lessonId === finishLessonCtx.existingLog.id &&
                  n.studentCode === finishLessonCtx.student?.code
              )?.text || ''
            : ''
        }
        onClose={() => setFinishLessonCtx(null)}
        templates={templates}
        onSaveAndNotify={handleFinishLessonSave}
        onDeleteLesson={handleDeleteLessonLog}
        onQuickPlanNextTopic={async (st, entry) => {
          await handlePlanLessonsBulk([st.code], [entry]);
        }}
        onNotify={notify}
        buildWhatsAppUrl={buildWhatsAppUrl}
        settings={settings}
      />

      {/* ŞABLONLAR MODALI */}
      <TeacherTemplatesModal
        open={templatesModalOpen}
        onClose={() => setTemplatesModalOpen(false)}
        templates={templates}
        onSaveTemplates={handleSaveTemplates}
        onNotify={notify}
      />

      {/* + ÖĞRENCİ MODALI */}
      {addStudentOpen && (
        <div className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md max-h-[92dvh] overflow-y-auto bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Yeni Öğrenci Ekle
              </h3>
              <button
                type="button"
                onClick={() => setAddStudentOpen(false)}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddStudentSubmit} className="space-y-3">
              <div className="flex gap-2">
                <input
                  required
                  value={newStudent.code}
                  onChange={(e) => setNewStudent((p) => ({ ...p, code: e.target.value }))}
                  placeholder="Öğrenci Kodu (Örn: KEREM-8A-492X)"
                  className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm uppercase font-bold text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    const baseName = (newStudent.name || 'OGR')
                      .trim()
                      .split(/\s+/)[0]
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, '')
                      .slice(0, 6) || 'OGR';
                    const gr = (newStudent.grade || '8').match(/\d+/)?.[0] || '8';
                    const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
                    setNewStudent((p) => ({ ...p, code: `${baseName}-${gr}A-${suffix}` }));
                  }}
                  className="shrink-0 min-h-[44px] rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 text-xs font-extrabold text-indigo-700"
                >
                  Güvenli Kod
                </button>
              </div>
              <input
                required
                value={newStudent.name}
                onChange={(e) => setNewStudent((p) => ({ ...p, name: e.target.value }))}
                placeholder="Öğrenci Ad Soyad"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={newStudent.grade}
                  onChange={(e) => setNewStudent((p) => ({ ...p, grade: e.target.value }))}
                  placeholder="Sınıf (Örn: 8. Sınıf)"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-white"
                />
                <input
                  type="tel"
                  value={newStudent.studentPhone}
                  onChange={(e) => setNewStudent((p) => ({ ...p, studentPhone: e.target.value }))}
                  placeholder="Öğrenci Tel (05XX...)"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <input
                value={newStudent.target}
                onChange={(e) => setNewStudent((p) => ({ ...p, target: e.target.value }))}
                placeholder="Hedef (Örn: LGS Fen Lisesi)"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-white"
              />

              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-3 space-y-2.5">
                <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  Veli Bilgileri (WhatsApp Bilgilendirme İçin)
                </div>
                <div className="grid grid-cols-[1fr_auto] gap-2">
                  <input
                    value={newStudent.parentName}
                    onChange={(e) => setNewStudent((p) => ({ ...p, parentName: e.target.value }))}
                    placeholder="Veli Adı Soyadı (Örn: Ayşe Yılmaz)"
                    className="min-w-0 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white"
                  />
                  <div className="grid grid-cols-2 gap-1">
                    {['Hanım', 'Bey'].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setNewStudent((p) => ({ ...p, parentTitle: t }))}
                        className={`min-h-[44px] px-2.5 rounded-xl border text-xs font-bold transition ${
                          newStudent.parentTitle === t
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
                  value={newStudent.parentPhone}
                  onChange={(e) => setNewStudent((p) => ({ ...p, parentPhone: e.target.value }))}
                  placeholder="Veli Telefonu (Örn: 05XX XXX XX XX)"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={addingStudent}
                className="w-full min-h-[48px] rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-extrabold"
              >
                {addingStudent ? 'Kaydediliyor...' : 'Öğrenciyi Kaydet'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* HIZLANDIRICI TOPLU İŞLEM MODALI (Ödev / Ders / Duyuru) */}
      {quickBulkMode && (
        <div className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[88dvh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {quickBulkMode === 'homework'
                  ? 'Toplu Ödev Ver'
                  : quickBulkMode === 'lesson'
                    ? 'Ders / Grup Dersi Planla'
                    : 'Toplu Duyuru Gönder'}
              </h3>
              <button
                type="button"
                onClick={() => setQuickBulkMode(null)}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleBulkSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
              <div>
                <div className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  {quickBulkMode === 'announcement'
                    ? 'Hedef Öğrenciler (boş bırakırsanız tüm veli & öğrencilere gider)'
                    : 'Öğrenciler (birden fazla seçebilirsiniz)'}
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                  {(students || [])
                    .filter((s) => !s.archived)
                    .map((s) => {
                      const sel = bulkStudentCodes.includes(s.code);
                      return (
                        <button
                          key={s.code}
                          type="button"
                          onClick={() =>
                            setBulkStudentCodes((p) =>
                              sel ? p.filter((c) => c !== s.code) : [...p, s.code]
                            )
                          }
                          className={`min-h-[38px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1 ${
                            sel
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {sel && <Check className="w-3.5 h-3.5" />}
                          <span>{s.name}</span>
                        </button>
                      );
                    })}
                </div>
              </div>

              <input
                value={bulkTitle}
                onChange={(e) => setBulkTitle(e.target.value)}
                placeholder={
                  quickBulkMode === 'homework'
                    ? 'Ödev başlığı...'
                    : quickBulkMode === 'lesson'
                      ? 'Ders başlığı...'
                      : 'Duyuru başlığı...'
                }
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-white"
              />

              {quickBulkMode === 'homework' && (
                <input
                  value={bulkDueOrDate}
                  onChange={(e) => setBulkDueOrDate(e.target.value)}
                  placeholder="Son teslim tarihi (Örn: Cuma)"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-white"
                />
              )}

              {quickBulkMode === 'lesson' && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={bulkDueOrDate}
                    onChange={(e) => setBulkDueOrDate(e.target.value)}
                    className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="time"
                    value={bulkTime}
                    onChange={(e) => setBulkTime(e.target.value)}
                    className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              )}

              {quickBulkMode === 'announcement' && (
                <textarea
                  rows={3}
                  value={bulkBody}
                  onChange={(e) => setBulkBody(e.target.value)}
                  placeholder="Duyuru mesajınız..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-sm text-slate-900 dark:text-white"
                />
              )}

              <button
                type="submit"
                disabled={bulkBusy}
                className="w-full min-h-[48px] rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-extrabold"
              >
                {bulkBusy ? 'İşleniyor...' : 'Kaydet ve Gönder'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* KOLAY ERTELEME MODALI */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-sm bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Dersi Ertele ({rescheduleTarget.student.name})
              </h3>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="time"
                value={rescheduleTime}
                onChange={(e) => setRescheduleTime(e.target.value)}
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <button
              type="button"
              onClick={async () => {
                if (!rescheduleDate || !rescheduleTime) {
                  notify('Yeni tarih ve saat seçin.', 'error');
                  return;
                }
                const { student, lesson } = rescheduleTarget;
                const oldDate = lesson.date;
                const oldTime = lesson.time;
                const conflict = findLessonConflict({
                  students,
                  date: rescheduleDate,
                  time: rescheduleTime,
                  excludeLessonId: lesson.id,
                });
                if (conflict && typeof window !== 'undefined') {
                  const ok = window.confirm(
                    `Çakışma Uyarısı: ${rescheduleDate} ${rescheduleTime} saatinde ${conflict.student.name} ile ders görünüyor. Yine de taşımak istiyor musunuz?`
                  );
                  if (!ok) return;
                }
                const nextStudents = await updateStudent(
                  student.code,
                  (s) => ({
                    ...s,
                    plannedLessons: (s.plannedLessons || []).map((l) =>
                      l.id === lesson.id ? { ...l, date: rescheduleDate, time: rescheduleTime, status: 'planned' } : l
                    ),
                  }),
                  { silent: true }
                );
                if (adminSession?.token) {
                  await cancelScheduledReminderViaApi(adminSession.token, {
                    studentCode: student.code,
                    lessonId: lesson.id,
                  });
                  if (oldDate && oldTime) {
                    await syncBookedSlotViaApi(adminSession.token, {
                      lessonDate: oldDate,
                      startTime: normalizeSlotStartHHMM(oldTime),
                      status: 'rescheduled',
                      slotAction: 'delete',
                    });
                  }
                  await syncBookedSlotViaApi(adminSession.token, {
                    lessonDate: rescheduleDate,
                    startTime: normalizeSlotStartHHMM(rescheduleTime),
                    status: 'booked',
                    studentName: student.name,
                  });
                  await triggerAutomaticNotificationFromAdmin(adminSession.token, {
                    eventType: 'lesson_scheduled',
                    studentCode: student.code,
                    studentName: student.name,
                    lessonId: `${lesson.id}-moved-${Date.now()}`,
                    lessonDate: rescheduleDate,
                    lessonTime: rescheduleTime,
                    lessonTitle: `${lesson.title} (Yeni Tarih)`,
                    clientHints: { students: nextStudents },
                  }).catch(() => {});
                }
                setRescheduleTarget(null);
                notify('Ders yeni saate ertelendi; eski hatırlatma iptal edilip yenisi planlandı.');
              }}
              className="w-full min-h-[48px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-extrabold"
            >
              Yeni Saate Kaydet
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

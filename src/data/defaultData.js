import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  CloudOff,
  Compass,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Instagram,
  Lock,
  LogOut,
  MessageCircle,
  Play,
  Plus,
  Quote,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Tablet,
  Trash2,
  TrendingUp,
  UserCheck,
  X,
} from 'lucide-react';
import {
  DEFAULT_QUOTES,
  DEFAULT_RESOURCES,
  DEFAULT_REVIEWS,
  DEFAULT_SCHEDULE,
  DEFAULT_SETTINGS,
  DEFAULT_STUDENTS,
  DEFAULT_VIDEOS,
  FAQ_ITEMS,
  PRINCIPLES,
  PROCESS_STEPS,
} from './data/defaultData';
import {
  addMotivationQuote,
  createLessonRequest,
  deleteLessonRequest,
  deleteMotivationQuote,
  isSupabaseConfigured,
  loadAllSiteState,
  saveStateKey,
  supabase,
  updateLessonRequestStatus,
} from './lib/supabase';

const WIZARD_OPTIONS = {
  grade: [
    '3. Sınıf',
    '4. Sınıf',
    '5. Sınıf',
    '6. Sınıf',
    '7. Sınıf',
    '8. Sınıf (LGS)',
    '9. Sınıf',
    '10. Sınıf',
    '11. Sınıf',
    '12. Sınıf (YKS)',
  ],
  goal: [
    'Okul Yazılılarında Yüksek Not',
    'LGS / YKS Yeni Nesil Hazırlık',
    'Temel Eksikleri Kapatma',
    'Soru Hızı & Derece Hedefi',
  ],
  level: [
    'Temelden Destek Gerekiyor',
    'Orta Seviye (İstikrar Lazım)',
    'İyi Seviye (İleri Hedef)',
  ],
  mode: ['Adana Yüz Yüze Birebir', 'Türkiye Geneli Online (Tablet Ekranlı)'],
};

const RESOURCE_GRADES = [
  '3. Sınıf',
  '4. Sınıf',
  '5. Sınıf',
  '6. Sınıf',
  '7. Sınıf',
  '8. Sınıf',
  '9. Sınıf',
  '10. Sınıf',
  '11. Sınıf',
  '12. Sınıf',
];

const RESOURCE_CATEGORIES = [
  'Yazılıya Hazırlık',
  'Konu Anlatım Föyü',
  'Soru Bankası / Test',
  'LGS / YKS Deneme',
];

const CLASS_HIGHLIGHTS = [
  {
    grade: '4. Sınıf',
    url: 'https://www.instagram.com/s/aGlnaGxpZ2h0OjE4MDYyMzAyODk1MTExMjM3?story_media_id=3631557163350498484&cnvx=ZnRvOTE4ZTBxaWQz',
  },
  {
    grade: '5. Sınıf',
    url: 'https://www.instagram.com/s/aGlnaGxpZ2h0OjE4MDY2MjEzNDMxMDU0ODQ1?story_media_id=3703224490873377752&dmpr=aW8yeXU3cGZhYjIx',
  },
  {
    grade: '6. Sınıf',
    url: 'https://www.instagram.com/s/aGlnaGxpZ2h0OjE4MDgxNDgzNTQ3Nzc1ODgy?story_media_id=3635055809434031887&jplx=MWhzMmxvM21sYzJtdw==',
  },
  {
    grade: '7. Sınıf',
    url: 'https://www.instagram.com/s/aGlnaGxpZ2h0OjE4MDczMjI5NTEyOTE2NDU4?story_media_id=3632234574710929274&knvt=NmJsaTM5eHdiMTRh',
  },
  {
    grade: '8. Sınıf',
    url: 'https://www.instagram.com/s/aGlnaGxpZ2h0OjE4MDUzMDMxMDg2MDYzOTcw?story_media_id=3631034987216227692&gwpx=dDYyN3ZwYjh5aXZl',
  },
  {
    grade: '9. Sınıf',
    url: 'https://www.instagram.com/s/aGlnaGxpZ2h0OjE4MDY2OTk3Nzk5MDQ4ODg1?story_media_id=3645368935236912048&lqvp=NTI0cGVwZWJlcDZh',
  },
  {
    grade: '10. Sınıf',
    url: 'https://www.instagram.com/s/aGlnaGxpZ2h0OjE4NTA1MzU4ODEyMDU2MDkx?story_media_id=3632466537455630965&jplx=MTdvMHQxcGJ3Mzcycw==',
  },
  {
    grade: '12. Sınıf',
    url: 'https://www.instagram.com/s/aGlnaGxpZ2h0OjE4MDk2NjQ1OTc5NTYxODkx?story_media_id=3636700205267251515&avpt=MWU3M2NocWxmcWM4cg==',
  },
];

function buildWhatsAppUrl(number, message) {
  const clean = String(number || '').replace(/\D/g, '');
  if (!clean) return '#takvim';
  const formatted = clean.startsWith('90') ? clean : clean.startsWith('0') ? '9' + clean : '90' + clean;
  return `https://wa.me/${formatted}?text=${encodeURIComponent(message)}`;
}

function getRecommendation(answers) {
  const grade = answers.grade || '';
  const goal = answers.goal || '';
  const level = answers.level || '';

  const isPrimary = grade.includes('3. Sınıf') || grade.includes('4. Sınıf');
  const isLgs = grade.includes('8. Sınıf') || goal.includes('LGS');
  const isYks = grade.includes('12. Sınıf') || goal.includes('YKS');
  const isHighSchool =
    grade.includes('9. Sınıf') ||
    grade.includes('10. Sınıf') ||
    grade.includes('11. Sınıf') ||
    grade.includes('12. Sınıf');

  const isFoundation = level.includes('Temelden');
  const isAdvanced = level.includes('İyi Seviye');

  let frequency = 'Haftada 4 Saat (2 Saat Konu + 2 Saat Soru)';
  let splitSummary = '2 saat konu anlatımı + 2 saat soru çözümü';
  let levelNote =
    'Konu anlatımı ve soru çözümünü dengeli ilerleterek istikrarlı bir çalışma düzeni ve kalıcı öğrenme sağlanır.';

  if (isFoundation) {
    frequency = 'Haftada 4 Saat (3 Saat Konu + 1 Saat Soru)';
    splitSummary = '3 saat konu anlatımı + 1 saat soru çözümü';
    levelNote =
      'Öncelikle eksik temel kazanımlar adım adım oturtulur, ardından rehberli soru çözümü ve düzenli ödevlerle özgüven kazandırılır.';
  } else if (isAdvanced) {
    frequency = 'Haftada 4 Saat (1 Saat Konu + 3 Saat Soru)';
    splitSummary = '1 saat konu anlatımı + 3 saat soru çözümü';
    levelNote =
      'Kısa ve nokta atışı konu özeti sonrası ağırlıklı olarak seçici, yeni nesil ve farklı yayınlardan karma soru çözümleriyle hız ve net artırılır.';
  }

  const gradeFocus = isLgs
    ? 'LGS yeni nesil soru çözüm stratejileri, zaman yönetimi ve düzenli deneme analizi'
    : isYks
      ? 'TYT–AYT Matematik & Geometri konu bütünlüğü, hız kazanımı ve sınav provası'
      : isPrimary
        ? 'Matematiği sevdirerek temel işlem becerisi, mantık yürütme ve sağlam okul temeli oluşturma'
        : isHighSchool
          ? 'Lise Matematik & Geometri müfredatına paralel ilerleme, yazılı hazırlığı ve sınav temeli'
          : 'Okul müfredatına paralel ilerleme, yazılı provası ve yeni nesil soru alışkanlığı kazanma';

  const focus = `${gradeFocus}. Seviye dağılımı (${splitSummary}): ${levelNote}`;

  const roadmap = [
    `1. Hafta: Tanışma, seviye tespiti ve ${grade} düzeyine özel haftalık 4 saatlik planın çıkarılması`,
    isFoundation
      ? '2. Hafta: 3 saat detaylı temel konu anlatımı + 1 saat kazanım soruları ve pekiştirme ödevleri'
      : isAdvanced
        ? '2. Hafta: 1 saat kritik konu özeti + 3 saat farklı yayınevlerinden seçici ve yeni nesil soru çözümü'
        : '2. Hafta: 2 saat konu anlatımı + 2 saat tablet ve mobil kütüphane üzerinden karma soru pratiği',
    '3. Hafta: Yayınevlerinden detaylı soru çözümü, ek kaynak kitap üzerinden ödev takibi ve eksik kapatma',
    '4. Hafta: Mini tarama testi, yanlış analizi ve Veli Takip Ekranı üzerinden güncel gelişim raporu',
  ];

  return { frequency, splitSummary, focus, roadmap };
}

function ScoreChart({ scores, maxScore = 100, unit = 'Puan' }) {
  if (!scores || scores.length === 0) {
    return <p className="text-sm text-slate-500">Henüz sınav/deneme verisi girilmedi.</p>;
  }

  const width = 520;
  const height = 190;
  const padX = 40;
  const padY = 26;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = scores.map((item, idx) => {
    const x = scores.length === 1 ? width / 2 : padX + (idx / (scores.length - 1)) * innerW;
    const ratio = Math.min(1, Math.max(0, Number(item.value) / maxScore));
    const y = height - padY - ratio * innerH;
    return { ...item, x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${height - padY} Z`;

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[340px] h-48">
        <defs>
          <linearGradient id="scoreArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((g) => {
          const y = height - padY - g * innerH;
          return (
            <line
              key={g}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="#e2e8f0"
              strokeDasharray="4 4"
            />
          );
        })}
        <path d={areaPath} fill="url(#scoreArea)" />
        <path d={linePath} fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="5.5" fill="#ffffff" stroke="#2563eb" strokeWidth="3" />
            <text
              x={p.x}
              y={p.y - 12}
              textAnchor="middle"
              className="fill-slate-800 text-[11px] font-bold"
            >
              {p.value} {unit === 'Net' ? 'Net' : ''}
            </text>
            <text
              x={p.x}
              y={height - 6}
              textAnchor="middle"
              className="fill-slate-500 text-[10px] font-medium"
            >
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function App() {
  const detectInitialView = () => {
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    if (path === '/link' || hash === '#link') return 'bio';
    if (path === '/veli' || hash === '#veli') return 'portal';
    return 'home';
  };

  const [view, setView] = useState(detectInitialView);
  const [loading, setLoading] = useState(true);
  const [cloudConnected, setCloudConnected] = useState(false);
  const [toast, setToast] = useState(null);

  // Live synced state
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [schedule, setSchedule] = useState(DEFAULT_SCHEDULE);
  const [students, setStudents] = useState(DEFAULT_STUDENTS);
  const [videos, setVideos] = useState(DEFAULT_VIDEOS);
  const [reviews, setReviews] = useState(DEFAULT_REVIEWS);
  const [quotes, setQuotes] = useState(DEFAULT_QUOTES);
  const [resources, setResources] = useState(DEFAULT_RESOURCES);
  const [requests, setRequests] = useState([]);

  // Resource filter
  const [resourceFilter, setResourceFilter] = useState('Tümü');

  // Interactive UI states
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [showAddQuote, setShowAddQuote] = useState(false);
  const [newQuoteText, setNewQuoteText] = useState('');
  const [newQuoteAuthor, setNewQuoteAuthor] = useState('');

  // Booking Modal
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    parentName: '',
    phone: '',
    grade: '8. Sınıf (LGS)',
    lessonType: 'Adana Yüz Yüze',
    note: '',
  });
  const [bookingSuccess, setBookingSuccess] = useState(null);

  // Wizard
  const [wizardStep, setWizardStep] = useState(0);
  const [wizardAnswers, setWizardAnswers] = useState({
    grade: '',
    goal: '',
    level: '',
    mode: '',
  });

  // FAQ
  const [openFaq, setOpenFaq] = useState(0);

  // Parent Portal
  const [studentCodeInput, setStudentCodeInput] = useState('');
  const [activeStudentCode, setActiveStudentCode] = useState('');
  const [portalError, setPortalError] = useState('');

  // Teacher Admin Panel
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [adminTab, setAdminTab] = useState('talepler');

  // Admin creation forms
  const [newSlotDay, setNewSlotDay] = useState('Pazartesi');
  const [newSlotTime, setNewSlotTime] = useState('');
  const [newVideo, setNewVideo] = useState({ title: '', subtitle: '', url: '' });
  const [newReview, setNewReview] = useState({ author: '', role: '', text: '' });
  const [newResource, setNewResource] = useState({
    grade: '8. Sınıf',
    category: 'Yazılıya Hazırlık',
    title: '',
    desc: '',
    url: '',
  });
  const [editingStudentCode, setEditingStudentCode] = useState('');
  const [newStudentForm, setNewStudentForm] = useState({ code: '', name: '', grade: '', target: '' });
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicDate, setNewTopicDate] = useState('');
  const [newHwTitle, setNewHwTitle] = useState('');
  const [newScoreLabel, setNewScoreLabel] = useState('');
  const [newScoreValue, setNewScoreValue] = useState('');

  const notify = (text, tone = 'success') => {
    setToast({ text, tone });
    setTimeout(() => setToast(null), 3200);
  };

  const fetchLatest = async () => {
    const res = await loadAllSiteState({
      settings: DEFAULT_SETTINGS,
      schedule: DEFAULT_SCHEDULE,
      students: DEFAULT_STUDENTS,
      videos: DEFAULT_VIDEOS,
      reviews: DEFAULT_REVIEWS,
      quotes: DEFAULT_QUOTES,
    });
    setSettings({ ...DEFAULT_SETTINGS, ...(res.settings || {}) });
    setSchedule(res.schedule);
    setStudents(Array.isArray(res.students) ? res.students : []);
    setVideos(Array.isArray(res.videos) ? res.videos : []);
    setReviews(res.reviews);
    setQuotes(res.quotes);
    setRequests(res.requests);
    setCloudConnected(res.cloudConnected);

    try {
      if (supabase) {
        const { data } = await supabase
          .from('site_state')
          .select('value')
          .eq('key', 'resources')
          .maybeSingle();
        if (data?.value && Array.isArray(data.value)) {
          setResources(data.value);
        }
      } else {
        const saved = localStorage.getItem('halilhocamat_resources');
        if (saved) setResources(JSON.parse(saved));
      }
    } catch {
      // Fallback silently
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchLatest();

    const onHashOrPop = () => setView(detectInitialView());
    window.addEventListener('hashchange', onHashOrPop);
    window.addEventListener('popstate', onHashOrPop);

    if (window.location.pathname.toLowerCase() === '/yonetim' || window.location.hash.toLowerCase() === '#yonetim') {
      setShowAdminModal(true);
    }

    let channel = null;
    if (supabase) {
      channel = supabase
        .channel('halilhocamat-live-sync')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'site_state' }, () => fetchLatest())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'lesson_requests' }, () => fetchLatest())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'motivation_quotes' }, () => fetchLatest())
        .subscribe();
    }

    return () => {
      window.removeEventListener('hashchange', onHashOrPop);
      window.removeEventListener('popstate', onHashOrPop);
      if (channel && supabase) supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (students.length > 0 && !students.some((s) => s.code === editingStudentCode)) {
      setEditingStudentCode(students[0].code);
    }
  }, [students, editingStudentCode]);

  const navigateView = (nextView) => {
    setView(nextView);
    if (nextView === 'bio') {
      window.history.pushState({}, '', '/link');
    } else if (nextView === 'portal') {
      window.history.pushState({}, '', '/veli');
    } else {
      window.history.pushState({}, '', '/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const availableSlotCount = useMemo(
    () => schedule.reduce((acc, d) => acc + d.slots.filter((s) => s.status === 'musait').length, 0),
    [schedule]
  );

  const pendingRequestCount = useMemo(
    () => requests.filter((r) => r.status === 'bekliyor').length,
    [requests]
  );

  const activeStudent = useMemo(
    () => students.find((s) => s.code.toUpperCase() === activeStudentCode.toUpperCase()) || null,
    [students, activeStudentCode]
  );

  const editingStudent = useMemo(
    () => students.find((s) => s.code === editingStudentCode) || students[0] || null,
    [students, editingStudentCode]
  );

  const resourceFilterTabs = useMemo(() => {
    const present = Array.from(new Set(resources.map((r) => r.grade)));
    present.sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
    return ['Tümü', ...present];
  }, [resources]);

  const filteredResources = useMemo(
    () => (resourceFilter === 'Tümü' ? resources : resources.filter((r) => r.grade === resourceFilter)),
    [resources, resourceFilter]
  );

  // Actions
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSlot) return;

    const payload = {
      ...bookingForm,
      day: selectedSlot.day,
      timeSlot: selectedSlot.time,
    };

    const res = await createLessonRequest(payload);
    if (res.item) {
      setRequests((prev) => [res.item, ...prev]);
    }
    setBookingSuccess(payload);
    notify('Talebiniz kaydedildi! WhatsApp üzerinden hemen bilgi alabilirsiniz.');
  };

  const handleAddQuote = async (e) => {
    e.preventDefault();
    if (!newQuoteText.trim()) return;
    const res = await addMotivationQuote(newQuoteText.trim(), newQuoteAuthor.trim() || 'Öğrenci / Veli', quotes);
    if (res.item) {
      setQuotes((prev) => [res.item, ...prev]);
      setQuoteIdx(0);
    }
    setNewQuoteText('');
    setNewQuoteAuthor('');
    setShowAddQuote(false);
    notify('Motivasyon sözü eklendi!');
  };

  const handlePortalLookup = (codeToCheck) => {
    const clean = (codeToCheck ?? studentCodeInput).trim().toUpperCase();
    const found = students.find((s) => s.code.toUpperCase() === clean);
    if (!found) {
      setPortalError('Bu koda ait öğrenci kaydı bulunamadı. Lütfen öğretmeninizin verdiği kodu kontrol edin.');
      return;
    }
    setPortalError('');
    setStudentCodeInput(found.code);
    setActiveStudentCode(found.code);
  };

  // Admin actions
  const persistSchedule = async (nextSchedule) => {
    setSchedule(nextSchedule);
    await saveStateKey('schedule', nextSchedule);
  };

  const persistStudents = async (nextStudents) => {
    setStudents(nextStudents);
    await saveStateKey('students', nextStudents);
  };

  const persistVideos = async (nextVideos) => {
    setVideos(nextVideos);
    await saveStateKey('videos', nextVideos);
  };

  const persistReviews = async (nextReviews) => {
    setReviews(nextReviews);
    await saveStateKey('reviews', nextReviews);
  };

  const persistResources = async (nextResources) => {
    setResources(nextResources);
    try {
      localStorage.setItem('halilhocamat_resources', JSON.stringify(nextResources));
    } catch {
      // ignore storage errors
    }
    await saveStateKey('resources', nextResources);
  };

  const persistSettings = async (nextSettings) => {
    setSettings(nextSettings);
    await saveStateKey('settings', nextSettings);
    notify('Site ayarları kaydedildi.');
  };

  const toggleSlotStatus = async (dayName, slotId) => {
    const next = schedule.map((d) =>
      d.day === dayName
        ? {
            ...d,
            slots: d.slots.map((s) =>
              s.id === slotId ? { ...s, status: s.status === 'musait' ? 'dolu' : 'musait' } : s
            ),
          }
        : d
    );
    await persistSchedule(next);
    notify('Takvim güncellendi.');
  };

  const approveAndFillSlot = async (req) => {
    await updateLessonRequestStatus(req.id, 'onaylandi', requests);
    setRequests((prev) => prev.map((r) => (r.id === req.id ? { ...r, status: 'onaylandi' } : r)));

    const nextSchedule = schedule.map((d) =>
      d.day === req.day
        ? {
            ...d,
            slots: d.slots.map((s) => (s.time === req.timeSlot ? { ...s, status: 'dolu' } : s)),
          }
        : d
    );
    await persistSchedule(nextSchedule);
    notify(`${req.day} ${req.timeSlot} onaylandı ve takvimde DOLU olarak işaretlendi!`);
  };

  const handleRemoveRequest = async (id) => {
    await deleteLessonRequest(id, requests);
    setRequests((prev) => prev.filter((r) => r.id !== id));
    notify('Talep silindi.');
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    if (!newSlotTime.trim()) return;
    const next = schedule.map((d) =>
      d.day === newSlotDay
        ? {
            ...d,
            slots: [...d.slots, { id: `${newSlotDay}-${Date.now()}`, time: newSlotTime.trim(), status: 'musait' }],
          }
        : d
    );
    await persistSchedule(next);
    setNewSlotTime('');
    notify('Yeni müsait saat eklendi.');
  };

  const handleDeleteSlot = async (dayName, slotId) => {
    const next = schedule.map((d) =>
      d.day === dayName ? { ...d, slots: d.slots.filter((s) => s.id !== slotId) } : d
    );
    await persistSchedule(next);
    notify('Saat dilimi silindi.');
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (pinInput.trim() === String(settings.adminPin || '0101')) {
      setAdminAuthenticated(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Hatalı PIN kodu. Varsayılan şifre: 0101');
    }
  };

  const updateCurrentStudent = async (updater) => {
    if (!editingStudent) return;
    const next = students.map((s) => (s.code === editingStudent.code ? updater(s) : s));
    await persistStudents(next);
    notify('Öğrenci takip kaydı güncellendi.');
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    const code = newStudentForm.code.trim().toUpperCase();
    if (!code || !newStudentForm.name.trim()) return;
    if (students.some((s) => s.code.toUpperCase() === code)) {
      notify('Bu öğrenci kodu zaten kayıtlı.', 'error');
      return;
    }
    const created = {
      code,
      name: newStudentForm.name.trim(),
      grade: newStudentForm.grade.trim() || '8. Sınıf',
      target: newStudentForm.target.trim() || 'Matematik Başarısını Artırmak',
      homeworkRate: 100,
      weeklyNote: 'Yeni kayıt oluşturuldu. İlk ders değerlendirmesi yakında eklenecek.',
      topics: [],
      homeworks: [],
      scores: [],
      maxScore: 100,
      scoreUnit: 'Puan',
    };
    const next = [created, ...students];
    await persistStudents(next);
    setEditingStudentCode(code);
    setNewStudentForm({ code: '', name: '', grade: '', target: '' });
    notify(`${code} kodlu öğrenci eklendi.`);
  };

  const handleAddResource = async (e) => {
    e.preventDefault();
    if (!newResource.title.trim() || !newResource.url.trim()) return;
    const created = {
      id: `pdf-${Date.now()}`,
      grade: newResource.grade,
      category: newResource.category,
      title: newResource.title.trim(),
      desc: newResource.desc.trim() || 'Ücretsiz indirilebilir matematik çalışma kaynağı.',
      url: newResource.url.trim(),
    };
    await persistResources([created, ...resources]);
    setNewResource({
      grade: newResource.grade,
      category: newResource.category,
      title: '',
      desc: '',
      url: '',
    });
    notify('Yeni PDF kaynağı eklendi!');
  };

  const currentQuote = quotes[quoteIdx % Math.max(1, quotes.length)] || DEFAULT_QUOTES[0];
  const displayTeacherName = settings.teacherName || 'Öğretmen';
  const displaySubtitle = settings.brandSubtitle || 'Matematik & Geometri Özel Ders';
  const displayHandle = settings.instagramHandle || '';
  const displayInstagramUrl =
    settings.instagramUrl || (displayHandle ? `https://instagram.com/${displayHandle}` : 'https://instagram.com');
  const displayCity = settings.city || 'Yüz Yüze & Online';

  // =========================================================================
  // VIEW 1: INSTAGRAM BIO (/link)
  // =========================================================================
  if (view === 'bio') {
    const bioWaUrl = buildWhatsAppUrl(
      settings.whatsappNumber,
      `Merhaba ${displayTeacherName} Hocam, özel ders hakkında bilgi almak istiyorum.`
    );

    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-blue-950 text-white px-4 py-10 flex flex-col items-center">
        <div className="w-full max-w-md space-y-5">
          {/* Profile Card */}
          <div className="text-center space-y-3">
            <div className="mx-auto w-24 h-24 rounded-full bg-gradient-to-tr from-blue-500 to-emerald-400 p-1 shadow-xl">
              {settings.profilePhotoUrl ? (
                <img
                  src={settings.profilePhotoUrl}
                  alt={displayTeacherName}
                  className="w-full h-full rounded-full object-cover bg-slate-900"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-2xl font-extrabold tracking-tight">
                  MAT
                </div>
              )}
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300 mb-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {availableSlotCount} Müsait Ders Saati Açık
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight">{displayTeacherName}</h1>
              <p className="text-sm text-blue-200">{displaySubtitle}</p>
              <p className="text-xs text-slate-400 mt-1">
                {displayHandle ? `@${displayHandle} • ` : ''}
                {displayCity}
              </p>
            </div>
          </div>

          {/* Primary Bio Action Buttons */}
          <div className="space-y-3 pt-2">
            {settings.whatsappNumber && (
              <a
                href={bioWaUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between w-full rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-4 shadow-lg shadow-emerald-900/30 transition"
              >
                <span className="flex items-center gap-3">
                  <MessageCircle className="w-5 h-5" />
                  <span>WhatsApp ile Özel Ders Bilgisi Al</span>
                </span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}

            <button
              onClick={() => {
                navigateView('home');
                setTimeout(() => document.getElementById('kaynaklar')?.scrollIntoView({ behavior: 'smooth' }), 150);
              }}
              className="flex items-center justify-between w-full rounded-2xl bg-blue-600/30 hover:bg-blue-600/40 border border-blue-400/30 px-5 py-4 font-semibold transition text-left"
            >
              <span className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-blue-300" />
                <span>Ücretsiz PDF & Yazılıya Hazırlık ({resources.length} Kaynak)</span>
              </span>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </button>

            <button
              onClick={() => {
                navigateView('home');
                setTimeout(() => document.getElementById('takvim')?.scrollIntoView({ behavior: 'smooth' }), 150);
              }}
              className="flex items-center justify-between w-full rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 px-5 py-4 font-semibold transition text-left"
            >
              <span className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-blue-300" />
                <span>Haftalık Müsait Saatleri Gör ({availableSlotCount} Boş Saat)</span>
              </span>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </button>

            <button
              onClick={() => {
                navigateView('home');
                setTimeout(() => document.getElementById('sihirbaz')?.scrollIntoView({ behavior: 'smooth' }), 150);
              }}
              className="flex items-center justify-between w-full rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 px-5 py-4 font-semibold transition text-left"
            >
              <span className="flex items-center gap-3">
                <Compass className="w-5 h-5 text-amber-300" />
                <span>Hangi Program Uygun? (1 Dk Analiz)</span>
              </span>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </button>

            <button
              onClick={() => navigateView('portal')}
              className="flex items-center justify-between w-full rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 px-5 py-4 font-semibold transition text-left"
            >
              <span className="flex items-center gap-3">
                <UserCheck className="w-5 h-5 text-emerald-300" />
                <span>Veli Girişi – Öğrenci Takip Ekranı</span>
              </span>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </button>

            {/* Reels Kesitleri */}
            {videos.length > 0 && (
              <div className="pt-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 px-1">
                  Derslerden Bazı Kesitler
                </p>
                <div className="space-y-2.5">
                  {videos.map((v) => (
                    <a
                      key={v.id}
                      href={v.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between w-full rounded-2xl bg-gradient-to-r from-fuchsia-600/25 via-rose-500/20 to-amber-500/20 hover:from-fuchsia-600/35 hover:to-amber-500/30 border border-white/15 px-5 py-3.5 transition"
                    >
                      <span className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                          <Play className="w-4 h-4 fill-white text-white" />
                        </span>
                        <span>
                          <span className="block text-sm font-bold">{v.title}</span>
                          <span className="block text-xs text-slate-300">{v.subtitle}</span>
                        </span>
                      </span>
                      <ExternalLink className="w-4 h-4 text-slate-300 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Sınıf Bazlı Öne Çıkanlar */}
            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 px-1">
                Sınıf Bazlı Öne Çıkanlar
              </p>
              <div className="grid grid-cols-2 gap-2">
                {CLASS_HIGHLIGHTS.map((item) => (
                  <a
                    key={item.grade}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-3.5 py-2.5 text-xs font-bold transition"
                  >
                    <span className="flex items-center gap-2">
                      <Instagram className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                      <span>{item.grade}</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                  </a>
                ))}
              </div>
            </div>

            {displayHandle && (
              <a
                href={displayInstagramUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 w-full rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 px-5 py-3.5 text-sm font-semibold text-slate-200 transition"
              >
                <Instagram className="w-4 h-4 text-pink-400" />
                @{displayHandle} Instagram Profili
              </a>
            )}

            <button
              onClick={() => navigateView('home')}
              className="w-full text-center text-xs text-blue-300 hover:text-white underline underline-offset-4 pt-2"
            >
              Tam Web Sitesine Geç →
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: PARENT PORTAL (/veli)
  // =========================================================================
  if (view === 'portal') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
            <button
              onClick={() => navigateView('home')}
              className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-blue-600"
            >
              <ChevronLeft className="w-4 h-4" />
              Ana Sayfaya Dön
            </button>
            <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
              <UserCheck className="w-4 h-4 text-blue-600" />
              Veli Öğrenci Takip Sistemi
            </div>
            <button
              onClick={() => navigateView('bio')}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900"
            >
              Bio (/link)
            </button>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-10 space-y-8">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs font-bold mb-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                Öğrenciye Özel Şeffaf Gelişim Takibi
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                Veli Girişi & Öğrenci Takip Ekranı
              </h1>
              <p className="text-slate-600 text-sm mt-2">
                Öğrencinize özel tanımlanan erişim kodunu girerek işlenen son konuları, ödev durumunu, deneme/yazılı
                gelişim grafiğini ve haftalık öğretmen notunu anlık görüntüleyebilirsiniz.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handlePortalLookup();
              }}
              className="mt-6 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                value={studentCodeInput}
                onChange={(e) => setStudentCodeInput(e.target.value)}
                placeholder="Öğrenci erişim kodunu girin"
                className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 text-sm transition"
              >
                Raporu Görüntüle
              </button>
            </form>

            {portalError && <p className="text-sm text-rose-600 font-medium mt-3">{portalError}</p>}

            {students.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Kayıtlı kodlar:</span>
                {students.slice(0, 4).map((s) => (
                  <button
                    key={s.code}
                    type="button"
                    onClick={() => handlePortalLookup(s.code)}
                    className="rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 px-2.5 py-1 font-bold text-slate-700 transition"
                  >
                    {s.code}
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeStudent && (
            <div className="space-y-6">
              {/* Student Header Summary */}
              <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-300">
                    Kod: {activeStudent.code}
                  </span>
                  <h2 className="text-2xl font-extrabold mt-1">{activeStudent.name}</h2>
                  <p className="text-sm text-slate-300 mt-1">
                    {activeStudent.grade} • Hedef: {activeStudent.target}
                  </p>
                </div>
                <div className="bg-white/10 border border-white/15 rounded-2xl px-5 py-3 text-center">
                  <div className="text-xs text-slate-300">Ödev Tamamlama</div>
                  <div className="text-2xl font-extrabold text-emerald-400">%{activeStudent.homeworkRate}</div>
                </div>
              </div>

              {/* Weekly Teacher Note */}
              <div className="bg-blue-50 border border-blue-200 rounded-3xl p-6">
                <div className="flex items-center gap-2 text-blue-800 font-bold text-sm mb-2">
                  <Sparkles className="w-4 h-4" />
                  Haftalık Öğretmen Değerlendirme Notu
                </div>
                <p className="text-slate-800 text-sm leading-relaxed">{activeStudent.weeklyNote}</p>
              </div>

              {/* Score Progress Chart */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    Sınav & Deneme Gelişim Grafiği
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    Birim: {activeStudent.scoreUnit} (Maks. {activeStudent.maxScore})
                  </span>
                </div>
                <ScoreChart
                  scores={activeStudent.scores}
                  maxScore={activeStudent.maxScore}
                  unit={activeStudent.scoreUnit}
                />
              </div>

              {/* Topics & Homework Grid */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                  <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-blue-600" />
                    İşlenen & Planlanan Konular
                  </h3>
                  <div className="space-y-3">
                    {activeStudent.topics.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-start justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100"
                      >
                        <div>
                          <div className="text-xs font-semibold text-slate-400">{t.date}</div>
                          <div className="text-sm font-semibold text-slate-800">{t.title}</div>
                        </div>
                        <span
                          className={`shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                            t.status === 'Tamamlandı'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {t.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                  <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    Ödev Takip Durumu
                  </h3>
                  <div className="space-y-3">
                    {activeStudent.homeworks.map((h) => (
                      <div
                        key={h.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100"
                      >
                        <span className="text-sm font-medium text-slate-800">{h.title}</span>
                        <span
                          className={`shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                            h.status === 'Tamamlandı'
                              ? 'bg-emerald-100 text-emerald-700'
                              : h.status === 'Eksik'
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {h.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  // =========================================================================
  // VIEW 3: MAIN WEBSITE (/)
  // =========================================================================
  const wizardComplete =
    wizardAnswers.grade && wizardAnswers.goal && wizardAnswers.level && wizardAnswers.mode;
  const recommendation = wizardComplete ? getRecommendation(wizardAnswers) : null;

  const generalWaUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Merhaba ${displayTeacherName} Hocam, web siteniz üzerinden ulaşıyorum. Matematik & Geometri özel ders hakkında bilgi almak istiyorum.`
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 rounded-2xl px-5 py-3 text-sm font-bold shadow-xl border ${
            toast.tone === 'error'
              ? 'bg-rose-600 text-white border-rose-500'
              : 'bg-slate-900 text-white border-slate-700'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Navigation */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <a href="#top" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-900 to-blue-700 text-white flex items-center justify-center font-extrabold text-sm shadow-sm">
              MAT
            </div>
            <div className="leading-tight">
              <div className="font-extrabold text-slate-900 text-sm sm:text-base">{displayTeacherName}</div>
              {displayHandle && (
                <div className="text-[11px] font-medium text-slate-500">@{displayHandle}</div>
              )}
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-5 text-sm font-semibold text-slate-600">
            <a href="#hakkimda" className="hover:text-blue-600 transition">Hakkımda</a>
            <a href="#kaynaklar" className="hover:text-blue-600 transition">Ücretsiz PDF</a>
            <a href="#kesitler" className="hover:text-blue-600 transition">Ders Kesitleri</a>
            <a href="#sihirbaz" className="hover:text-blue-600 transition">Program Analizi</a>
            <a href="#takvim" className="hover:text-blue-600 transition">Müsait Saatler</a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigateView('portal')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 text-xs sm:text-sm font-bold transition"
            >
              <UserCheck className="w-4 h-4" />
              <span>Veli Girişi</span>
            </button>
            <button
              onClick={() => setShowAdminModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-3 py-2 text-xs sm:text-sm font-bold transition"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Öğretmen Girişi</span>
              {pendingRequestCount > 0 && (
                <span className="rounded-full bg-emerald-400 text-slate-950 font-extrabold px-1.5 py-0.5 text-[10px]">
                  {pendingRequestCount}
                </span>
              )}
            </button>
            <button
              onClick={() => navigateView('bio')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 px-3 py-2 text-xs font-bold transition"
            >
              <Instagram className="w-3.5 h-3.5 text-pink-600" />
              Bio (/link)
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-blue-950 text-white">
        <div className="max-w-6xl mx-auto px-4 py-16 sm:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3.5 py-1 text-xs font-bold text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Bu Hafta {availableSlotCount} Müsait Ders Saati
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-medium text-blue-200">
                <Tablet className="w-3.5 h-3.5" />
                Tablet & Mobil Kütüphane Destekli
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
              Benimle tanış,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-300">
                matematikle yeniden tanış!
              </span>
            </h1>

            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
              3 – 12. Sınıflar için birebir <strong>Matematik & Geometri</strong> özel dersleri. Öğrencilerin bakış
              açısıyla, teknolojiden faydalanarak ve yayınevlerinin mobil kütüphaneleriyle her soru tipine eksiksiz
              hazırlık.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#takvim"
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-6 py-3.5 text-sm shadow-lg shadow-emerald-900/30 transition"
              >
                <Calendar className="w-4 h-4" />
                Müsait Saatleri İncele
              </a>
              <a
                href="#kaynaklar"
                className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-3.5 text-sm transition"
              >
                <FileText className="w-4 h-4" />
                Ücretsiz PDF Kaynaklar
              </a>
              <a
                href="#sihirbaz"
                className="inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold px-6 py-3.5 text-sm transition"
              >
                <Compass className="w-4 h-4 text-blue-300" />
                Hangi Program Uygun?
              </a>
            </div>
          </div>

          {/* Right Teacher Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 p-6 space-y-5 shadow-2xl">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-500 to-emerald-400 p-0.5 shrink-0">
                  {settings.profilePhotoUrl ? (
                    <img
                      src={settings.profilePhotoUrl}
                      alt={displayTeacherName}
                      className="w-full h-full rounded-2xl object-cover bg-slate-900"
                    />
                  ) : (
                    <div className="w-full h-full rounded-2xl bg-slate-900 flex items-center justify-center text-xl font-extrabold">
                      MAT
                    </div>
                  )}
                </div>
                <div>
                  <div className="font-extrabold text-lg">{displayTeacherName}</div>
                  <div className="text-xs text-blue-200">{displaySubtitle}</div>
                  <div className="text-xs text-slate-300 mt-1">{displayCity}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl bg-slate-950/50 border border-white/10 p-3.5">
                  <div className="text-slate-400">Ders Seviyeleri</div>
                  <div className="font-bold text-white mt-1">3 – 12. Sınıflar</div>
                </div>
                <div className="rounded-2xl bg-slate-950/50 border border-white/10 p-3.5">
                  <div className="text-slate-400">Kaynak Avantajı</div>
                  <div className="font-bold text-emerald-300 mt-1">Ücretsiz Mobil Kütüphane</div>
                </div>
                <div className="rounded-2xl bg-slate-950/50 border border-white/10 p-3.5">
                  <div className="text-slate-400">Veli Bilgilendirme</div>
                  <div className="font-bold text-white mt-1">Canlı Takip Ekranı</div>
                </div>
                <div className="rounded-2xl bg-slate-950/50 border border-white/10 p-3.5">
                  <div className="text-slate-400">Anlık İletişim</div>
                  <div className="font-bold text-blue-300 mt-1">WhatsApp Destekli</div>
                </div>
              </div>

              <button
                onClick={() => navigateView('portal')}
                className="w-full flex items-center justify-between rounded-2xl bg-blue-600 hover:bg-blue-500 px-4 py-3.5 text-sm font-bold transition"
              >
                <span className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4" />
                  Veliyseniz: Öğrenci Takip Ekranına Girin
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* About & Lesson Details */}
      {(settings.aboutText || settings.lessonText) && (
        <section id="hakkimda" className="max-w-6xl mx-auto px-4 py-16">
          <div className="grid md:grid-cols-2 gap-6">
            {settings.aboutText && (
              <div className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-8 shadow-sm">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs font-bold mb-4">
                  <Sparkles className="w-3.5 h-3.5" />
                  Hakkımda
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 mb-4">Öğrencinin Bakış Açısıyla Matematik</h2>
                <p className="text-slate-700 leading-relaxed text-[15px]">{settings.aboutText}</p>
              </div>
            )}

            {settings.lessonText && (
              <div className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-8 shadow-sm">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 px-3 py-1 text-xs font-bold mb-4">
                  <Tablet className="w-3.5 h-3.5" />
                  Ders Hakkında
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 mb-4">Tablet & Mobil Kütüphane ile Zengin İçerik</h2>
                <p className="text-slate-700 leading-relaxed text-[15px]">{settings.lessonText}</p>
              </div>
            )}
          </div>

          {/* 4-Step Process */}
          <div className="mt-10">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h3 className="text-2xl font-extrabold text-slate-900">Ders Süreci Nasıl İşliyor?</h3>
              <p className="text-sm text-slate-600 mt-1">İlk tanışmadan sınava kadar planlı, ölçülebilir 4 adım</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PROCESS_STEPS.map((item) => (
                <div key={item.step} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="text-xs font-extrabold text-blue-600 mb-2">ADIM {item.step}</div>
                  <h4 className="font-bold text-slate-900 text-base mb-1.5">{item.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Free PDF & Exam Prep Resources Section */}
      <section id="kaynaklar" className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs font-bold mb-2">
                <FileText className="w-3.5 h-3.5" />
                Ücretsiz Kaynaklar
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Ücretsiz PDF & Yazılıya Hazırlık Köşesi
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Sınıf bazlı hazırladığım yazılı föylerini, konu özetlerini ve çalışma PDF'lerini ücretsiz indirebilirsiniz.
              </p>
            </div>

            {/* Grade Filter Pills */}
            <div className="flex flex-wrap gap-2">
              {resourceFilterTabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setResourceFilter(tab)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    resourceFilter === tab
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {filteredResources.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-10 text-center text-sm text-slate-500">
              Bu sınıf için henüz PDF kaynağı eklenmedi.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredResources.map((res) => (
                <div
                  key={res.id}
                  className="rounded-3xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-blue-300 hover:shadow-md p-6 flex flex-col justify-between gap-5 transition"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-blue-600 text-white px-3 py-1 text-[11px] font-extrabold">
                        {res.grade}
                      </span>
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 px-2.5 py-0.5 text-[11px] font-bold">
                        {res.category}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-base text-slate-900 leading-snug">{res.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{res.desc}</p>
                  </div>

                  <a
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full rounded-2xl bg-slate-900 hover:bg-blue-700 text-white font-bold px-4 py-3 text-xs transition"
                  >
                    <Download className="w-4 h-4" />
                    PDF İndir / Görüntüle
                  </a>
                </div>
              ))}
            </div>
          )}

          {/* Soft Conversion Banner */}
          <div className="mt-8 rounded-3xl bg-gradient-to-r from-slate-900 to-blue-900 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-extrabold text-base">PDF'teki sorularda takıldığın yer mi var?</h3>
              <p className="text-xs text-slate-300 mt-1">
                Birebir özel derslerle eksik konuları birlikte kapatabilir, yazılı ve sınavlara eksiksiz hazırlanabilirsin.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <a
                href="#takvim"
                className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2.5 text-xs transition"
              >
                Müsait Saatleri Gör
              </a>
              {settings.whatsappNumber && (
                <a
                  href={generalWaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold px-4 py-2.5 text-xs transition"
                >
                  WhatsApp'tan Sor
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Video Clips & Class Highlights */}
      <section id="kesitler" className="bg-slate-900 text-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              {displayHandle && (
                <span className="text-xs font-bold uppercase tracking-wider text-pink-400">
                  @{displayHandle}
                </span>
              )}
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">Derslerden Bazı Kesitler</h2>
              <p className="text-sm text-slate-300 mt-1">
                Sınıf bazlı öne çıkan bağlantılarından ilgili sınıfa ait paylaşımları hemen inceleyebilirsiniz.
              </p>
            </div>
            <a
              href={displayInstagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-4 py-2.5 text-xs font-bold transition self-start"
            >
              <Instagram className="w-4 h-4 text-pink-400" />
              Instagram'da Gör
            </a>
          </div>

          {videos.length > 0 && (
            <div className="grid sm:grid-cols-2 gap-5 mb-10">
              {videos.map((video) => (
                <a
                  key={video.id}
                  href={video.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-800 via-slate-800 to-blue-900/80 border border-white/15 p-6 flex items-center justify-between gap-4 hover:border-pink-400/50 hover:shadow-xl hover:shadow-blue-950/50 transition"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-fuchsia-600 via-rose-500 to-amber-500 flex items-center justify-center shadow-lg group-hover:scale-105 transition shrink-0">
                      <Play className="w-6 h-6 fill-white text-white ml-0.5" />
                    </div>
                    <div>
                      <span className="inline-block text-[11px] font-bold text-pink-300 mb-1">{video.tag}</span>
                      <h3 className="font-extrabold text-lg text-white group-hover:text-blue-200 transition">
                        {video.title}
                      </h3>
                      <p className="text-xs text-slate-300 mt-0.5">{video.subtitle}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white shrink-0">
                    İzle
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                </a>
              ))}
            </div>
          )}

          {/* Sınıf Bazlı Instagram Öne Çıkanlar */}
          <div className={videos.length > 0 ? 'pt-8 border-t border-white/10' : ''}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-white">
                  Sınıf Bazlı Instagram Öne Çıkanlar
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Sınıf düzeyinizi seçerek o sınıfa ait ders paylaşımlarına ve içeriklere doğrudan ulaşabilirsiniz.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {CLASS_HIGHLIGHTS.map((item) => (
                <a
                  key={item.grade}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 hover:border-pink-400/50 p-4 flex items-center justify-between gap-2 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-fuchsia-600 via-rose-500 to-amber-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                      <Instagram className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <div className="font-extrabold text-sm text-white">{item.grade}</div>
                      <div className="text-[11px] text-slate-400">Öne Çıkanlar</div>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-white transition shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 4-Step Program Analysis Wizard */}
      <section id="sihirbaz" className="max-w-6xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-700 px-3 py-1 text-xs font-bold mb-2">
                <Compass className="w-3.5 h-3.5" />
                Kişiye Özel Analiz Sihirbazı
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Çocuğunuz İçin Hangi Program Uygun?
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                4 kısa soruyu seçin; sınıf ve seviyeye özel haftalık konu/soru dağılımı ile 4 haftalık çalışma yol haritası anında oluşsun.
              </p>
            </div>
            <button
              onClick={() => {
                setWizardStep(0);
                setWizardAnswers({ grade: '', goal: '', level: '', mode: '' });
              }}
              className="text-xs font-bold text-slate-500 hover:text-slate-900 inline-flex items-center gap-1 self-start"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Sıfırla
            </button>
          </div>

          {/* Step Indicator */}
          <div className="grid grid-cols-4 gap-2 mb-8">
            {['1. Sınıf', '2. Hedef', '3. Seviye', '4. Ders Şekli'].map((label, idx) => (
              <button
                key={label}
                onClick={() => setWizardStep(idx)}
                className={`rounded-xl px-3 py-2 text-xs font-bold text-center transition ${
                  wizardStep === idx
                    ? 'bg-slate-900 text-white'
                    : idx < wizardStep || Object.values(wizardAnswers)[idx]
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-500'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Step Content */}
          {!wizardComplete || wizardStep < 4 ? (
            <div className="space-y-4">
              {wizardStep === 0 && (
                <div>
                  <h3 className="font-bold text-slate-900 mb-3">1. Öğrencimiz kaçıncı sınıfta?</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                    {WIZARD_OPTIONS.grade.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          setWizardAnswers((p) => ({ ...p, grade: opt }));
                          setWizardStep(1);
                        }}
                        className={`rounded-2xl border p-4 text-sm font-bold transition ${
                          wizardAnswers.grade === opt
                            ? 'border-blue-600 bg-blue-50 text-blue-800'
                            : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {wizardStep === 1 && (
                <div>
                  <h3 className="font-bold text-slate-900 mb-3">2. Öncelikli hedefimiz nedir?</h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {WIZARD_OPTIONS.goal.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          setWizardAnswers((p) => ({ ...p, goal: opt }));
                          setWizardStep(2);
                        }}
                        className={`rounded-2xl border p-4 text-left text-sm font-bold transition ${
                          wizardAnswers.goal === opt
                            ? 'border-blue-600 bg-blue-50 text-blue-800'
                            : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {wizardStep === 2 && (
                <div>
                  <h3 className="font-bold text-slate-900 mb-3">3. Mevcut matematik seviyesini nasıl tanımlarsınız?</h3>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {WIZARD_OPTIONS.level.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          setWizardAnswers((p) => ({ ...p, level: opt }));
                          setWizardStep(3);
                        }}
                        className={`rounded-2xl border p-4 text-left text-sm font-bold transition ${
                          wizardAnswers.level === opt
                            ? 'border-blue-600 bg-blue-50 text-blue-800'
                            : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {wizardStep === 3 && (
                <div>
                  <h3 className="font-bold text-slate-900 mb-3">4. Ders tercihiniz hangisi?</h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {WIZARD_OPTIONS.mode.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          setWizardAnswers((p) => ({ ...p, mode: opt }));
                          setWizardStep(4);
                        }}
                        className={`rounded-2xl border p-4 text-left text-sm font-bold transition ${
                          wizardAnswers.mode === opt
                            ? 'border-blue-600 bg-blue-50 text-blue-800'
                            : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            recommendation && (
              <div className="rounded-3xl bg-gradient-to-br from-blue-50 to-emerald-50 border border-blue-200 p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                      Size Özel Önerilen Program Hazır
                    </span>
                    <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                      {wizardAnswers.grade} • {wizardAnswers.mode}
                    </h3>
                  </div>
                  <span className="rounded-full bg-white border border-blue-200 px-4 py-1.5 text-xs font-extrabold text-blue-700">
                    {recommendation.frequency}
                  </span>
                </div>

                <p className="text-sm text-slate-700">
                  <strong>Odak Stratejisi:</strong> {recommendation.focus}
                </p>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {recommendation.roadmap.map((r, i) => (
                    <div key={i} className="bg-white/80 rounded-2xl border border-white p-3.5 text-xs font-medium text-slate-700">
                      {r}
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  {settings.whatsappNumber && (
                    <a
                      href={buildWhatsAppUrl(
                        settings.whatsappNumber,
                        `Merhaba ${displayTeacherName} Hocam, web sitenizdeki program analizini doldurdum:\n• Sınıf: ${wizardAnswers.grade}\n• Hedef: ${wizardAnswers.goal}\n• Seviye: ${wizardAnswers.level}\n• Önerilen Plan: ${recommendation.frequency}\n• Ders Türü: ${wizardAnswers.mode}\nDetaylı bilgi alabilir miyim?`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3.5 text-sm transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Bu Planı WhatsApp'tan Gönder & Bilgi Al
                    </a>
                  )}
                  <a
                    href="#takvim"
                    className="inline-flex items-center gap-2 rounded-2xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-bold px-5 py-3.5 text-sm transition"
                  >
                    <Calendar className="w-4 h-4" />
                    Müsait Saat Seç
                  </a>
                </div>
              </div>
            )
          )}
        </div>
      </section>

      {/* Weekly Available Hours Calendar */}
      <section id="takvim" className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 px-3 py-1 text-xs font-bold mb-2">
                <Clock className="w-3.5 h-3.5" />
                Canlı Haftalık Ders Programı
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Özel Ders Müsait Saatlerim
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Yeşil renkli <strong>Müsait</strong> saatlerden size uygun olana tıklayarak anında bilgi ve ön kayıt
                talebinde bulunabilirsiniz.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Müsait ({availableSlotCount})
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                Dolu
              </span>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12 text-sm text-slate-500">Takvim yükleniyor...</div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
              {schedule.map((dayObj) => (
                <div key={dayObj.day} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 flex flex-col">
                  <div className="font-extrabold text-sm text-slate-900 pb-2.5 mb-2.5 border-b border-slate-200 flex items-center justify-between">
                    <span>{dayObj.day}</span>
                    <span className="text-[11px] font-bold text-emerald-600">
                      {dayObj.slots.filter((s) => s.status === 'musait').length} boş
                    </span>
                  </div>
                  <div className="space-y-2 flex-1">
                    {dayObj.slots.map((slot) => {
                      const isAvailable = slot.status === 'musait';
                      return (
                        <button
                          key={slot.id}
                          disabled={!isAvailable}
                          onClick={() => {
                            setSelectedSlot({ day: dayObj.day, ...slot });
                            setBookingSuccess(null);
                          }}
                          className={`w-full rounded-xl p-2.5 text-left transition border ${
                            isAvailable
                              ? 'bg-white border-emerald-200 hover:border-emerald-500 hover:bg-emerald-50 shadow-sm cursor-pointer'
                              : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          <div className={`text-xs font-extrabold ${isAvailable ? 'text-slate-900' : 'text-slate-400 line-through'}`}>
                            {slot.time}
                          </div>
                          <div className={`text-[11px] font-bold mt-0.5 ${isAvailable ? 'text-emerald-600' : 'text-slate-400'}`}>
                            {isAvailable ? 'Müsait • Talep Et →' : 'Dolu'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Motivation Quotes Section */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 text-white p-7 sm:p-10 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-200">
                <Quote className="w-4 h-4" />
                Eğitim & Matematik Motivasyon Köşesi
              </div>
              <p className="text-xl sm:text-2xl font-bold leading-snug">“{currentQuote.text}”</p>
              <div className="text-sm text-blue-200 font-medium">— {currentQuote.author}</div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() => setQuoteIdx((i) => (i - 1 + quotes.length) % quotes.length)}
                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
                title="Önceki Söz"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setQuoteIdx((i) => (i + 1) % quotes.length)}
                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
                title="Sonraki Söz"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => setShowAddQuote((s) => !s)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white text-slate-900 hover:bg-blue-50 font-bold px-4 py-2.5 text-xs transition"
              >
                <Plus className="w-4 h-4" />
                Motivasyon Sözü Yaz
              </button>
            </div>
          </div>

          {showAddQuote && (
            <form onSubmit={handleAddQuote} className="mt-6 pt-6 border-t border-white/15 grid sm:grid-cols-12 gap-3">
              <input
                type="text"
                required
                value={newQuoteText}
                onChange={(e) => setNewQuoteText(e.target.value)}
                placeholder="Matematik veya başarıyla ilgili bir motivasyon sözü yazın..."
                className="sm:col-span-7 rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 text-sm text-white placeholder:text-blue-200 focus:outline-none focus:ring-2 focus:ring-white/40"
              />
              <input
                type="text"
                value={newQuoteAuthor}
                onChange={(e) => setNewQuoteAuthor(e.target.value)}
                placeholder="İsim / İmza (isteğe bağlı)"
                className="sm:col-span-3 rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 text-sm text-white placeholder:text-blue-200 focus:outline-none focus:ring-2 focus:ring-white/40"
              />
              <button
                type="submit"
                className="sm:col-span-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold px-4 py-2.5 text-sm transition"
              >
                Paylaş
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Parent & Student Reviews */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Veli & Öğrenci Yorumları</h2>
          <p className="text-sm text-slate-600 mt-1">Birlikte çalıştığımız ailelerin deneyimleri</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-0.5 text-amber-400 mb-3">
                  {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">“{rev.text}”</p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100">
                <div className="font-bold text-slate-900 text-sm">{rev.author}</div>
                <div className="text-xs text-slate-500">{rev.role}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Course Principles & FAQ */}
      <section id="ilkeler" className="bg-white border-t border-slate-200 py-16">
        <div className="max-w-6xl mx-auto px-4 space-y-16">
          <div>
            <div className="text-center max-w-2xl mx-auto mb-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 text-slate-700 px-3 py-1 text-xs font-bold mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                Profesyonel Çalışma Standartları
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Ders İşleyiş & Telafi İlkeleri</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PRINCIPLES.map((p) => (
                <div key={p.title} className="rounded-2xl bg-slate-50 border border-slate-200 p-5">
                  <h3 className="font-bold text-slate-900 text-sm mb-2">{p.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* FAQ */}
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-extrabold text-slate-900 text-center mb-6">Sıkça Sorulan Sorular</h2>
            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={item.q} className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
                    <button
                      onClick={() => setOpenFaq(open ? -1 : idx)}
                      className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-bold text-sm text-slate-900 hover:bg-slate-50"
                    >
                      <span>{item.q}</span>
                      <ChevronDown className={`w-4 h-4 text-slate-500 transition ${open ? 'rotate-180' : ''}`} />
                    </button>
                    {open && (
                      <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-10">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div>
            <div className="font-bold text-white text-sm">{displayTeacherName} • {displaySubtitle}</div>
            <div className="mt-1">
              © {new Date().getFullYear()} Tüm hakları saklıdır.
              {displayHandle ? ` • @${displayHandle}` : ''}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button onClick={() => navigateView('bio')} className="hover:text-white transition">
              Instagram Bio (/link)
            </button>
            <button onClick={() => navigateView('portal')} className="hover:text-white transition">
              Veli Girişi
            </button>
            <button
              onClick={() => setShowAdminModal(true)}
              className="inline-flex items-center gap-1.5 text-slate-500 hover:text-white transition"
            >
              <Lock className="w-3.5 h-3.5" />
              Öğretmen Girişi
              {pendingRequestCount > 0 && (
                <span className="rounded-full bg-emerald-500 text-slate-950 font-extrabold px-1.5 py-0.5 text-[10px]">
                  {pendingRequestCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Sticky WhatsApp Button */}
      {settings.whatsappNumber && (
        <a
          href={generalWaUrl}
          target="_blank"
          rel="noreferrer"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold px-5 py-3.5 text-sm shadow-xl shadow-emerald-900/30 transition"
        >
          <MessageCircle className="w-5 h-5" />
          <span>Hızlı Bilgi Al</span>
        </a>
      )}

      {/* =====================================================================
          MODAL 1: SLOT BOOKING REQUEST
      ===================================================================== */}
      {selectedSlot && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedSlot(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 px-3 py-1 text-xs font-bold mb-2">
              <Calendar className="w-3.5 h-3.5" />
              {selectedSlot.day} • {selectedSlot.time}
            </span>
            <h3 className="text-xl font-extrabold text-slate-900">Ders Saati Bilgi & Ön Talep</h3>

            {!bookingSuccess ? (
              <form onSubmit={handleBookingSubmit} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Veli / Öğrenci Adı Soyadı</label>
                  <input
                    required
                    value={bookingForm.parentName}
                    onChange={(e) => setBookingForm((p) => ({ ...p, parentName: e.target.value }))}
                    placeholder="Ad Soyad"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Telefon</label>
                    <input
                      required
                      value={bookingForm.phone}
                      onChange={(e) => setBookingForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="05XX XXX XX XX"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Sınıf Düzeyi</label>
                    <select
                      value={bookingForm.grade}
                      onChange={(e) => setBookingForm((p) => ({ ...p, grade: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {WIZARD_OPTIONS.grade.map((g) => (
                        <option key={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Ders Türü</label>
                  <select
                    value={bookingForm.lessonType}
                    onChange={(e) => setBookingForm((p) => ({ ...p, lessonType: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option>Adana Yüz Yüze</option>
                    <option>Online (Tablet Ekranlı)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Kısa Not (İsteğe Bağlı)</label>
                  <textarea
                    rows={2}
                    value={bookingForm.note}
                    onChange={(e) => setBookingForm((p) => ({ ...p, note: e.target.value }))}
                    placeholder="Hedef veya ders tercihinizle ilgili not..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-slate-900 hover:bg-blue-700 text-white font-extrabold py-3 text-sm transition"
                >
                  Talebi Kaydet & Bilgi İste
                </button>
              </form>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900">
                  <strong>Talebiniz alındı!</strong> {bookingSuccess.day} {bookingSuccess.timeSlot} saati için kaydınız
                  öğretmen paneline iletildi.
                </div>
                {settings.whatsappNumber && (
                  <a
                    href={buildWhatsAppUrl(
                      settings.whatsappNumber,
                      `Merhaba ${displayTeacherName} Hocam, web sitenizden ${bookingSuccess.day} ${bookingSuccess.timeSlot} saati için talep oluşturdum.\n• Ad Soyad: ${bookingSuccess.parentName}\n• Sınıf: ${bookingSuccess.grade}\n• Ders Türü: ${bookingSuccess.lessonType}${bookingSuccess.note ? `\n• Not: ${bookingSuccess.note}` : ''}`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-3 text-sm transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp'tan Hemen Gönder
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: TEACHER ADMIN PANEL (PIN PROTECTED)
      ===================================================================== */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setShowAdminModal(false)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            {!adminAuthenticated ? (
              <form onSubmit={handleAdminLogin} className="max-w-sm mx-auto py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white mx-auto flex items-center justify-center">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900">Öğretmen Yönetim Paneli</h3>
                <p className="text-xs text-slate-500">
                  Takvim, gelen veli talepleri ve öğrenci takip ekranını yönetmek için PIN kodunuzu girin.
                </p>
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="PIN Kodu"
                  className="w-full text-center tracking-widest font-bold rounded-xl border border-slate-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {pinError && <p className="text-xs text-rose-600 font-bold">{pinError}</p>}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-slate-900 hover:bg-blue-700 text-white font-extrabold py-3 text-sm transition"
                >
                  Giriş Yap
                </button>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pr-8">
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900">Öğretmen Yönetim Paneli</h3>
                    <div className="mt-1 flex items-center gap-2 text-xs font-bold">
                      {cloudConnected ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                          <Cloud className="w-3.5 h-3.5" />
                          Canlı Bulut Bağlı (Supabase)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                          <CloudOff className="w-3.5 h-3.5" />
                          {isSupabaseConfigured
                            ? 'Supabase tablo kurulumu bekleniyor'
                            : 'Yerel Mod'}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => setAdminAuthenticated(false)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-2 text-xs font-bold text-slate-700"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Kilitle
                  </button>
                </div>

                {/* Admin Tabs */}
                <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
                  {[
                    { id: 'talepler', label: `Talepler (${requests.length})` },
                    { id: 'takvim', label: 'Takvim' },
                    { id: 'ogrenciler', label: `Öğrenci Takibi (${students.length})` },
                    { id: 'pdf', label: `PDF Kaynaklar (${resources.length})` },
                    { id: 'icerik', label: 'Reels / Yorum / Sözler' },
                    { id: 'ayarlar', label: 'Ayarlar' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setAdminTab(tab.id)}
                      className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                        adminTab === tab.id
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* TAB 1: TALEPLER */}
                {adminTab === 'talepler' && (
                  <div className="space-y-3">
                    {requests.length === 0 ? (
                      <p className="text-sm text-slate-500 py-6 text-center">Henüz gelen ders talebi yok.</p>
                    ) : (
                      requests.map((req) => (
                        <div
                          key={req.id}
                          className="rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-sm text-slate-900">{req.parentName}</span>
                              <span
                                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                                  req.status === 'onaylandi'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-amber-100 text-amber-700'
                                }`}
                              >
                                {req.status === 'onaylandi' ? 'Onaylandı' : 'Bekliyor'}
                              </span>
                            </div>
                            <div className="text-xs text-slate-600 font-semibold">
                              {req.day} • {req.timeSlot} | {req.grade} | {req.lessonType} | Tel: {req.phone}
                            </div>
                            {req.note && <div className="text-xs text-slate-500">Not: {req.note}</div>}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {req.status !== 'onaylandi' && (
                              <button
                                onClick={() => approveAndFillSlot(req)}
                                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2"
                              >
                                Onayla & Saati Doldur
                              </button>
                            )}
                            <a
                              href={buildWhatsAppUrl(
                                req.phone,
                                `Merhaba ${req.parentName}, ${req.day} ${req.timeSlot} özel ders talebiniz için ulaşıyorum.`
                              )}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold px-3 py-2"
                            >
                              WhatsApp
                            </a>
                            <button
                              onClick={() => handleRemoveRequest(req.id)}
                              className="rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 p-2"
                              title="Sil"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* TAB 2: TAKVIM */}
                {adminTab === 'takvim' && (
                  <div className="space-y-5">
                    <form onSubmit={handleAddSlot} className="flex flex-wrap gap-2 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                      <select
                        value={newSlotDay}
                        onChange={(e) => setNewSlotDay(e.target.value)}
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                      >
                        {schedule.map((d) => (
                          <option key={d.day}>{d.day}</option>
                        ))}
                      </select>
                      <input
                        value={newSlotTime}
                        onChange={(e) => setNewSlotTime(e.target.value)}
                        placeholder="Yeni saat (Örn: 20:00 - 21:00)"
                        className="flex-1 min-w-[180px] rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-slate-900 text-white font-bold px-4 py-2 text-xs"
                      >
                        + Saat Ekle
                      </button>
                    </form>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {schedule.map((d) => (
                        <div key={d.day} className="rounded-2xl border border-slate-200 p-3.5 space-y-2">
                          <div className="font-extrabold text-sm text-slate-900">{d.day}</div>
                          {d.slots.map((s) => (
                            <div key={s.id} className="flex items-center gap-1.5">
                              <button
                                onClick={() => toggleSlotStatus(d.day, s.id)}
                                className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold text-left border transition ${
                                  s.status === 'musait'
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                    : 'bg-slate-100 border-slate-200 text-slate-500'
                                }`}
                              >
                                {s.time} — {s.status === 'musait' ? 'MÜSAİT' : 'DOLU'}
                              </button>
                              <button
                                onClick={() => handleDeleteSlot(d.day, s.id)}
                                className="p-2 rounded-xl text-rose-500 hover:bg-rose-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB 3: ÖĞRENCİ TAKİBİ */}
                {adminTab === 'ogrenciler' && (
                  <div className="space-y-6">
                    {/* Add New Student */}
                    <form onSubmit={handleAddStudent} className="grid sm:grid-cols-5 gap-2 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                      <input
                        required
                        value={newStudentForm.code}
                        onChange={(e) => setNewStudentForm((p) => ({ ...p, code: e.target.value }))}
                        placeholder="Öğrenci Kodu"
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs uppercase font-bold"
                      />
                      <input
                        required
                        value={newStudentForm.name}
                        onChange={(e) => setNewStudentForm((p) => ({ ...p, name: e.target.value }))}
                        placeholder="Öğrenci Adı"
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                      <input
                        value={newStudentForm.grade}
                        onChange={(e) => setNewStudentForm((p) => ({ ...p, grade: e.target.value }))}
                        placeholder="Sınıf"
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                      <input
                        value={newStudentForm.target}
                        onChange={(e) => setNewStudentForm((p) => ({ ...p, target: e.target.value }))}
                        placeholder="Hedef"
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                      <button type="submit" className="rounded-xl bg-blue-600 text-white font-bold px-3 py-2 text-xs">
                        + Öğrenci Ekle
                      </button>
                    </form>

                    {students.length === 0 ? (
                      <p className="text-sm text-slate-500 py-4 text-center">
                        Henüz kayıtlı öğrenci yok. Yukarıdaki formdan yeni öğrenci ekleyebilirsiniz.
                      </p>
                    ) : (
                      <>
                        <div className="flex flex-wrap gap-2">
                          {students.map((s) => (
                            <button
                              key={s.code}
                              onClick={() => setEditingStudentCode(s.code)}
                              className={`rounded-xl px-3.5 py-2 text-xs font-bold border ${
                                editingStudent?.code === s.code
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-white border-slate-200 text-slate-700'
                              }`}
                            >
                              {s.name} ({s.code})
                            </button>
                          ))}
                        </div>

                        {editingStudent && (
                          <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
                            <div className="flex items-center justify-between">
                              <h4 className="font-extrabold text-slate-900">
                                {editingStudent.name} — Erişim Kodu: {editingStudent.code}
                              </h4>
                              <div className="flex items-center gap-2 text-xs">
                                <span className="font-bold text-slate-500">Ödev %:</span>
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={editingStudent.homeworkRate}
                                  onChange={(e) =>
                                    updateCurrentStudent((s) => ({ ...s, homeworkRate: Number(e.target.value) }))
                                  }
                                  className="w-16 rounded-lg border border-slate-300 px-2 py-1 font-bold"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-slate-600 mb-1">Haftalık Veli Notu</label>
                              <textarea
                                rows={2}
                                value={editingStudent.weeklyNote}
                                onChange={(e) => updateCurrentStudent((s) => ({ ...s, weeklyNote: e.target.value }))}
                                className="w-full rounded-xl border border-slate-300 p-3 text-xs"
                              />
                            </div>

                            <div className="grid md:grid-cols-3 gap-4">
                              {/* Add Topic */}
                              <div className="bg-slate-50 rounded-xl p-3 space-y-2">
                                <div className="text-xs font-bold text-slate-700">Konu Ekle</div>
                                <input
                                  value={newTopicDate}
                                  onChange={(e) => setNewTopicDate(e.target.value)}
                                  placeholder="Tarih"
                                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                />
                                <input
                                  value={newTopicTitle}
                                  onChange={(e) => setNewTopicTitle(e.target.value)}
                                  placeholder="Konu adı"
                                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                />
                                <button
                                  onClick={() => {
                                    if (!newTopicTitle.trim()) return;
                                    updateCurrentStudent((s) => ({
                                      ...s,
                                      topics: [
                                        {
                                          id: String(Date.now()),
                                          date: newTopicDate.trim() || 'Bugün',
                                          title: newTopicTitle.trim(),
                                          status: 'Tamamlandı',
                                        },
                                        ...s.topics,
                                      ],
                                    }));
                                    setNewTopicTitle('');
                                    setNewTopicDate('');
                                  }}
                                  className="w-full rounded-lg bg-slate-900 text-white text-xs font-bold py-1.5"
                                >
                                  + Konu Kaydet
                                </button>
                              </div>

                              {/* Add Homework */}
                              <div className="bg-slate-50 rounded-xl p-3 space-y-2">
                                <div className="text-xs font-bold text-slate-700">Ödev Ekle</div>
                                <input
                                  value={newHwTitle}
                                  onChange={(e) => setNewHwTitle(e.target.value)}
                                  placeholder="Ödev açıklaması"
                                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                />
                                <button
                                  onClick={() => {
                                    if (!newHwTitle.trim()) return;
                                    updateCurrentStudent((s) => ({
                                      ...s,
                                      homeworks: [
                                        { id: String(Date.now()), title: newHwTitle.trim(), status: 'Devam Ediyor' },
                                        ...s.homeworks,
                                      ],
                                    }));
                                    setNewHwTitle('');
                                  }}
                                  className="w-full rounded-lg bg-slate-900 text-white text-xs font-bold py-1.5"
                                >
                                  + Ödev Ekle
                                </button>
                                <div className="space-y-1 max-h-24 overflow-y-auto pt-1">
                                  {editingStudent.homeworks.map((h) => (
                                    <button
                                      key={h.id}
                                      onClick={() =>
                                        updateCurrentStudent((s) => ({
                                          ...s,
                                          homeworks: s.homeworks.map((item) =>
                                            item.id === h.id
                                              ? {
                                                  ...item,
                                                  status: item.status === 'Tamamlandı' ? 'Devam Ediyor' : 'Tamamlandı',
                                                }
                                              : item
                                          ),
                                        }))
                                      }
                                      className="w-full text-left text-[11px] px-2 py-1 rounded bg-white border border-slate-200 truncate"
                                    >
                                      [{h.status}] {h.title}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {/* Add Exam Score */}
                              <div className="bg-slate-50 rounded-xl p-3 space-y-2">
                                <div className="text-xs font-bold text-slate-700">Grafiğe Puan / Net Ekle</div>
                                <input
                                  value={newScoreLabel}
                                  onChange={(e) => setNewScoreLabel(e.target.value)}
                                  placeholder="Etiket"
                                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                />
                                <input
                                  type="number"
                                  step="0.5"
                                  value={newScoreValue}
                                  onChange={(e) => setNewScoreValue(e.target.value)}
                                  placeholder="Değer"
                                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                />
                                <button
                                  onClick={() => {
                                    if (!newScoreLabel.trim() || newScoreValue === '') return;
                                    updateCurrentStudent((s) => ({
                                      ...s,
                                      scores: [...s.scores, { label: newScoreLabel.trim(), value: Number(newScoreValue) }],
                                    }));
                                    setNewScoreLabel('');
                                    setNewScoreValue('');
                                  }}
                                  className="w-full rounded-lg bg-blue-600 text-white text-xs font-bold py-1.5"
                                >
                                  + Grafiğe Ekle
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* TAB 4: PDF KAYNAKLAR */}
                {adminTab === 'pdf' && (
                  <div className="space-y-5">
                    <form onSubmit={handleAddResource} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                      <div className="text-xs font-extrabold text-slate-800">
                        Yeni Ücretsiz PDF / Yazılı Föyü Ekle
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2">
                        <select
                          value={newResource.grade}
                          onChange={(e) => setNewResource((p) => ({ ...p, grade: e.target.value }))}
                          className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold bg-white"
                        >
                          {RESOURCE_GRADES.map((g) => (
                            <option key={g}>{g}</option>
                          ))}
                        </select>
                        <select
                          value={newResource.category}
                          onChange={(e) => setNewResource((p) => ({ ...p, category: e.target.value }))}
                          className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold bg-white"
                        >
                          {RESOURCE_CATEGORIES.map((c) => (
                            <option key={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2">
                        <input
                          required
                          value={newResource.title}
                          onChange={(e) => setNewResource((p) => ({ ...p, title: e.target.value }))}
                          placeholder="PDF Başlığı"
                          className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
                        />
                        <input
                          required
                          value={newResource.url}
                          onChange={(e) => setNewResource((p) => ({ ...p, url: e.target.value }))}
                          placeholder="PDF / Drive bağlantısı (https://...)"
                          className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
                        />
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          value={newResource.desc}
                          onChange={(e) => setNewResource((p) => ({ ...p, desc: e.target.value }))}
                          placeholder="Kısa açıklama"
                          className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
                        />
                        <button
                          type="submit"
                          className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2 text-xs"
                        >
                          + PDF Ekle
                        </button>
                      </div>
                    </form>

                    <div className="space-y-2">
                      {resources.map((r) => (
                        <div
                          key={r.id}
                          className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-blue-700">{r.grade}</span>
                              <span className="text-slate-400">•</span>
                              <span className="font-bold text-slate-900 truncate">{r.title}</span>
                            </div>
                            <div className="text-[11px] text-slate-500 truncate mt-0.5">{r.url}</div>
                          </div>
                          <button
                            onClick={() => {
                              persistResources(resources.filter((item) => item.id !== r.id));
                              notify('PDF kaynağı silindi.');
                            }}
                            className="text-rose-600 hover:bg-rose-50 p-2 rounded-lg shrink-0"
                            title="Sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB 5: REELS, REVIEWS & QUOTES */}
                {adminTab === 'icerik' && (
                  <div className="space-y-6">
                    {/* Videos */}
                    <div className="space-y-3">
                      <h4 className="font-extrabold text-sm text-slate-900">Ders Kesitleri (Reels Butonları)</h4>
                      <div className="grid sm:grid-cols-4 gap-2">
                        <input
                          value={newVideo.title}
                          onChange={(e) => setNewVideo((p) => ({ ...p, title: e.target.value }))}
                          placeholder="Başlık"
                          className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                        <input
                          value={newVideo.subtitle}
                          onChange={(e) => setNewVideo((p) => ({ ...p, subtitle: e.target.value }))}
                          placeholder="Kısa açıklama"
                          className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                        <input
                          value={newVideo.url}
                          onChange={(e) => setNewVideo((p) => ({ ...p, url: e.target.value }))}
                          placeholder="Video / Reels URL"
                          className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                        <button
                          onClick={() => {
                            if (!newVideo.title.trim() || !newVideo.url.trim()) return;
                            persistVideos([
                              ...videos,
                              {
                                id: String(Date.now()),
                                tag: 'Instagram Reels',
                                title: newVideo.title.trim(),
                                subtitle: newVideo.subtitle.trim() || 'Ders kesiti',
                                url: newVideo.url.trim(),
                              },
                            ]);
                            setNewVideo({ title: '', subtitle: '', url: '' });
                            notify('Yeni video butonu eklendi.');
                          }}
                          className="rounded-xl bg-slate-900 text-white font-bold text-xs py-2"
                        >
                          + Video Ekle
                        </button>
                      </div>
                      <div className="space-y-2">
                        {videos.map((v) => (
                          <div key={v.id} className="flex items-center justify-between bg-slate-50 rounded-xl px-3 py-2 text-xs">
                            <span className="font-bold">{v.title}</span>
                            <button
                              onClick={() => persistVideos(videos.filter((item) => item.id !== v.id))}
                              className="text-rose-600 font-bold"
                            >
                              Sil
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Reviews */}
                    <div className="space-y-3 pt-4 border-t border-slate-200">
                      <h4 className="font-extrabold text-sm text-slate-900">Veli Yorumları</h4>
                      <div className="grid sm:grid-cols-4 gap-2">
                        <input
                          value={newReview.author}
                          onChange={(e) => setNewReview((p) => ({ ...p, author: e.target.value }))}
                          placeholder="Veli Adı"
                          className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                        <input
                          value={newReview.role}
                          onChange={(e) => setNewReview((p) => ({ ...p, role: e.target.value }))}
                          placeholder="Sınıf / Veli Bilgisi"
                          className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                        <input
                          value={newReview.text}
                          onChange={(e) => setNewReview((p) => ({ ...p, text: e.target.value }))}
                          placeholder="Yorum metni"
                          className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                        <button
                          onClick={() => {
                            if (!newReview.author.trim() || !newReview.text.trim()) return;
                            persistReviews([
                              { id: String(Date.now()), rating: 5, ...newReview },
                              ...reviews,
                            ]);
                            setNewReview({ author: '', role: '', text: '' });
                            notify('Yorum eklendi.');
                          }}
                          className="rounded-xl bg-slate-900 text-white font-bold text-xs py-2"
                        >
                          + Yorum Ekle
                        </button>
                      </div>
                    </div>

                    {/* Quotes */}
                    <div className="space-y-2 pt-4 border-t border-slate-200">
                      <h4 className="font-extrabold text-sm text-slate-900">Motivasyon Sözleri</h4>
                      {quotes.map((q) => (
                        <div key={q.id} className="flex items-center justify-between gap-2 bg-slate-50 rounded-xl px-3 py-2 text-xs">
                          <span className="truncate">
                            “{q.text}” — <strong>{q.author}</strong>
                          </span>
                          <button
                            onClick={async () => {
                              await deleteMotivationQuote(q.id, quotes);
                              setQuotes((prev) => prev.filter((item) => item.id !== q.id));
                              notify('Söz silindi.');
                            }}
                            className="text-rose-600 font-bold shrink-0"
                          >
                            Sil
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB 6: AYARLAR */}
                {adminTab === 'ayarlar' && (
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Ad Soyad / Marka Başlığı</label>
                      <input
                        value={settings.teacherName}
                        onChange={(e) => setSettings((p) => ({ ...p, teacherName: e.target.value }))}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Alt Başlık</label>
                      <input
                        value={settings.brandSubtitle}
                        onChange={(e) => setSettings((p) => ({ ...p, brandSubtitle: e.target.value }))}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">WhatsApp Numarası (905XX...)</label>
                      <input
                        value={settings.whatsappNumber}
                        onChange={(e) => setSettings((p) => ({ ...p, whatsappNumber: e.target.value }))}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Profil Fotoğrafı URL</label>
                      <input
                        value={settings.profilePhotoUrl}
                        onChange={(e) => setSettings((p) => ({ ...p, profilePhotoUrl: e.target.value }))}
                        placeholder="https://..."
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Instagram Kullanıcı Adı</label>
                      <input
                        value={settings.instagramHandle}
                        onChange={(e) =>
                          setSettings((p) => ({
                            ...p,
                            instagramHandle: e.target.value.replace('@', ''),
                            instagramUrl: `https://instagram.com/${e.target.value.replace('@', '')}`,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Yönetici Paneli PIN Kodu</label>
                      <input
                        value={settings.adminPin}
                        onChange={(e) => setSettings((p) => ({ ...p, adminPin: e.target.value }))}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-600 mb-1">Hakkımda Metni</label>
                      <textarea
                        rows={3}
                        value={settings.aboutText}
                        onChange={(e) => setSettings((p) => ({ ...p, aboutText: e.target.value }))}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-600 mb-1">Ders Hakkında Metni</label>
                      <textarea
                        rows={3}
                        value={settings.lessonText}
                        onChange={(e) => setSettings((p) => ({ ...p, lessonText: e.target.value }))}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <button
                        onClick={() => persistSettings(settings)}
                        className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-6 py-3 text-sm transition"
                      >
                        Ayarları Kaydet
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

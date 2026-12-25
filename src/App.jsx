import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  Calendar,
  Check,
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
  HelpCircle,
  Instagram,
  Lock,
  LogOut,
  MessageCircle,
  Pencil,
  Play,
  Plus,
  Printer,
  Quote,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Moon,
  Star,
  Sun,
  Tablet,
  Timer,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  addMotivationQuote,
  createLessonRequest,
  deleteLessonRequest,
  deleteMotivationQuote,
  hasLocalCache,
  isSupabaseConfigured,
  loadAllSiteState,
  readLocal,
  saveStateKey,
  supabase,
  updateLessonRequestStatus,
} from './lib/supabase';
import {
  detectDeviceAndPwaState,
  fetchAdminNotificationCenterData,
  fetchUserNotifications,
  getSavedAdminSession,
  getSavedPortalSession,
  loginAdminOnServer,
  loginPortalOnServer,
  logoutPortalSessionSafely,
  notifyAdminNewLessonRequest,
  registerPwaServiceWorker,
  saveAdminSession,
  submitHomeworkCompletionToTeacher,
  triggerAutomaticNotificationFromAdmin,
} from './lib/pwaClient';
import InstallAppPrompt from './components/pwa/InstallAppPrompt';
import InstallGuidePage from './components/pwa/InstallGuidePage';
import PwaStatusBanners from './components/pwa/PwaStatusBanners';
import NotificationSettingsAndInbox from './components/pwa/NotificationSettingsAndInbox';
import AdminNotificationCenter from './components/pwa/AdminNotificationCenter';
import CurriculumProgressMap from './components/CurriculumProgressMap';
import LessonPackageTracker, { parseLessonDateObj } from './components/LessonPackageTracker';
import { BottomNav } from './components/BottomNav';
import CurriculumTopicPicker from './components/CurriculumTopicPicker';
import LevelProgressCard from './components/gamification/LevelProgressCard';
import TeacherXpAwardForm from './components/gamification/TeacherXpAwardForm';
import ExamCountdownCard from './components/portal/ExamCountdownCard';
import FocusPomodoroModal from './components/portal/FocusPomodoroModal';
import MistakeNotebook from './components/portal/MistakeNotebook';
import ThemeSwitcher, { applyAppTheme, readStoredTheme } from './components/ThemeSwitcher';
import DailyMathChallenge from './components/DailyMathChallenge';
import FormulaSheetModal from './components/portal/FormulaSheetModal';
import AskQuestionSection from './components/portal/AskQuestionSection';
import AdminQuestionInbox from './components/admin/AdminQuestionInbox';
import WorksheetGeneratorModal, {
  DEFAULT_QUESTION_POOL,
} from './components/admin/WorksheetGeneratorModal';
const DEFAULT_SETTINGS = {
  teacherName: 'Halil Şenlen',
  brandSubtitle: 'Matematik & Geometri Özel Ders',
  instagramHandle: 'halilhocamat_01',
  instagramUrl: 'https://instagram.com/halilhocamat_01',
  whatsappNumber: '905550000000',
  city: 'Adana (Yüz Yüze) & Türkiye Geneli Online',
  grades: '3, 4, 5, 6, 7, 8, 9, 10, 11 ve 12. Sınıflar',
  profilePhotoUrl: '',
  adminPin: '0101',
  aboutText:
    'Öğrencilere matematiği sevdirmek istiyorum. Öğrencilere onların bakış açısı ile yaklaşıp yeni nesil eğitim anlayışı ile verimli şekilde ders işleyip başarılı olmalarını sağlamak istiyorum. Derslerde teknolojiden faydalanıp en kısa sürede en çok verimi sağlamak istiyorum. Öğrencilerin başarısını artırmak beni mutlu ediyor. Bu işi severek yapıyorum.',
  lessonText:
    'Derslerimi tablet aracılığı ile yayınevlerinin mobil kütüphaneleri ile işliyorum. Böylelikle ücretsiz şekilde birçok yayınevinden farklı soru tipleri ile her soruya hazırlıklı olmanızı sağlıyorum. Öğrenciye özel çalışma yapıyorum. Matematik ve geometri alanında özel ders veriyorum. Matematiğin zor olmadığını görmenizi istiyorum. Benimle tanış, matematikle yeniden tanış!',
};

const DEFAULT_VIDEOS = [
  {
    id: 'reel-1',
    title: 'Derslerden Kesit #1',
    subtitle: 'Mantığını kavrayarak yeni nesil soru çözümü',
    tag: 'Instagram Reels',
    url: 'https://www.instagram.com/reel/DMfzFzQCcPo/?avpt=Nzlnd2V1MXl3cmt6',
  },
  {
    id: 'reel-2',
    title: 'Derslerden Kesit #2',
    subtitle: 'Tablet üzerinden akıcı ve görsel anlatım',
    tag: 'Instagram Reels',
    url: 'https://www.instagram.com/reel/DbdrxpRinOg/?fqnt=NTFsa3A4YmxpaGti',
  },
];

const DEFAULT_SCHEDULE = [
  {
    day: 'Pazartesi',
    slots: [
      { id: 'pzt-1530', time: '15:30 – 17:00', status: 'musait' },
      { id: 'pzt-1800', time: '18:00 – 20:00', status: 'dolu' },
      { id: 'pzt-2030', time: '20:30 – 22:00', status: 'dolu' },
    ],
  },
  {
    day: 'Salı',
    slots: [
      { id: 'sal-1400', time: '14:00 – 15:30', status: 'musait' },
      { id: 'sal-1600', time: '16:00 – 17:30', status: 'musait' },
      { id: 'sal-1800', time: '18:00 – 20:00', status: 'dolu' },
      { id: 'sal-2030', time: '20:30 – 22:00', status: 'musait' },
    ],
  },
  {
    day: 'Çarşamba',
    slots: [
      { id: 'car-1530', time: '15:30 – 17:00', status: 'musait' },
      { id: 'car-1730', time: '17:30 – 19:30', status: 'dolu' },
      { id: 'car-2000', time: '20:00 – 22:00', status: 'dolu' },
    ],
  },
  {
    day: 'Perşembe',
    slots: [
      { id: 'per-1800', time: '18:00 – 20:00', status: 'dolu' },
      { id: 'per-2000', time: '20:00 – 21:30', status: 'dolu' },
    ],
  },
  {
    day: 'Cuma',
    slots: [
      { id: 'cum-1400', time: '14:00 – 15:30', status: 'musait' },
      { id: 'cum-1600', time: '16:00 – 18:00', status: 'dolu' },
      { id: 'cum-1800', time: '18:00 – 20:00', status: 'dolu' },
      { id: 'cum-2030', time: '20:30 – 22:00', status: 'musait' },
    ],
  },
  {
    day: 'Cumartesi',
    slots: [
      { id: 'cmt-1000', time: '10:00 – 11:30', status: 'musait' },
      { id: 'cmt-1200', time: '12:00 – 13:30', status: 'dolu' },
      { id: 'cmt-1400', time: '14:00 – 15:30', status: 'musait' },
      { id: 'cmt-1600', time: '16:00 – 17:30', status: 'musait' },
      { id: 'cmt-1800', time: '18:00 – 19:30', status: 'musait' },
      { id: 'cmt-2000', time: '20:00 – 21:30', status: 'musait' },
    ],
  },
  {
    day: 'Pazar',
    slots: [
      { id: 'paz-1000', time: '10:00 – 11:30', status: 'musait' },
      { id: 'paz-1200', time: '12:00 – 13:30', status: 'musait' },
      { id: 'paz-1400', time: '14:00 – 15:30', status: 'musait' },
      { id: 'paz-1600', time: '16:00 – 17:30', status: 'musait' },
      { id: 'paz-1800', time: '18:00 – 19:30', status: 'musait' },
      { id: 'paz-2000', time: '20:00 – 21:30', status: 'musait' },
    ],
  },
];

const DAY_SHORT_LABELS = {
  Pazartesi: 'Pzt',
  Salı: 'Sal',
  Çarşamba: 'Çar',
  Perşembe: 'Per',
  Cuma: 'Cum',
  Cumartesi: 'Cmt',
  Pazar: 'Paz',
};

function getTodayTurkishDayName() {
  try {
    const wd = new Intl.DateTimeFormat('tr-TR', {
      timeZone: 'Europe/Istanbul',
      weekday: 'long',
    }).format(new Date());
    return wd ? wd.charAt(0).toLocaleUpperCase('tr-TR') + wd.slice(1) : 'Pazartesi';
  } catch {
    return 'Pazartesi';
  }
}

function splitSlotTime(timeStr) {
  const raw = String(timeStr || '').trim();
  const parts = raw.split(/\s*[-–]\s*/);
  if (parts.length >= 2 && parts[0] && parts[1]) {
    return { start: parts[0], end: parts[1], hasRange: true };
  }
  return { start: raw, end: '', hasRange: false };
}

function normalizeTimePart(part) {
  const m = String(part || '').trim().match(/^(\d{1,2})[:.](\d{2})$/);
  if (!m) return String(part || '').trim();
  return `${m[1].padStart(2, '0')}:${m[2]}`;
}

function normalizeSlotTime(timeStr) {
  const { start, end, hasRange } = splitSlotTime(timeStr);
  if (hasRange) {
    return `${normalizeTimePart(start)} – ${normalizeTimePart(end)}`;
  }
  return normalizeTimePart(start);
}

function slotStartMinutes(timeStr) {
  const { start } = splitSlotTime(timeStr);
  const m = String(start || '').trim().match(/^(\d{1,2})[:.](\d{2})$/);
  if (!m) return 24 * 60;
  return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
}

function normalizeAndSortSchedule(scheduleList) {
  if (!Array.isArray(scheduleList)) return [];
  return scheduleList.map((dayObj) => ({
    ...dayObj,
    slots: Array.isArray(dayObj?.slots)
      ? [...dayObj.slots]
          .map((slot) => ({
            ...slot,
            time: normalizeSlotTime(slot.time),
          }))
          .sort((a, b) => slotStartMinutes(a.time) - slotStartMinutes(b.time))
      : [],
  }));
}

const DEFAULT_QUOTES = [
  {
    id: 'q1',
    text: 'Matematik zor değildir; doğru bakış açısıyla tanışmayı bekleyen bir mantık oyunudur.',
    author: 'Halil Şenlen',
  },
  {
    id: 'q2',
    text: 'Bir soruyu ezberlemek günü kurtarır, mantığını anlamak tüm sınavları kazandırır.',
    author: 'Halil Şenlen',
  },
  {
    id: 'q3',
    text: 'Başarı, her gün atılan küçük ama istikrarlı adımların toplamıdır.',
    author: 'Eğitim Notu',
  },
  {
    id: 'q4',
    text: 'Her yanlış soru, sınavda yapacağın doğruya açılan en değerli ipucudur.',
    author: 'Halil Şenlen',
  },
];

const DEFAULT_STUDENTS = [];

const DEFAULT_REVIEWS = [
  {
    id: 'r1',
    author: 'Ayşe K.',
    role: '8. Sınıf Velisi • Adana',
    rating: 5,
    text: 'Oğlum matematiğe karşı tamamen ön yargılıydı. Halil Hocamızın tablet üzerinden farklı yayınlardan soru çözmesi ve sakin, anlaşılır anlatımı sayesinde hem dersleri sevmeye başladı hem de deneme netleri kısa sürede yükseldi.',
  },
  {
    id: 'r2',
    author: 'Murat D.',
    role: '7. Sınıf Velisi • Adana',
    rating: 5,
    text: 'Her dersten sonra ne işlendiğini ve ödev durumunu düzenli olarak takip edebilmek veli olarak çok güven veriyor. Ekstra kitap masrafı çıkmadan farklı kaynakları görmesi büyük avantaj.',
  },
  {
    id: 'r3',
    author: 'Zeynep T.',
    role: '9. Sınıf Öğrencisi • Online',
    rating: 5,
    text: 'Online derste tablet ekranı o kadar net ve düzenli ki yüz yüze gibi verim alıyorum. Formülleri ezberletmek yerine mantığını gösterdiği için sınavda hiç panik yapmıyorum.',
  },
];

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Tanışma & Seviye Tespiti',
    desc: 'Öğrencinin mevcut matematik temelini, okul müfredatındaki yerini ve öğrenme stilini analiz ediyoruz.',
  },
  {
    step: '02',
    title: 'Öğrenciye Özel Çalışma Planı',
    desc: 'Herkese aynı kalıp yerine; hedefe (yazılı, LGS, temel güçlendirme) göre kişiselleştirilmiş haftalık rota çıkarıyoruz.',
  },
  {
    step: '03',
    title: 'Tablet & Mobil Kütüphane ile Ders',
    desc: 'Farklı yayınevlerinin mobil kütüphanelerinden zengin ve yeni nesil soru tipleriyle akıcı, görsel dersler işliyoruz.',
  },
  {
    step: '04',
    title: 'Ödev & Canlı Veli Takibi',
    desc: 'İşlenen konular, ödev durumu ve sınav/deneme gelişimi düzenli olarak Veli Takip Ekranı üzerinden paylaşılır.',
  },
];

const PRINCIPLES = [
  {
    title: '24 Saat İptal & Telafi Kuralı',
    desc: 'Ders iptali veya saat değişikliği taleplerinin en az 24 saat önceden bildirilmesi gerekir. Zamanında bildirilen dersler için ortak uygun saatte mutlaka telafi yapılır.',
  },
  {
    title: 'Düzenli Ödev & Kaynak Takibi',
    desc: 'Verilen ödevler bir sonraki dersten önce kontrol edilir; yapılamayan soruların mantığı derste birlikte çözümlenerek eksik bırakılmaz.',
  },
  {
    title: 'Şeffaf Veli Geri Bildirimi',
    desc: 'Veliler, öğrencilerine özel erişim koduyla işlenen konuları, ödev durumunu ve puan/net gelişimini diledikleri zaman telefonlarından inceleyebilir.',
  },
  {
    title: 'Disiplinli & Motive Edici İlerleme',
    desc: 'Öğrenciyi baskılamadan, küçük başarıları görünür kılarak özgüven kazandıran ve sürdürülebilir çalışma alışkanlığı oluşturan bir yaklaşım benimsenir.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Dersler yüz yüze mi yoksa online mı işleniyor?',
    a: 'Adana içinde yüz yüze birebir ders, Türkiye’nin her yerinden öğrenciler için ise tablet ekran paylaşımlı yüksek verimli online ders seçenekleri mevcuttur.',
  },
  {
    q: 'Ekstra çok fazla kaynak kitap almamız gerekiyor mu?',
    a: 'Derslerde yayınevlerinin mobil kütüphaneleri üzerinden farklı soru tipleriyle detaylı soru çözümü yapıyoruz. Ancak öğrencinin öğrendiklerini unutmaması, kalıcı tekrar yapması ve konuyu pekiştirmesi için seviyesine uygun ekstra kaynak kitap aldırılıp düzenli ödevlendirme yapıyoruz.',
  },
  {
    q: 'Veli Takip Ekranı nasıl çalışıyor?',
    a: 'Derse başlayan her öğrencimize özel bir erişim kodu (ör. KEREM-8A) tanımlanır. Veliler bu kodla siteye girerek işlenen konuları, ödev durumunu, gelişim grafiğini ve haftalık değerlendirme notumu anlık görebilir.',
  },
  {
    q: 'Hangi sınıflara ve alanlara ders veriyorsunuz?',
    a: '3, 4, 5, 6, 7, 8, 9, 10, 11 ve 12. sınıflar için Matematik ve Geometri alanlarında; okul yazılılarına hazırlık, temel eksik giderme, LGS ve YKS odaklı birebir dersler veriyorum.',
  },
  {
    q: 'Ders süresi ve haftalık sıklık nasıl belirleniyor?',
    a: 'Öğrencinin seviyesi ve hedefine göre ilk görüşmede karar veriyoruz. Seviyeye göre haftalık 4 saatlik planı konu anlatımı ve soru çözümü dengesiyle (Temel: 3 saat konu + 1 saat soru, Orta: 2 saat konu + 2 saat soru, İleri: 1 saat konu + 3 saat soru) şekillendiriyoruz.',
  },
];

const DEFAULT_RESOURCES = [
  {
    id: 'pdf-8-yazili',
    grade: '8. Sınıf',
    category: 'Yazılıya Hazırlık',
    title: '8. Sınıf 1. Dönem 2. Yazılı Hazırlık Föyü',
    desc: 'MEB örnek senaryolarına uyumlu, yeni nesil ve açık uçlu yazılı soruları.',
    url: 'https://instagram.com/halilhocamat_01',
  },
  {
    id: 'pdf-7-yazili',
    grade: '7. Sınıf',
    category: 'Yazılıya Hazırlık',
    title: '7. Sınıf Matematik Yazılı Çalışma Föyü',
    desc: 'Rasyonel sayılar ve cebirsel ifadeler odaklı tekrar ve yazılı provası.',
    url: 'https://instagram.com/halilhocamat_01',
  },
  {
    id: 'pdf-6-yazili',
    grade: '6. Sınıf',
    category: 'Konu & Soru Föyü',
    title: '6. Sınıf Matematik Yazılıya Hazırlık PDF',
    desc: 'Kazanım temelli özet notlar ve yazılıda çıkabilecek soru tipleri.',
    url: 'https://instagram.com/halilhocamat_01',
  },
];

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
  const normalizeRoutePath = (rawPath) =>
    String(rawPath || '/')
      .toLowerCase()
      .replace(/\/+$/, '') || '/';

  const detectInitialView = (isPop = false) => {
    const path = normalizeRoutePath(window.location.pathname);
    const hash = window.location.hash.toLowerCase();
    if (path === '/kurulum' || hash === '#kurulum') return 'install';
    if (path === '/link' || path === '/bio' || hash === '#link' || hash === '#bio') return 'bio';
    if (path === '/veli' || hash === '#veli') return 'portal';
    // Kurulu uygulamadan (standalone) ilk kez ana adresten girildiyse doğrudan giriş ekranını aç
    if (!isPop && path === '/' && detectDeviceAndPwaState().isStandalone) {
      return 'portal';
    }
    return 'home';
  };

  const detectHomeTabFromUrl = () => {
    const valid = ['kesfet', 'takvim', 'kaynaklar', 'analiz', 'hakkimda'];
    try {
      const params = new URLSearchParams(window.location.search);
      const qTab = String(params.get('tab') || '').toLowerCase();
      if (valid.includes(qTab)) return qTab;
    } catch {
      // ignore
    }
    const hash = window.location.hash.toLowerCase();
    if (hash === '#takvim') return 'takvim';
    if (hash === '#kaynaklar' || hash === '#kesitler') return 'kaynaklar';
    if (hash === '#sihirbaz' || hash === '#analiz') return 'analiz';
    if (hash === '#hakkimda' || hash === '#ilkeler') return 'hakkimda';
    return 'kesfet';
  };

  const [view, setView] = useState(() => detectInitialView(false));
  const [homeTab, setHomeTab] = useState(() => detectHomeTabFromUrl());
  const [homeTabHistory, setHomeTabHistory] = useState([]);
  const [portalTabHistory, setPortalTabHistory] = useState([]);
  const [adminTabHistory, setAdminTabHistory] = useState([]);
  const [resourcesSubTab, setResourcesSubTab] = useState(() =>
    window.location.hash.toLowerCase() === '#kesitler' ? 'kesitler' : 'pdf'
  );
  const [swUpdateAvailable, setSwUpdateAvailable] = useState(false);
  const [showPomodoro, setShowPomodoro] = useState(false);
  const [showKvkkModal, setShowKvkkModal] = useState(false);
  const [appTheme, setAppTheme] = useState(() => readStoredTheme());

  useEffect(() => {
    applyAppTheme(appTheme);
  }, [appTheme]);
  const [loading, setLoading] = useState(true);
  const [hasScheduleSnapshot, setHasScheduleSnapshot] = useState(
    () => !isSupabaseConfigured
  );
  const [cloudConnected, setCloudConnected] = useState(false);
  const [toast, setToast] = useState(null);

  // Live synced state
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...(readLocal('settings', null) || {}),
  }));
  const [schedule, setSchedule] = useState(() =>
    normalizeAndSortSchedule(readLocal('schedule', DEFAULT_SCHEDULE))
  );
  const [students, setStudents] = useState(DEFAULT_STUDENTS);
  const [videos, setVideos] = useState(() => readLocal('videos', DEFAULT_VIDEOS));
  const [reviews, setReviews] = useState(() => readLocal('reviews', DEFAULT_REVIEWS));
  const [quotes, setQuotes] = useState(DEFAULT_QUOTES);
  const [resources, setResources] = useState(DEFAULT_RESOURCES);
  const [requests, setRequests] = useState([]);
  const [questionPool, setQuestionPool] = useState(() =>
    readLocal('question_pool', DEFAULT_QUESTION_POOL)
  );
  const [showWorksheetGenerator, setShowWorksheetGenerator] = useState(false);
  const [worksheetStudentOverride, setWorksheetStudentOverride] = useState(null);
  const [showFormulaSheet, setShowFormulaSheet] = useState(false);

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

  // Student & Parent Portal + PWA Sessions
  const [portalSession, setPortalSession] = useState(() => getSavedPortalSession());
  const [portalRole, setPortalRole] = useState(() => getSavedPortalSession()?.user?.role || 'parent');
  const [portalAuthLoading, setPortalAuthLoading] = useState(false);
  const [studentCodeInput, setStudentCodeInput] = useState(
    () => getSavedPortalSession()?.user?.studentCode || ''
  );
  const [activeStudentCode, setActiveStudentCode] = useState(
    () => getSavedPortalSession()?.user?.studentCode || ''
  );
  const [portalError, setPortalError] = useState('');
  const [portalHomeworkFilter, setPortalHomeworkFilter] = useState('active');
  const [portalTopicFilter, setPortalTopicFilter] = useState('all');
  const [portalNavTab, setPortalNavTab] = useState('summary');
  const [portalUnreadCount, setPortalUnreadCount] = useState(0);
  const [parentKnownCodes, setParentKnownCodes] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('hh_parent_known_codes_v1') || '[]');
      const current = getSavedPortalSession()?.user?.studentCode;
      const merged = Array.isArray(saved) ? [...saved] : [];
      if (current && !merged.includes(current.toUpperCase())) merged.push(current.toUpperCase());
      return merged;
    } catch {
      return [];
    }
  });
  const [mySubmittedRequestIds, setMySubmittedRequestIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('hh_my_lesson_req_ids_v1') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [showPortalCodeSwitcher, setShowPortalCodeSwitcher] = useState(false);
  const [submittingHwId, setSubmittingHwId] = useState(null);
  const [studentHwNoteDraft, setStudentHwNoteDraft] = useState('');
  const [hwSubmitBusy, setHwSubmitBusy] = useState(false);

  // Teacher Admin Panel + Server-Verified Admin Session
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminSession, setAdminSession] = useState(() => getSavedAdminSession());
  const [adminAuthenticated, setAdminAuthenticated] = useState(() => Boolean(getSavedAdminSession()));
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [adminServerError, setAdminServerError] = useState('');
  const [adminTab, setAdminTab] = useState('talepler');

  // PWA UI states
  const [openInstallModal, setOpenInstallModal] = useState(false);
  const [pushRefreshTick, setPushRefreshTick] = useState(0);
  const [isStandaloneApp, setIsStandaloneApp] = useState(
    () => detectDeviceAndPwaState().isStandalone
  );
  const [deviceInfo, setDeviceInfo] = useState(() => detectDeviceAndPwaState());
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);

  useEffect(() => {
    setDeviceInfo(detectDeviceAndPwaState());
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const onInstalled = () => {
      setDeferredInstallPrompt(null);
      setIsStandaloneApp(true);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const triggerNativeInstallPrompt = async () => {
    if (!deferredInstallPrompt) return false;
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice.catch(() => ({ outcome: 'dismissed' }));
    if (choice?.outcome === 'accepted') {
      setDeferredInstallPrompt(null);
      return true;
    }
    return false;
  };

  const handleSmartInstallClick = async () => {
    const d = detectDeviceAndPwaState();
    setDeviceInfo(d);
    if (d.isAndroid) {
      if (deferredInstallPrompt) {
        await triggerNativeInstallPrompt();
        return;
      }
      setOpenInstallModal('android');
      return;
    }
    if (d.isIOS) {
      setOpenInstallModal('ios');
      return;
    }
    if (deferredInstallPrompt) {
      await triggerNativeInstallPrompt();
      return;
    }
    setOpenInstallModal('ios');
  };

  // Weekly Calendar UI states
  const todayTurkishDay = useMemo(() => getTodayTurkishDayName(), []);
  const [calendarViewMode, setCalendarViewMode] = useState('week');
  const [selectedCalendarDay, setSelectedCalendarDay] = useState(() => getTodayTurkishDayName());
  const [adminCalendarView, setAdminCalendarView] = useState('week');

  // Admin creation & edit forms
  const [newSlotDay, setNewSlotDay] = useState('Pazartesi');
  const [newSlotTime, setNewSlotTime] = useState('');
  const [newVideo, setNewVideo] = useState({ title: '', subtitle: '', url: '' });
  const [newReview, setNewReview] = useState({ author: '', role: '', text: '' });
  const [showPublicReviewForm, setShowPublicReviewForm] = useState(false);
  const [publicReviewForm, setPublicReviewForm] = useState({ author: '', role: '', rating: 5, text: '' });
  const [publicReviewSent, setPublicReviewSent] = useState(false);
  const [newResource, setNewResource] = useState({
    grade: '8. Sınıf',
    category: 'Yazılıya Hazırlık',
    title: '',
    desc: '',
    url: '',
  });
  const [sendResourceAnnouncement, setSendResourceAnnouncement] = useState(true);
  const [editingStudentCode, setEditingStudentCode] = useState('');
  const [newStudentForm, setNewStudentForm] = useState({ code: '', name: '', grade: '', target: '' });
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [studentModule, setStudentModule] = useState(null);
  const [xpRefreshKey, setXpRefreshKey] = useState(0);
  const [adminMoreOpen, setAdminMoreOpen] = useState(false);
  const [newTopicDate, setNewTopicDate] = useState('');
  const [newHwTitle, setNewHwTitle] = useState('');

  // Planned Lesson + 30-min reminder form
  const [newLessonDate, setNewLessonDate] = useState('');
  const [newLessonTime, setNewLessonTime] = useState('');
  const [newLessonTitle, setNewLessonTitle] = useState('');

  // Inline edit state for topics & homeworks
  const [editingTopicId, setEditingTopicId] = useState(null);
  const [topicDraft, setTopicDraft] = useState({ date: '', title: '', status: 'Tamamlandı' });

  const [editingHwId, setEditingHwId] = useState(null);
  const [hwDraft, setHwDraft] = useState({ title: '', status: 'Devam Ediyor' });

  const [newScoreLabel, setNewScoreLabel] = useState('');
  const [newScoreValue, setNewScoreValue] = useState('');

  const [studentPushMap, setStudentPushMap] = useState({});
  const [summaryPushBusy, setSummaryPushBusy] = useState(false);

  const refreshStudentPushMap = async (tokenOverride) => {
    const tk = tokenOverride || adminSession?.token;
    if (!tk) return;
    try {
      const res = await fetchAdminNotificationCenterData(tk);
      if (res?.subscriberStats?.perStudentDevices) {
        setStudentPushMap(res.subscriberStats.perStudentDevices);
      }
    } catch {
      // Sessizce geç
    }
  };

  useEffect(() => {
    if (showAdminModal && adminTab === 'ogrenciler' && adminSession?.token) {
      refreshStudentPushMap(adminSession.token);
    }
  }, [showAdminModal, adminTab, adminSession?.token, editingStudentCode]);

  const notify = (text, tone = 'success') => {
    setToast({ text, tone });
    setTimeout(() => setToast(null), 4000);
  };

  const selectHomeTab = (tab, opts = {}) => {
    const cleanTab = ['kesfet', 'takvim', 'kaynaklar', 'analiz', 'hakkimda'].includes(tab)
      ? tab
      : 'kesfet';
    if (!opts.skipHistory && cleanTab !== homeTab) {
      setHomeTabHistory((prev) => [...prev.slice(-15), homeTab]);
    }
    setView('home');
    setHomeTab(cleanTab);
    if (opts.resourcesSubTab) {
      setResourcesSubTab(opts.resourcesSubTab);
    }
    const targetPath = cleanTab === 'kesfet' ? '/' : `/?tab=${cleanTab}`;
    try {
      window.history.pushState({ homeTab: cleanTab }, '', targetPath);
    } catch {
      // ignore
    }
    requestAnimationFrame(() => {
      document.getElementById('home-scroll')?.scrollTo({ top: 0 });
    });
  };

  const goBackHomeTab = () => {
    if (homeTabHistory.length > 0) {
      const prevTab = homeTabHistory[homeTabHistory.length - 1];
      setHomeTabHistory((prev) => prev.slice(0, -1));
      selectHomeTab(prevTab, { skipHistory: true });
      return;
    }
    if (homeTab !== 'kesfet') {
      selectHomeTab('kesfet', { skipHistory: true });
    }
  };

  const handleActionUrlNavigation = (actionUrl) => {
    if (!actionUrl) return;
    const raw = String(actionUrl).trim();
    if (raw.startsWith('http://') || raw.startsWith('https://')) {
      window.open(raw, '_blank', 'noopener,noreferrer');
      return;
    }
    const lower = raw.toLowerCase();
    if (lower.startsWith('/kurulum') || lower === '#kurulum') {
      navigateView('install');
    } else if (lower.startsWith('/veli') || lower === '#veli') {
      navigateView('portal');
    } else if (lower.startsWith('/link') || lower === '#link') {
      navigateView('bio');
    } else if (lower.startsWith('/yonetim') || lower === '#yonetim') {
      navigateView('home');
      setShowAdminModal(true);
    } else if (lower.includes('#takvim') || lower.includes('tab=takvim')) {
      selectHomeTab('takvim');
    } else if (lower.includes('#kesitler')) {
      selectHomeTab('kaynaklar', { resourcesSubTab: 'kesitler' });
    } else if (lower.includes('#kaynaklar') || lower.includes('tab=kaynaklar')) {
      selectHomeTab('kaynaklar', { resourcesSubTab: 'pdf' });
    } else if (lower.includes('#sihirbaz') || lower.includes('tab=analiz')) {
      selectHomeTab('analiz');
    } else if (lower.includes('#hakkimda') || lower.includes('#ilkeler') || lower.includes('tab=hakkimda')) {
      selectHomeTab('hakkimda');
    } else {
      selectHomeTab('kesfet');
    }
  };

  const goAdminTab = (id, opts = {}) => {
    setAdminMoreOpen(false);
    setStudentModule(null);
    if (id !== adminTab) {
      if (!opts.skipHistory) {
        setAdminTabHistory((prev) => [...prev.slice(-15), adminTab]);
      }
      try {
        window.history.pushState({ adminOpen: true, adminTab: id }, '', window.location.pathname + window.location.search);
      } catch {
        // geçmiş API'si yoksa sekme yine değişir
      }
    }
    setAdminTab(id);
    document.getElementById('admin-scroll')?.scrollTo({ top: 0 });
  };

  const goBackAdminTab = () => {
    if (studentModule) {
      setStudentModule(null);
      return;
    }
    if (adminTabHistory.length > 0) {
      const prevTab = adminTabHistory[adminTabHistory.length - 1];
      setAdminTabHistory((prev) => prev.slice(0, -1));
      goAdminTab(prevTab, { skipHistory: true });
      return;
    }
    if (adminTab !== 'talepler') {
      goAdminTab('talepler', { skipHistory: true });
    }
  };

  useEffect(() => {
    if (!showAdminModal) {
      setAdminMoreOpen(false);
      setStudentModule(null);
      return undefined;
    }
    try {
      window.history.pushState({ adminOpen: true, adminTab: 'talepler' }, '', window.location.pathname + window.location.search);
    } catch {
      // yoksay
    }
    const onPop = (e) => {
      if (e.state?.adminOpen) setAdminTab(e.state.adminTab || 'talepler');
      else setShowAdminModal(false);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [showAdminModal]);

  const handlePickCurriculumTopic = async ({ track, theme, outcome, title }) => {
    const target = students.find((s) => s.code === editingStudentCode);
    if (!target) return;
    const topicId = String(Date.now());
    const topicDate = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' });
    const nextStudents = await updateCurrentStudent(
      (s) => {
        const prev = s.curriculumProgress || { themes: {}, outcomes: {} };
        const outcomes = { ...(prev.outcomes || {}) };
        const themes = { ...(prev.themes || {}) };
        if (outcome) {
          outcomes[outcome.outcomeKey] = true;
          if (themes[theme.themeKey] !== 'completed') themes[theme.themeKey] = 'in_progress';
        } else {
          for (const oc of theme.outcomes) outcomes[oc.outcomeKey] = true;
          themes[theme.themeKey] = 'completed';
        }
        return {
          ...s,
          curriculumTrack: track?.trackKey || s.curriculumTrack,
          curriculumProgress: { themes, outcomes },
          topics: [
            {
              id: topicId,
              date: topicDate,
              title,
              status: 'Tamamlandı',
              curriculumThemeKey: theme.themeKey,
              curriculumOutcomeKey: outcome?.outcomeKey || null,
            },
            ...(s.topics || []),
          ],
        };
      },
      { silent: true }
    );
    if (adminSession?.token) {
      const res = await triggerAutomaticNotificationFromAdmin(adminSession.token, {
        eventType: 'new_topic',
        studentCode: target.code,
        studentName: target.name,
        topicId,
        topicTitle: title,
        topicDate,
        topicStatus: 'Tamamlandı',
        clientHints: { students: nextStudents },
      });
      if (res?.ok) notifyParentPushResult('İşlenen konu eklendi', res.parentRes, target.name);
      else notify('Konu kaydedildi.');
    } else {
      notify('Konu kaydedildi.');
    }
  };

  const handlePortalTabChange = (tab, opts = {}) => {
    if (tab !== portalNavTab) {
      if (!opts.skipHistory) {
        setPortalTabHistory((prev) => [...prev.slice(-15), portalNavTab]);
      }
      try {
        window.history.pushState({ portalTab: tab }, '', window.location.pathname + window.location.search);
      } catch {
        // history API kullanılamıyorsa sekme yine de değişir
      }
    }
    setPortalNavTab(tab);
    document.getElementById('portal-scroll')?.scrollTo({ top: 0 });
  };

  const goBackPortalTab = () => {
    if (portalTabHistory.length > 0) {
      const prevTab = portalTabHistory[portalTabHistory.length - 1];
      setPortalTabHistory((prev) => prev.slice(0, -1));
      handlePortalTabChange(prevTab, { skipHistory: true });
      return;
    }
    if (portalNavTab !== 'summary') {
      handlePortalTabChange('summary', { skipHistory: true });
      return;
    }
    navigateView('home');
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
    setSchedule(normalizeAndSortSchedule(res.schedule));
    setHasScheduleSnapshot(true);
    setStudents(Array.isArray(res.students) ? res.students : []);
    setVideos(
      Array.isArray(res.videos) && res.videos.length > 0 ? res.videos : DEFAULT_VIDEOS
    );
    setReviews(res.reviews);
    setQuotes(res.quotes);
    setRequests(res.requests);
    setCloudConnected(res.cloudConnected);

    try {
      if (supabase) {
        const { data: rowsData } = await supabase
          .from('site_state')
          .select('key, value')
          .in('key', ['resources', 'question_pool']);
        for (const row of rowsData || []) {
          if (row.key === 'resources' && Array.isArray(row.value)) {
            setResources(row.value);
          }
          if (row.key === 'question_pool' && Array.isArray(row.value)) {
            setQuestionPool(row.value);
          }
        }
      } else {
        const saved = localStorage.getItem('halilhocamat_resources');
        if (saved) setResources(JSON.parse(saved));
        const savedPool = readLocal('question_pool', null);
        if (Array.isArray(savedPool)) setQuestionPool(savedPool);
      }
    } catch {
      // Fallback silently
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchLatest();
    setIsStandaloneApp(detectDeviceAndPwaState().isStandalone);

    registerPwaServiceWorker({
      onPushReceived: () => {
        setPushRefreshTick((t) => t + 1);
      },
      onNotificationClick: (data) => {
        setPushRefreshTick((t) => t + 1);
        if (data?.url) {
          handleActionUrlNavigation(data.url);
        }
      },
      onUpdateAvailable: () => {
        setSwUpdateAvailable(true);
      },
    });

    const onHashOrPop = (ev) => {
      setView(detectInitialView(true));
      setHomeTab(ev?.state?.homeTab || detectHomeTabFromUrl());
      setPortalNavTab(ev?.state?.portalTab || 'summary');
    };
    window.addEventListener('hashchange', onHashOrPop);
    window.addEventListener('popstate', onHashOrPop);

    if (
      normalizeRoutePath(window.location.pathname) === '/yonetim' ||
      window.location.hash.toLowerCase() === '#yonetim'
    ) {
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
    if (nextView === 'install') {
      window.history.pushState({}, '', '/kurulum');
    } else if (nextView === 'bio') {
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
    () => {
      // Doğrulanmış portal oturumu yoksa öğrenci verisi gösterilmez.
      const sessionCode = String(portalSession?.user?.studentCode || '').toUpperCase();
      if (!portalSession?.token || !sessionCode || sessionCode !== String(activeStudentCode || '').toUpperCase()) {
        return null;
      }
      return students.find((s) => s.code.toUpperCase() === sessionCode) || null;
    },
    [students, activeStudentCode, portalSession]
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

  useEffect(() => {
    if (!portalSession?.token) {
      setPortalUnreadCount(0);
      return;
    }
    let alive = true;
    fetchUserNotifications(portalSession.token)
      .then((res) => {
        if (alive && typeof res?.unreadCount === 'number') {
          setPortalUnreadCount(res.unreadCount);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [portalSession?.token, pushRefreshTick]);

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
      setMySubmittedRequestIds((prev) => {
        const next = [res.item.id, ...prev.filter((id) => id !== res.item.id)].slice(0, 30);
        try {
          localStorage.setItem('hh_my_lesson_req_ids_v1', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    }
    setBookingSuccess(payload);
    notify('Talebiniz kaydedildi! WhatsApp üzerinden hemen bilgi alabilirsiniz.');

    notifyAdminNewLessonRequest({
      requestId: res.item?.id || '',
      parentName: payload.parentName,
      grade: payload.grade,
      day: payload.day,
      timeSlot: payload.timeSlot,
      lessonType: payload.lessonType,
    });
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

  const handlePortalLookup = async (codeToCheck, roleOverride = null) => {
    const clean = (codeToCheck ?? studentCodeInput).trim().toUpperCase();
    const targetRole = roleOverride || portalRole;
    if (!clean) {
      setPortalError('Lütfen öğrenci erişim kodunu girin.');
      return;
    }

    const found = students.find((s) => s.code.toUpperCase() === clean);
    if (!found) {
      setPortalError('Bu koda ait öğrenci kaydı bulunamadı. Lütfen öğretmeninizin verdiği kodu kontrol edin.');
      return;
    }

    setPortalError('');
    setStudentCodeInput(found.code);
    setPortalAuthLoading(true);

    try {
      const sessionObj = await loginPortalOnServer({
        role: targetRole,
        studentCode: found.code,
        studentsHint: students,
      });
      setPortalSession(sessionObj);
      setActiveStudentCode(found.code);
      setPortalNavTab('summary');
      setParentKnownCodes((prev) => {
        const up = String(found.code || '').toUpperCase();
        if (!up || prev.includes(up)) return prev;
        const next = [...prev, up];
        try {
          localStorage.setItem('hh_parent_known_codes_v1', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      setPushRefreshTick((t) => t + 1);
    } catch {
      setPortalSession(null);
      setActiveStudentCode('');
      setPortalError('Giriş doğrulanamadı. Kodu kontrol edip tekrar deneyin.');
    } finally {
      setPortalAuthLoading(false);
    }
  };

  const handlePortalLogout = async () => {
    await logoutPortalSessionSafely();
    setPortalSession(null);
    setActiveStudentCode('');
    setStudentCodeInput('');
    setPortalNavTab('summary');
    notify('Oturum kapatıldı ve cihaz bildirim eşleşmesi güvenli şekilde ayrıldı.');
  };

  const handleStudentSubmitHomework = async (hw) => {
    if (!activeStudent || !hw?.id || hwSubmitBusy) return;
    setHwSubmitBusy(true);
    try {
      let tokenToUse = portalSession?.token;
      const sessionCode = String(portalSession?.user?.studentCode || '').toUpperCase();
      if (!tokenToUse || sessionCode !== String(activeStudent.code).toUpperCase()) {
        const freshSession = await loginPortalOnServer({
          role: portalRole,
          studentCode: activeStudent.code,
          studentsHint: students,
        });
        setPortalSession(freshSession);
        tokenToUse = freshSession?.token;
      }

      const res = await submitHomeworkCompletionToTeacher(tokenToUse, {
        studentCode: activeStudent.code,
        homeworkId: hw.id,
        studentNote: studentHwNoteDraft.trim(),
        clientHints: { students },
      });

      if (Array.isArray(res?.students)) {
        setStudents(res.students);
      } else {
        setStudents((prev) =>
          prev.map((st) =>
            st.code === activeStudent.code
              ? {
                  ...st,
                  homeworks: (st.homeworks || []).map((item) =>
                    item.id === hw.id
                      ? {
                          ...item,
                          status: item.status === 'Tamamlandı' ? 'Tamamlandı' : 'Devam Ediyor',
                          studentSubmitted: true,
                          studentNote: studentHwNoteDraft.trim(),
                          studentSubmittedAt: new Date().toISOString(),
                        }
                      : item
                  ),
                }
              : st
          )
        );
      }

      setSubmittingHwId(null);
      setStudentHwNoteDraft('');
      notify('Tebrikler! Ödev tamamlama bildirimin Halil Hocana iletildi.');
    } catch (err) {
      notify(err?.message || 'Ödev bildirimi gönderilemedi.', 'error');
    } finally {
      setHwSubmitBusy(false);
    }
  };

  const persistSchedule = async (nextSchedule) => {
    const normalized = normalizeAndSortSchedule(nextSchedule);
    setSchedule(normalized);
    await saveStateKey('schedule', normalized);
  };

  const persistQuestionPool = async (nextPool) => {
    setQuestionPool(nextPool);
    await saveStateKey('question_pool', nextPool);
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

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    const submitted = pinInput.trim();
    if (!submitted) return;

    try {
      const serverSession = await loginAdminOnServer({
        pin: submitted,
        studentsHint: students,
      });
      setAdminSession(serverSession);
      setAdminServerError('');
      setAdminAuthenticated(true);
      setPinError('');
      setPinInput('');
      return;
    } catch (err) {
      if (err?.status === 503 && submitted === String(settings.adminPin || '0101')) {
        setAdminSession(null);
        setAdminServerError(err?.message || '');
        setAdminAuthenticated(true);
        setPinError('');
        setPinInput('');
        return;
      }
      if (err?.status === 401 || err?.status === 429) {
        setPinError(err.message || 'Hatalı PIN kodu.');
        return;
      }
      if (submitted === String(settings.adminPin || '0101')) {
        setAdminSession(null);
        setAdminServerError(err?.message || '');
        setAdminAuthenticated(true);
        setPinError('');
        setPinInput('');
      } else {
        setPinError('Hatalı PIN kodu. Varsayılan şifre: 0101');
      }
    }
  };

  const handleAdminLogout = () => {
    saveAdminSession(null);
    setAdminSession(null);
    setAdminServerError('');
    setAdminAuthenticated(false);
    setStudentModule(null);
    setAdminMoreOpen(false);
  };

  const updateCurrentStudent = async (updater, options = {}) => {
    if (!editingStudent) return [];
    const next = students.map((s) => (s.code === editingStudent.code ? updater(s) : s));
    await persistStudents(next);
    if (!options.silent) {
      notify('Öğrenci takip kaydı güncellendi.');
    }
    return next;
  };

  const notifyParentPushResult = (actionLabel, parentRes, studentName) => {
    const sent = Number(parentRes?.stats?.sentCount || 0);
    if (sent > 0) {
      notify(`${actionLabel} — ${studentName} velisinin telefonuna anlık bildirim gönderildi (${sent} cihaz)!`);
    } else if (parentRes?.deduplicated) {
      notify(`${actionLabel} — Bu bildirim az önce veliye iletildi.`);
    } else {
      notify(`${actionLabel} — Veli Paneline işlendi (Veli henüz telefon bildirimini açmamış).`);
    }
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
      plannedLessons: [],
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

    if (sendResourceAnnouncement && adminSession?.token) {
      triggerAutomaticNotificationFromAdmin(adminSession.token, {
        eventType: 'new_announcement',
        announcementId: created.id,
        title: created.title,
        grade: created.grade,
        category: created.category,
        clientHints: { students },
      });
    }
  };

  const currentQuote = quotes[quoteIdx % Math.max(1, quotes.length)] || DEFAULT_QUOTES[0];
  const displayTeacherName = settings.teacherName || 'Halil Şenlen';
  const displaySubtitle = settings.brandSubtitle || 'Matematik & Geometri Özel Ders';
  const displayHandle = settings.instagramHandle || 'halilhocamat_01';
  const displayInstagramUrl =
    settings.instagramUrl || (displayHandle ? `https://instagram.com/${displayHandle}` : 'https://instagram.com');
  const displayCity = settings.city || 'Adana (Yüz Yüze) & Online';

  const groupClassWaUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Merhaba ${displayTeacherName} Hocam, "KANKANLA GEL!" grup dersi hakkında bilgi almak istiyorum.`
  );

  // =========================================================================
  // VIEW 0: UYGULAMA KURULUM REHBERİ (/kurulum)
  // =========================================================================
  if (view === 'install') {
    return (
      <>
        <PwaStatusBanners updateAvailable={swUpdateAvailable} />
        {toast && (
          <div
            className={`fixed top-5 right-5 z-[85] rounded-2xl px-5 py-3 text-sm font-bold shadow-xl border ${
              toast.tone === 'error'
                ? 'bg-rose-600 text-white border-rose-500'
                : 'bg-slate-900 text-white border-slate-700'
            }`}
          >
            {toast.text}
          </div>
        )}
        <InstallGuidePage
          onNavigateHome={() => navigateView('home')}
          onNavigatePortal={() => navigateView('portal')}
          onNotify={notify}
        />
      </>
    );
  }

  // =========================================================================
  // VIEW 1: INSTAGRAM BIO (/link)
  // =========================================================================
  if (view === 'bio') {
    const bioWaUrl = buildWhatsAppUrl(
      settings.whatsappNumber,
      `Merhaba ${displayTeacherName} Hocam, Instagram (@${displayHandle}) üzerinden ulaşıyorum. Matematik özel ders hakkında bilgi almak istiyorum.`
    );

    return (
      <div className="min-h-screen hh-bio-math-bg text-white px-4 py-10 flex flex-col items-center">
        <div className="w-full max-w-md space-y-5">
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
                  HŞ
                </div>
              )}
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300 mb-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {hasScheduleSnapshot
                  ? `${availableSlotCount} Müsait Ders Saati Açık`
                  : 'Canlı Müsait Ders Saatleri Açık'}
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight">{displayTeacherName}</h1>
              <p className="text-sm text-blue-200">{displaySubtitle}</p>
              <p className="text-xs text-slate-400 mt-1">
                {displayHandle ? `@${displayHandle} • ` : ''}
                {displayCity}
              </p>
            </div>
          </div>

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
                <span>
                  {hasScheduleSnapshot
                    ? `Haftalık Müsait Saatleri Gör (${availableSlotCount} Boş Saat)`
                    : 'Haftalık Müsait Saatleri Gör'}
                </span>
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
                <span>Öğrenci & Veli Girişi – Takip Ekranı</span>
              </span>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </button>

            {!isStandaloneApp && (
              <div className="w-full rounded-2xl bg-gradient-to-r from-emerald-500/20 to-blue-500/20 border border-emerald-400/30 p-4 space-y-3">
                <div className="flex items-center gap-3 font-bold text-sm text-white">
                  <Smartphone className="w-5 h-5 text-emerald-300 shrink-0" />
                  <span>Halilhocamat Uygulamasını Telefonuna Ekle!</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setOpenInstallModal('ios')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-blue-50 text-slate-950 font-extrabold py-2.5 px-3 text-xs shadow transition"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>iPhone’a Ekle</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpenInstallModal('android')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-2.5 px-3 text-xs shadow transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Android’e Ekle</span>
                  </button>
                </div>
              </div>
            )}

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
        <PwaStatusBanners updateAvailable={swUpdateAvailable} />
        <InstallAppPrompt
          externalOpenModal={openInstallModal}
          onCloseExternalModal={() => setOpenInstallModal(false)}
          onOpenPortal={() => navigateView('portal')}
          onOpenInstallPage={() => navigateView('install')}
          onCopyToast={notify}
        />
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: STUDENT & PARENT PORTAL (/veli)
  // =========================================================================
  if (view === 'portal') {
    const allHomeworks = Array.isArray(activeStudent?.homeworks) ? activeStudent.homeworks : [];
    const activeHomeworks = allHomeworks
      .filter((h) => h.status !== 'Tamamlandı')
      .sort((a, b) => (a.status === 'Eksik' ? -1 : b.status === 'Eksik' ? 1 : 0));
    const completedHomeworks = allHomeworks.filter((h) => h.status === 'Tamamlandı');
    const missingHomeworks = allHomeworks.filter((h) => h.status === 'Eksik');

    const filteredHomeworks =
      portalHomeworkFilter === 'completed'
        ? completedHomeworks
        : portalHomeworkFilter === 'missing'
          ? missingHomeworks
          : portalHomeworkFilter === 'all'
            ? allHomeworks
            : activeHomeworks;

    const computedHomeworkRate =
      allHomeworks.length > 0
        ? Math.round((completedHomeworks.length / allHomeworks.length) * 100)
        : Number(activeStudent?.homeworkRate ?? 0);

    const allTopics = Array.isArray(activeStudent?.topics) ? activeStudent.topics : [];
    const completedTopics = allTopics.filter((t) => t.status === 'Tamamlandı');
    const plannedTopics = allTopics.filter((t) => t.status !== 'Tamamlandı');
    const filteredTopics =
      portalTopicFilter === 'completed'
        ? completedTopics
        : portalTopicFilter === 'planned'
          ? plannedTopics
          : allTopics;

    const allScores = Array.isArray(activeStudent?.scores) ? activeStudent.scores : [];
    const latestScore = allScores.length > 0 ? allScores[allScores.length - 1] : null;
    const firstScore = allScores.length > 0 ? allScores[0] : null;
    const prevScore = allScores.length > 1 ? allScores[allScores.length - 2] : null;
    const bestScoreVal =
      allScores.length > 0 ? Math.max(...allScores.map((s) => Number(s.value) || 0)) : null;
    const scoreDiffFromPrev =
      latestScore && prevScore
        ? Number((Number(latestScore.value) - Number(prevScore.value)).toFixed(1))
        : null;
    const scoreDiffTotal =
      latestScore && firstScore && allScores.length > 1
        ? Number((Number(latestScore.value) - Number(firstScore.value)).toFixed(1))
        : null;

    const plannedLessons = Array.isArray(activeStudent?.plannedLessons)
      ? activeStudent.plannedLessons
      : [];

    const studentInitials = activeStudent?.name
      ? activeStudent.name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((p) => p[0]?.toLocaleUpperCase('tr-TR') || '')
          .join('')
      : 'ÖT';

    const portalTeacherWaUrl = activeStudent
      ? buildWhatsAppUrl(
          settings.whatsappNumber,
          portalRole === 'student'
            ? `Merhaba ${displayTeacherName} Hocam, ben ${activeStudent.name} (${activeStudent.code}). Ödevim / dersim hakkında bir sorum olacaktı.`
            : `Merhaba ${displayTeacherName} Hocam, ${activeStudent.name} (${activeStudent.code}) velisiyim. Takip ekranı üzerinden yazıyorum.`
        )
      : '#';

    return (
      <div className="hh-shell hh-math-bg flex flex-col overflow-hidden text-slate-900 relative">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none hh-watermark-symbols font-serif font-black text-6xl leading-none">
          <span className="absolute top-24 left-4">∑</span><span className="absolute top-1/3 right-6">π</span><span className="absolute top-1/2 left-10">√x</span><span className="absolute bottom-40 right-10">∫</span><span className="absolute bottom-24 left-1/3">Δ</span>
        </div>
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

        <PwaStatusBanners updateAvailable={swUpdateAvailable} />
        <InstallAppPrompt
          hideBanner
          externalOpenModal={openInstallModal}
          onCloseExternalModal={() => setOpenInstallModal(false)}
          onOpenPortal={() => navigateView('portal')}
          onOpenInstallPage={() => navigateView('install')}
          onCopyToast={notify}
        />

        <header className="shrink-0 relative z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 pwa-safe-top">
          <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={goBackPortalTab}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 text-xs sm:text-sm font-extrabold text-slate-800 hover:text-blue-600 active:scale-[0.96] transition"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{activeStudent && portalNavTab !== 'summary' ? 'Geri' : 'Ana Sayfa'}</span>
            </button>

            <div className="flex items-center gap-2 font-extrabold text-slate-900 text-xs sm:text-sm">
              <span className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-emerald-500 text-white flex items-center justify-center text-[11px] font-black shadow-sm">
                HŞ
              </span>
              <span className="truncate">Öğrenci & Veli Eğitim Portalı</span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <ThemeSwitcher theme={appTheme} onChange={setAppTheme} />
              {activeStudent && (
                <button
                  type="button"
                  onClick={() => setShowPomodoro(true)}
                  className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-2.5 py-1.5 text-xs font-extrabold active:scale-[0.96] transition"
                  title="Odak Modu (25/5 Pomodoro)"
                >
                  <Timer className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Odak</span>
                </button>
              )}
              {activeStudent && (
                <button
                  type="button"
                  onClick={() => handlePortalTabChange('profile')}
                  className="inline-flex items-center gap-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 px-2.5 py-1.5 text-xs font-extrabold transition"
                  title="Bildirim Ayarları ve Geçmişi"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Bildirimler</span>
                </button>
              )}
              {!isStandaloneApp && (
                <button
                  type="button"
                  onClick={() => setOpenInstallModal(true)}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-2.5 py-1.5 text-xs font-extrabold transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Uygulamayı Kur</span>
                </button>
              )}
              {(activeStudent || portalSession) && (
                <button
                  type="button"
                  onClick={() => {
                    setShowPortalCodeSwitcher(false);
                    setPortalHomeworkFilter('active');
                    handlePortalLogout();
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 px-2.5 sm:px-3 py-1.5 text-xs font-bold transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Çıkış</span>
                </button>
              )}
            </div>
          </div>
        </header>

        <main id="portal-scroll" className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]">
          <div key={activeStudent ? portalNavTab : 'login'} className="hh-tab-anim max-w-4xl mx-auto px-3.5 sm:px-4 py-5 space-y-5 sm:space-y-6">
          {!activeStudent ? (
            <div className="rounded-3xl bg-white border border-slate-200/90 shadow-lg overflow-hidden">
              <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white p-6 sm:p-8">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 px-3 py-1 text-xs font-bold mb-3">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Halilhocamat Dijital Takip & Bildirim Merkezi
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Öğrenci & Veli Girişi
                </h1>
                <p className="text-slate-300 text-xs sm:text-sm mt-2 max-w-xl leading-relaxed">
                  Aktif ödevlerinizi, yaklaşan ders saatlerinizi, konu ilerlemesini ve deneme sınavı grafiklerinizi tek ekrandan takip edin.
                </p>
              </div>

              <div className="p-6 sm:p-8 space-y-5">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2.5">
                    1. Giriş Türünüzü Seçin
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPortalRole('parent')}
                      className={`rounded-2xl p-3.5 sm:p-4 text-left border-2 transition flex items-center gap-3 ${
                        portalRole === 'parent'
                          ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          portalRole === 'parent'
                            ? 'bg-white/15 text-emerald-300'
                            : 'bg-white text-slate-700 border border-slate-200'
                        }`}
                      >
                        <Users className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-extrabold text-xs sm:text-sm truncate">Veli Girişi</div>
                        <div
                          className={`text-[11px] truncate ${
                            portalRole === 'parent' ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          Veli takip & bildirim
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPortalRole('student')}
                      className={`rounded-2xl p-3.5 sm:p-4 text-left border-2 transition flex items-center gap-3 ${
                        portalRole === 'student'
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          portalRole === 'student'
                            ? 'bg-white/20 text-white'
                            : 'bg-white text-blue-600 border border-slate-200'
                        }`}
                      >
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-extrabold text-xs sm:text-sm truncate">
                          Öğrenci Girişi
                        </div>
                        <div
                          className={`text-[11px] truncate ${
                            portalRole === 'student' ? 'text-blue-100' : 'text-slate-500'
                          }`}
                        >
                          Ödev & ders ekranım
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setPortalHomeworkFilter('active');
                    setPortalTopicFilter('all');
                    setShowPortalCodeSwitcher(false);
                    handlePortalLookup();
                  }}
                  className="space-y-3"
                >
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    2. Öğrenci Erişim Kodu
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={studentCodeInput}
                      onChange={(e) => setStudentCodeInput(e.target.value)}
                      placeholder="Öğretmeninizin verdiği kod (Örn: AD-8A)"
                      className="flex-1 rounded-2xl border-2 border-slate-200 bg-slate-50 focus:bg-white px-4 py-3.5 text-sm font-extrabold uppercase placeholder:normal-case tracking-wider text-slate-900 focus:outline-none focus:border-blue-600 transition"
                    />
                    <button
                      type="submit"
                      disabled={portalAuthLoading}
                      className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 text-white font-extrabold px-7 py-3.5 text-sm shadow-md shadow-blue-900/15 transition"
                    >
                      {portalAuthLoading ? 'Açılıyor...' : 'Paneli Aç →'}
                    </button>
                  </div>
                </form>

                {portalError && (
                  <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-rose-700 font-bold">
                    {portalError}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
                  <div className="rounded-xl bg-slate-50 p-2.5">
                    <div className="text-[11px] font-extrabold text-slate-800">Aktif Ödevler</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">Anlık Görev Takibi</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5">
                    <div className="text-[11px] font-extrabold text-slate-800">Gelişim Grafiği</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">Deneme & Yazılı</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5">
                    <div className="text-[11px] font-extrabold text-slate-800">Anlık Bildirim</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">iPhone & Android</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div id="portal-top" className="space-y-5 sm:space-y-6 scroll-mt-20">
              {portalNavTab === 'summary' && (() => {
                const nowDate = new Date();
                const studentLogs = Array.isArray(activeStudent.lessonLogs) ? activeStudent.lessonLogs : [];
                const monthlyLogs = studentLogs.filter((lg) => {
                  const dt = parseLessonDateObj(lg);
                  return dt && dt.getMonth() === nowDate.getMonth() && dt.getFullYear() === nowDate.getFullYear();
                });
                const monthlyTopics = Array.from(
                  new Set(monthlyLogs.map((lg) => String(lg.topicSummary || '').trim()).filter(Boolean))
                );
                const latestTopicItem = (activeStudent.topics || [])[0] || (studentLogs[0] ? { title: studentLogs[0].topicSummary, date: studentLogs[0].date } : null);
                const latestHomeworkItem = (activeStudent.homeworks || [])[0] || null;
                const nextPlannedLesson = plannedLessons[0] || null;
                const latestTeacherEval =
                  (studentLogs.find((lg) => (lg.teacherNote || lg.note)?.trim())?.teacherNote) ||
                  (studentLogs.find((lg) => (lg.teacherNote || lg.note)?.trim())?.note) ||
                  '';
                const myRequests = requests.filter((req) => mySubmittedRequestIds.includes(req.id));

                return (
                <div className="space-y-4">
                  <div className="rounded-3xl bg-gradient-to-br from-[#0b1230] via-indigo-950 to-violet-900 text-white p-5 shadow-xl flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-sky-300">
                        {portalRole === 'student' ? '🎓 Öğrenci Paneli' : '👨‍👩‍👧 Veli Paneli'}
                      </div>
                      <div className="text-xl font-black mt-1 truncate">
                        Merhaba, {activeStudent.name?.split(' ')[0]} 👋
                      </div>
                      <div className="text-xs text-slate-300 mt-1">
                        Bugünkü özet ve ders durumunuz hazır.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handlePortalTabChange('profile')}
                      className="shrink-0 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-2 text-center transition"
                    >
                      <div className="text-lg font-black text-amber-300 leading-none">
                        {portalUnreadCount}
                      </div>
                      <div className="text-[10px] font-bold text-slate-200 mt-1">Okunmamış</div>
                    </button>
                  </div>

                  {/* 6 HIZLI ERİŞİM KARTI */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {[
                      {
                        label: portalRole === 'student' ? 'Ödevlerim' : 'Ödevler',
                        sub: `${activeHomeworks.length} aktif ödev`,
                        icon: '📝',
                        onClick: () => handlePortalTabChange('assignments'),
                      },
                      {
                        label: 'İşlenen Konular',
                        sub: `${completedTopics.length} konu tamamlandı`,
                        icon: '📚',
                        onClick: () => handlePortalTabChange('lessons'),
                      },
                      {
                        label: 'Yaklaşan Dersler',
                        sub: `${plannedLessons.length} planlı ders`,
                        icon: '📅',
                        onClick: () => handlePortalTabChange('lessons'),
                      },
                      {
                        label: 'Özel Ders Talebi',
                        sub: 'Müsait saat seç',
                        icon: '✨',
                        onClick: () => {
                          navigateView('home');
                          selectHomeTab('takvim');
                        },
                      },
                      {
                        label: 'Gelişim Takibi',
                        sub: 'Müfredat & deneme',
                        icon: '📈',
                        onClick: () => handlePortalTabChange('progress'),
                      },
                      {
                        label: 'Bildirimler',
                        sub: portalUnreadCount > 0 ? `${portalUnreadCount} okunmamış` : 'Uyarılar & ayarlar',
                        icon: '🔔',
                        onClick: () => handlePortalTabChange('profile'),
                      },
                    ].map((card) => (
                      <button
                        key={card.label}
                        type="button"
                        onClick={card.onClick}
                        className="rounded-2xl bg-white hover:bg-indigo-50/70 border border-slate-200/90 p-3.5 text-left shadow-sm active:scale-[0.98] transition flex flex-col gap-1"
                      >
                        <span className="text-xl leading-none">{card.icon}</span>
                        <span className="text-xs sm:text-sm font-black text-slate-900 mt-1">
                          {card.label}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500">{card.sub}</span>
                      </button>
                    ))}
                  </div>

                  {/* SINAV GERİ SAYIMI (Sınıfa göre otomatik LGS / YKS / Yazılı) */}
                  <ExamCountdownCard grade={activeStudent.grade} />

                  {/* BUGÜN NE YAPTIK? — Öğretmenin girdiği son ders özeti */}
                  {studentLogs[0] && (
                    <div className="rounded-3xl bg-gradient-to-br from-emerald-50/90 via-white to-indigo-50/70 border-2 border-emerald-200/90 p-4 sm:p-5 shadow-sm space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-800">
                          <Sparkles className="w-4 h-4 text-emerald-600" />
                          <span>Bugün Ne Yaptık?</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[10.5px] font-bold text-slate-600">
                            {studentLogs[0].date}
                            {studentLogs[0].time ? ` • ${studentLogs[0].time}` : ''}
                          </span>
                          {studentLogs[0].understandingLevel && (
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ${
                                studentLogs[0].understandingLevel === 'Çok İyi'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : studentLogs[0].understandingLevel === 'İyi'
                                    ? 'bg-sky-100 text-sky-800'
                                    : studentLogs[0].understandingLevel === 'Geliştirilmeli'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              Anlama: {studentLogs[0].understandingLevel}
                            </span>
                          )}
                        </div>
                      </div>

                      <div>
                        <div className="text-sm sm:text-base font-black text-slate-900">
                          {studentLogs[0].subject ? `${studentLogs[0].subject} — ` : ''}
                          {studentLogs[0].topicSummary || 'Ders Özeti'}
                        </div>
                        {studentLogs[0].subTopic && (
                          <div className="text-xs font-semibold text-indigo-700 mt-0.5">
                            Alt Konu: {studentLogs[0].subTopic}
                          </div>
                        )}
                      </div>

                      <div className="grid sm:grid-cols-2 gap-2 text-xs">
                        <div className="rounded-2xl bg-white border border-slate-200 p-3">
                          <div className="text-[10.5px] font-bold text-slate-500">📝 Verilen Ödev</div>
                          <div className="font-bold text-slate-800 mt-0.5">
                            {studentLogs[0].homework ||
                              latestHomeworkItem?.title ||
                              'Ek ödev belirtilmedi'}
                          </div>
                        </div>
                        <div className="rounded-2xl bg-white border border-slate-200 p-3">
                          <div className="text-[10.5px] font-bold text-slate-500">💬 Öğretmen Notu</div>
                          <div className="font-medium text-slate-700 mt-0.5 line-clamp-2">
                            {studentLogs[0].teacherNote ||
                              studentLogs[0].note ||
                              activeStudent.weeklyNote ||
                              'Ders başarıyla tamamlandı.'}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ODAK MODU, HATA DEFTERİM, FORMÜL KUTUSU & SORUMU SOR HIZLI ÇUBUĞU */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handlePortalTabChange('questions')}
                      className="rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white p-3.5 text-left shadow-md active:scale-[0.98] transition flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-xs sm:text-sm font-black">❓ Sorumu Sor</div>
                        <div className="text-[10.5px] text-fuchsia-100 font-semibold mt-0.5">
                          {(activeStudent.askedQuestions || []).filter((q) => q.status === 'answered').length > 0
                            ? `${(activeStudent.askedQuestions || []).filter((q) => q.status === 'answered').length} yanıtlı soru`
                            : 'Fotoğraf at, sesli yanıt al'}
                        </div>
                      </div>
                      <HelpCircle className="w-5 h-5 text-fuchsia-100 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowPomodoro(true)}
                      className="rounded-2xl bg-gradient-to-r from-[#0b1230] to-indigo-700 text-white p-3.5 text-left shadow-md active:scale-[0.98] transition flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-xs sm:text-sm font-black">🍅 Odak Modu</div>
                        <div className="text-[10.5px] text-sky-200 font-semibold mt-0.5">
                          25/5 dk Pomodoro
                        </div>
                      </div>
                      <Timer className="w-5 h-5 text-sky-300 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handlePortalTabChange('mistakes')}
                      className="rounded-2xl bg-gradient-to-r from-rose-600 to-amber-600 text-white p-3.5 text-left shadow-md active:scale-[0.98] transition flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-xs sm:text-sm font-black">📘 Hata Defterim</div>
                        <div className="text-[10.5px] text-amber-100 font-semibold mt-0.5">
                          Yanlış soru takibi
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-white/90 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowFormulaSheet(true)}
                      className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-3.5 text-left shadow-md active:scale-[0.98] transition flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-xs sm:text-sm font-black">📐 Formül Kutusu</div>
                        <div className="text-[10.5px] text-emerald-100 font-semibold mt-0.5">
                          LGS & TYT-AYT özeti
                        </div>
                      </div>
                      <BookOpen className="w-5 h-5 text-emerald-100 shrink-0" />
                    </button>
                  </div>

                  {/* 3 TEMEL ÖZET KARTI (Kalan ders hakkı gösterilmez) */}
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="rounded-2xl bg-white border border-slate-200 p-3 text-center shadow-sm">
                      <div className="text-2xl font-black text-indigo-700">{activeHomeworks.length}</div>
                      <div className="text-[11px] font-bold text-slate-500">Aktif Ödev</div>
                    </div>
                    <div className="rounded-2xl bg-white border border-slate-200 p-3 text-center shadow-sm">
                      <div className="text-2xl font-black text-emerald-600">{monthlyLogs.length}</div>
                      <div className="text-[11px] font-bold text-slate-500">Bu Ayki Ders</div>
                    </div>
                    <div className="rounded-2xl bg-white border border-slate-200 p-3 text-center shadow-sm">
                      <div className="text-2xl font-black text-sky-600">{latestScore ? latestScore.value : '—'}</div>
                      <div className="text-[11px] font-bold text-slate-500">Son Deneme</div>
                    </div>
                  </div>

                  {/* YAKLAŞAN DERS KARTI */}
                  {nextPlannedLesson && (
                    <div className="rounded-2xl bg-gradient-to-r from-blue-50 via-white to-indigo-50 border border-blue-200 p-4 flex items-center justify-between gap-3 shadow-sm">
                      <div className="min-w-0">
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 text-blue-800 px-2.5 py-0.5 text-[10px] font-extrabold">
                          <Calendar className="w-3 h-3" />
                          Yaklaşan Ders
                        </div>
                        <div className="font-extrabold text-sm text-slate-900 mt-1 truncate">
                          {nextPlannedLesson.topic || 'Planlı Matematik Dersi'}
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5">
                          {nextPlannedLesson.date} • {nextPlannedLesson.time}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handlePortalTabChange('lessons')}
                        className="shrink-0 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 text-xs font-extrabold"
                      >
                        Detay
                      </button>
                    </div>
                  )}

                  {/* SON İŞLENEN KONU & SON VERİLEN ÖDEV */}
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm">
                      <div className="text-[11px] font-extrabold text-indigo-700">📚 Son İşlenen Konu</div>
                      <div className="text-sm font-extrabold text-slate-900 mt-1">
                        {latestTopicItem?.title || 'Henüz konu kaydı girilmedi'}
                      </div>
                      {latestTopicItem?.date && (
                        <div className="text-[11px] text-slate-500 mt-0.5">{latestTopicItem.date}</div>
                      )}
                    </div>

                    <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm">
                      <div className="text-[11px] font-extrabold text-emerald-700">📝 Son Verilen Ödev</div>
                      <div className="text-sm font-extrabold text-slate-900 mt-1">
                        {latestHomeworkItem?.title || 'Henüz ödev kaydı yok'}
                      </div>
                      {latestHomeworkItem && (
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Durum: <strong>{latestHomeworkItem.status || 'Devam Ediyor'}</strong>
                          {latestHomeworkItem.due ? ` • Teslim: ${latestHomeworkItem.due}` : ''}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* AYLIK DERS VE KONU ÖZETİ */}
                  <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-extrabold text-slate-900">
                        📊 Aylık Ders ve Konu Özeti
                      </div>
                      <span className="rounded-full bg-indigo-50 text-indigo-700 px-2.5 py-0.5 text-[11px] font-extrabold">
                        Bu ay {monthlyLogs.length} ders
                      </span>
                    </div>
                    {monthlyTopics.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {monthlyTopics.slice(0, 8).map((t) => (
                          <span
                            key={t}
                            className="rounded-xl bg-slate-100 text-slate-700 px-2.5 py-1 text-[11px] font-bold"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        Bu aya ait işlenen ders konuları eklendikçe burada özetlenecektir.
                      </p>
                    )}
                  </div>

                  {/* ÖĞRETMEN DEĞERLENDİRMELERİ */}
                  {(activeStudent.weeklyNote || latestTeacherEval) && (
                    <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-4 space-y-1.5 shadow-sm">
                      <div className="text-xs font-extrabold text-amber-900">
                        💬 Öğretmen Değerlendirmesi
                      </div>
                      {activeStudent.weeklyNote && (
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {activeStudent.weeklyNote}
                        </p>
                      )}
                      {latestTeacherEval && latestTeacherEval !== activeStudent.weeklyNote && (
                        <p className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-amber-200/70">
                          <strong>Son Ders Notu:</strong> {latestTeacherEval}
                        </p>
                      )}
                    </div>
                  )}

                  {/* ÖZEL DERS TALEPLERİ & MÜSAİT SAATLER */}
                  <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-extrabold text-slate-900">
                          ✨ Özel Ders Talebi & Müsait Saatler
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {hasScheduleSnapshot
                            ? `Bu hafta ${availableSlotCount} müsait ders saati bulunuyor.`
                            : 'Canlı müsait ders saatlerini inceleyip talep oluşturabilirsiniz.'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => selectHomeTab('takvim')}
                        className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 text-xs font-extrabold transition"
                      >
                        Müsait Saatleri Gör / Talep Oluştur
                      </button>
                    </div>

                    {myRequests.length > 0 && (
                      <div className="space-y-1.5 pt-2 border-t border-slate-100">
                        <div className="text-[11px] font-bold text-slate-600">
                          Gönderdiğiniz Ders Taleplerinin Durumu
                        </div>
                        {myRequests.map((rq) => (
                          <div
                            key={rq.id}
                            className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <span className="font-bold text-slate-900">
                                {rq.day} • {rq.timeSlot}
                              </span>
                              {rq.lessonType && (
                                <span className="text-slate-500 ml-1.5">({rq.lessonType})</span>
                              )}
                            </div>
                            <span
                              className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ${
                                rq.status === 'Onaylandı'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : rq.status === 'İptal'
                                    ? 'bg-rose-100 text-rose-700'
                                    : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {rq.status || 'Bekliyor'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
                );
              })()}

              {portalNavTab === 'profile' && (
              <>
              {/* 1. ÜST ÖĞRENCİ KİMLİK & ÖZET DASHBOARD KARTI */}
              <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white p-5 sm:p-7 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 sm:gap-4">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-blue-500 to-emerald-400 p-0.5 shrink-0 shadow-lg">
                      <div className="w-full h-full rounded-[14px] bg-slate-900 flex items-center justify-center text-lg sm:text-xl font-black tracking-tight text-white">
                        {studentInitials}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-emerald-400/20 border border-emerald-400/30 px-2.5 py-0.5 text-[10.5px] font-extrabold text-emerald-300">
                          {portalRole === 'student' ? '🎓 Öğrenci Paneli' : '👨‍👩‍👧 Veli Takip Paneli'}
                        </span>
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10.5px] font-bold text-blue-200">
                          {activeStudent.code}
                        </span>
                      </div>
                      <h1 className="text-xl sm:text-2xl font-extrabold mt-1 truncate">
                        {activeStudent.name}
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                        {activeStudent.grade}
                        {activeStudent.target ? ` • Hedef: ${activeStudent.target}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
                    <div className="inline-flex rounded-xl bg-white/10 p-1 border border-white/10">
                      <button
                        type="button"
                        onClick={() => {
                          setPortalRole('parent');
                          handlePortalLookup(activeStudent.code, 'parent');
                        }}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                          portalRole === 'parent'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Veli
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPortalRole('student');
                          handlePortalLookup(activeStudent.code, 'student');
                        }}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                          portalRole === 'student'
                            ? 'bg-blue-500 text-white shadow-sm'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Öğrenci
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowPortalCodeSwitcher((v) => !v)}
                      className="rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-3 py-1.5 text-[11px] font-bold text-slate-200 transition"
                    >
                      {showPortalCodeSwitcher ? 'Kapat' : 'Kod Değiştir'}
                    </button>
                  </div>
                </div>

                {showPortalCodeSwitcher && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setPortalHomeworkFilter('active');
                      setShowPortalCodeSwitcher(false);
                      handlePortalLookup();
                    }}
                    className="mt-4 pt-4 border-t border-white/10 flex flex-col sm:flex-row gap-2"
                  >
                    <input
                      type="text"
                      value={studentCodeInput}
                      onChange={(e) => setStudentCodeInput(e.target.value)}
                      placeholder="Başka bir öğrenci kodu girin..."
                      className="flex-1 rounded-xl bg-white/10 border border-white/20 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-400"
                    />
                    <button
                      type="submit"
                      disabled={portalAuthLoading}
                      className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2 text-xs transition"
                    >
                      {portalAuthLoading ? 'Geçiliyor...' : 'Öğrenci Değiştir'}
                    </button>
                  </form>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5">
                  <div className="rounded-2xl bg-white/10 border border-white/10 p-3.5">
                    <div className="text-[11px] font-semibold text-slate-300">Aktif Ödev</div>
                    <div className="flex items-baseline gap-1.5 mt-1">
                      <span
                        className={`text-2xl font-black ${
                          missingHomeworks.length > 0
                            ? 'text-rose-400'
                            : activeHomeworks.length > 0
                              ? 'text-amber-300'
                              : 'text-emerald-400'
                        }`}
                      >
                        {activeHomeworks.length}
                      </span>
                      <span className="text-[11px] font-bold text-slate-300">
                        {activeHomeworks.length === 0 ? 'Hepsi Bitti' : 'Bekleyen'}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/10 border border-white/10 p-3.5">
                    <div className="text-[11px] font-semibold text-slate-300">Ödev Başarısı</div>
                    <div className="text-2xl font-black text-emerald-400 mt-1">
                      %{computedHomeworkRate}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/10 border border-white/10 p-3.5">
                    <div className="text-[11px] font-semibold text-slate-300">İşlenen Konu</div>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-2xl font-black text-white">
                        {completedTopics.length}
                      </span>
                      <span className="text-xs font-bold text-slate-400">
                        / {allTopics.length}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/10 border border-white/10 p-3.5">
                    <div className="text-[11px] font-semibold text-slate-300">Son Deneme / Sınav</div>
                    {latestScore ? (
                      <div className="flex items-baseline gap-1.5 mt-1">
                        <span className="text-2xl font-black text-blue-300">
                          {latestScore.value}
                        </span>
                        <span className="text-[11px] font-bold text-slate-300">
                          {activeStudent.scoreUnit || 'Puan'}
                        </span>
                        {scoreDiffFromPrev !== null && scoreDiffFromPrev !== 0 && (
                          <span
                            className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${
                              scoreDiffFromPrev > 0
                                ? 'bg-emerald-500/25 text-emerald-300'
                                : 'bg-rose-500/25 text-rose-300'
                            }`}
                          >
                            {scoreDiffFromPrev > 0 ? `+${scoreDiffFromPrev}` : scoreDiffFromPrev}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="text-sm font-bold text-slate-400 mt-2">Henüz girilmedi</div>
                    )}
                  </div>
                </div>
              </div>
              </>
              )}

              {portalNavTab === 'assignments' && (
              <>
              {/* 2. ÖDEV & GÖREV TAKİP MERKEZİ */}
              <section id="portal-odevler" className="scroll-mt-20 rounded-3xl bg-white border border-slate-200/90 shadow-sm overflow-hidden">
                <div className="p-5 sm:p-6 border-b border-slate-100 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                            Ödev & Görev Takibi
                          </h2>
                          {activeHomeworks.length > 0 ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[11px] font-extrabold">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                              {activeHomeworks.length} Aktif Ödev
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[11px] font-extrabold">
                              Tüm Ödevler Tamamlandı
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {portalHomeworkFilter === 'active'
                            ? 'Şu anda yalnızca yapılması gereken aktif ödevler listeleniyor.'
                            : portalHomeworkFilter === 'completed'
                              ? 'Tamamlanan geçmiş ödevler listeleniyor.'
                              : portalHomeworkFilter === 'missing'
                                ? 'Süresi geçen / eksik işaretlenen ödevler listeleniyor.'
                                : 'Verilen tüm aktif ve tamamlanmış ödevler listeleniyor.'}
                        </p>
                      </div>
                    </div>

                    {allHomeworks.length > 0 && (
                      <div className="sm:w-48 bg-slate-50 border border-slate-200/80 rounded-2xl px-3.5 py-2.5">
                        <div className="flex items-center justify-between text-[11px] font-extrabold">
                          <span className="text-slate-600">
                            {completedHomeworks.length}/{allHomeworks.length} Tamamlandı
                          </span>
                          <span className="text-emerald-600">%{computedHomeworkRate}</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden mt-1.5">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                            style={{ width: `${Math.min(100, Math.max(0, computedHomeworkRate))}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setPortalHomeworkFilter('active')}
                      className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition border ${
                        portalHomeworkFilter === 'active'
                          ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span>Aktif Ödevler</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10.5px] font-black ${
                          portalHomeworkFilter === 'active'
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {activeHomeworks.length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPortalHomeworkFilter('completed')}
                      className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition border ${
                        portalHomeworkFilter === 'completed'
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span>Tamamlananlar</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10.5px] font-black ${
                          portalHomeworkFilter === 'completed'
                            ? 'bg-white/20 text-white'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {completedHomeworks.length}
                      </span>
                    </button>

                    {missingHomeworks.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setPortalHomeworkFilter('missing')}
                        className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition border ${
                          portalHomeworkFilter === 'missing'
                            ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                            : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                        }`}
                      >
                        <span>Eksik</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10.5px] font-black ${
                            portalHomeworkFilter === 'missing'
                              ? 'bg-white/20 text-white'
                              : 'bg-rose-200 text-rose-800'
                          }`}
                        >
                          {missingHomeworks.length}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setPortalHomeworkFilter('all')}
                      className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition border ${
                        portalHomeworkFilter === 'all'
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span>Tümü ({allHomeworks.length})</span>
                    </button>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  {allHomeworks.length === 0 ? (
                    <div className="rounded-2xl bg-slate-50 border border-dashed border-slate-200 p-8 text-center space-y-1.5">
                      <div className="text-sm font-extrabold text-slate-700">
                        Henüz tanımlanmış bir ödev bulunmuyor
                      </div>
                      <p className="text-xs text-slate-500">
                        Öğretmeniniz yeni ödev eklediğinde burada görünecek ve telefonunuza anında bildirim gelecektir.
                      </p>
                    </div>
                  ) : filteredHomeworks.length === 0 ? (
                    <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-6 sm:p-8 text-center space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      {portalHomeworkFilter === 'active' ? (
                        <>
                          <div className="text-base font-extrabold text-emerald-950">
                            Harika! Bekleyen aktif ödev kalmadı
                          </div>
                          <p className="text-xs text-emerald-800 max-w-md mx-auto">
                            Verilen tüm ödevler başarıyla tamamlanmış görünüyor. Geçmiş ödevleri incelemek için aşağıdaki butona dokunabilirsiniz.
                          </p>
                          {completedHomeworks.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setPortalHomeworkFilter('completed')}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-xs font-extrabold shadow-sm transition"
                            >
                              <span>Tamamlanan Ödevleri Göster ({completedHomeworks.length})</span>
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          )}
                        </>
                      ) : (
                        <div className="text-sm font-bold text-slate-700">
                          Bu filtrede gösterilecek ödev kaydı bulunmuyor.
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredHomeworks.map((h) => {
                        const isDone = h.status === 'Tamamlandı';
                        const isMissing = h.status === 'Eksik';
                        const isPendingApproval = !isDone && Boolean(h.studentSubmitted);
                        const isDrawerOpen = submittingHwId === h.id;

                        return (
                          <div
                            key={h.id}
                            className={`rounded-2xl border p-4 transition space-y-3 ${
                              isDone
                                ? 'bg-emerald-50/40 border-emerald-200/80'
                                : isPendingApproval
                                  ? 'bg-gradient-to-r from-indigo-50/70 via-white to-white border-indigo-300 border-l-4 border-l-indigo-600 shadow-sm'
                                  : isMissing
                                    ? 'bg-rose-50/60 border-rose-200 border-l-4 border-l-rose-500 shadow-sm'
                                    : 'bg-gradient-to-r from-amber-50/50 via-white to-white border-amber-200/90 border-l-4 border-l-amber-500 shadow-sm'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-start gap-3 min-w-0">
                                <div
                                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                                    isDone
                                      ? 'bg-emerald-100 text-emerald-600'
                                      : isPendingApproval
                                        ? 'bg-indigo-100 text-indigo-700'
                                        : isMissing
                                          ? 'bg-rose-100 text-rose-600'
                                          : 'bg-amber-100 text-amber-700'
                                  }`}
                                >
                                  {isDone ? (
                                    <Check className="w-4 h-4 stroke-[3]" />
                                  ) : isPendingApproval ? (
                                    <Clock className="w-4 h-4" />
                                  ) : isMissing ? (
                                    <AlertTriangle className="w-4 h-4" />
                                  ) : (
                                    <BookOpen className="w-4 h-4" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span
                                      className={`text-[10px] font-extrabold uppercase tracking-wider ${
                                        isDone
                                          ? 'text-emerald-700'
                                          : isPendingApproval
                                            ? 'text-indigo-700'
                                            : isMissing
                                              ? 'text-rose-700'
                                              : 'text-amber-700'
                                      }`}
                                    >
                                      {isDone
                                        ? 'Tamamlanmış Görev'
                                        : isPendingApproval
                                          ? 'Öğretmene Bildirildi • Onay Bekliyor'
                                          : isMissing
                                            ? 'Öncelikli • Eksik Ödev'
                                            : 'Aktif Ödev'}
                                    </span>
                                  </div>
                                  <div
                                    className={`text-sm sm:text-[15px] font-extrabold mt-0.5 leading-snug ${
                                      isDone ? 'text-slate-600 line-through' : 'text-slate-900'
                                    }`}
                                  >
                                    {h.title}
                                  </div>
                                  {h.studentNote && (
                                    <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-xl bg-slate-100/90 border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                                      <span>💬 Gönderilen Not:</span>
                                      <span className="font-bold text-slate-900">
                                        “{h.studentNote}”
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0 pl-12 sm:pl-0">
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
                                    isDone
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : isPendingApproval
                                        ? 'bg-indigo-100 text-indigo-800'
                                        : isMissing
                                          ? 'bg-rose-100 text-rose-800'
                                          : 'bg-amber-100 text-amber-900'
                                  }`}
                                >
                                  {!isDone && (
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full ${
                                        isPendingApproval
                                          ? 'bg-indigo-600 animate-pulse'
                                          : isMissing
                                            ? 'bg-rose-600 animate-pulse'
                                            : 'bg-amber-600 animate-pulse'
                                      }`}
                                    />
                                  )}
                                  {isDone
                                    ? 'Tamamlandı'
                                    : isPendingApproval
                                      ? 'Öğretmen Onayı Bekliyor'
                                      : isMissing
                                        ? 'Eksik'
                                        : 'Aktif • Devam Ediyor'}
                                </span>

                                {!isDone && !isDrawerOpen && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSubmittingHwId(h.id);
                                      setStudentHwNoteDraft(h.studentNote || '');
                                    }}
                                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold shadow-sm transition ${
                                      isPendingApproval
                                        ? 'bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50'
                                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                    }`}
                                  >
                                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                    <span>
                                      {isPendingApproval
                                        ? 'Notu Güncelle'
                                        : 'Ödevi Bitirdim, Hocama Bildir'}
                                    </span>
                                  </button>
                                )}
                              </div>
                            </div>

                            {!isDone && isDrawerOpen && (
                              <div className="pl-0 sm:pl-12 pt-2 border-t border-slate-200/80 space-y-2.5">
                                <label className="block text-[11.5px] font-extrabold text-slate-700">
                                  Öğretmeninize Kısa Not (İsteğe Bağlı — Örn: “40 soru çözdüm, 3 boşum var”)
                                </label>
                                <div className="flex flex-col sm:flex-row gap-2">
                                  <input
                                    type="text"
                                    maxLength={240}
                                    value={studentHwNoteDraft}
                                    onChange={(e) => setStudentHwNoteDraft(e.target.value)}
                                    placeholder="Varsa çözdüğün soru sayısı veya takıldığın yer..."
                                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-600"
                                  />
                                  <div className="flex items-center gap-2 shrink-0">
                                    <button
                                      type="button"
                                      disabled={hwSubmitBusy}
                                      onClick={() => handleStudentSubmitHomework(h)}
                                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white px-4 py-2 text-xs font-extrabold shadow-sm transition"
                                    >
                                      <Bell className="w-3.5 h-3.5" />
                                      <span>
                                        {hwSubmitBusy
                                          ? 'Gönderiliyor...'
                                          : 'Tamamladım & Hocama Bildir'}
                                      </span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSubmittingHwId(null);
                                        setStudentHwNoteDraft('');
                                      }}
                                      className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 text-xs font-bold transition"
                                    >
                                      İptal
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {portalHomeworkFilter === 'active' && completedHomeworks.length > 0 && (
                        <div className="pt-2 flex items-center justify-between text-xs text-slate-500 px-1">
                          <span>
                            Daha önce tamamlanan <strong>{completedHomeworks.length}</strong> ödev gizlendi.
                          </span>
                          <button
                            type="button"
                            onClick={() => setPortalHomeworkFilter('completed')}
                            className="font-extrabold text-emerald-700 hover:text-emerald-800 hover:underline"
                          >
                            Tamamlananları Gör →
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>

              </>
              )}

              {portalNavTab === 'lessons' && (
              <>
              {/* 2B. YAPILAN DERS & PAKET / SEANS DURUMU */}
              <div id="portal-dersler" className="scroll-mt-20 space-y-5">
                <LessonPackageTracker
                  mode="portal"
                  student={activeStudent}
                  availableStudents={
                    portalRole === 'parent'
                      ? students.filter((s) =>
                          parentKnownCodes.includes(String(s.code || '').toUpperCase())
                        )
                      : [activeStudent]
                  }
                />

                {/* 3. YAKLAŞAN DERS PROGRAMI & HAFTALIK ÖĞRETMEN DEĞERLENDİRMESİ */}
                <div className="grid lg:grid-cols-12 gap-5">
                  {plannedLessons.length > 0 && (
                    <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                          <Calendar className="w-5 h-5 text-blue-600" />
                          Planlanan Ders Programı
                        </h3>
                        <span className="rounded-full bg-blue-50 text-blue-700 px-2.5 py-0.5 text-[10.5px] font-extrabold">
                          30 dk Önce Hatırlatmalı
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {plannedLessons.map((ls) => (
                          <div
                            key={ls.id}
                            className="rounded-2xl bg-gradient-to-r from-blue-50/80 to-white border border-blue-200/80 p-3.5 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                                <Clock className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <div className="font-extrabold text-sm text-slate-900 truncate">
                                  {ls.title}
                                </div>
                                <div className="text-xs font-bold text-blue-800 mt-0.5">
                                  {ls.date} • Saat {ls.time}
                                </div>
                              </div>
                            </div>
                            <span className="shrink-0 rounded-full bg-blue-100 text-blue-800 px-2.5 py-1 text-[10.5px] font-extrabold">
                              Planlandı
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div
                    className={`${
                      plannedLessons.length > 0 ? 'lg:col-span-6' : 'lg:col-span-12'
                    } rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white p-5 sm:p-6 shadow-md flex flex-col justify-between gap-4`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold text-blue-100">
                          <Sparkles className="w-3.5 h-3.5" />
                          Haftalık Öğretmen Değerlendirme Notu
                        </span>
                        <Quote className="w-5 h-5 text-white/30" />
                      </div>
                      <p className="text-sm sm:text-[15px] text-white/95 leading-relaxed font-medium pt-1">
                        “{activeStudent.weeklyNote || 'Bu hafta derslerimiz planlandığı şekilde verimli ilerlemektedir.'}”
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center text-xs font-black">
                          HŞ
                        </div>
                        <div>
                          <div className="text-xs font-extrabold">{displayTeacherName}</div>
                          <div className="text-[10.5px] text-blue-200">{displaySubtitle}</div>
                        </div>
                      </div>

                      {settings.whatsappNumber && (
                        <a
                          href={portalTeacherWaUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white text-slate-900 hover:bg-emerald-50 px-3 py-1.5 text-xs font-extrabold shadow-sm transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Öğretmene Yaz</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* 3B. MEB 2026-2027 GÖRSEL MÜFREDAT İLERLEME HARİTASI */}
              <CurriculumProgressMap mode="portal" student={activeStudent} />

              </>
              )}

              {portalNavTab === 'progress' && (
              <>
              {portalSession?.token && activeStudent && (
                <LevelProgressCard
                  token={portalSession.token}
                  studentName={activeStudent.name}
                  variant={portalRole === 'parent' ? 'parent' : 'student'}
                />
              )}
              {/* 4. SINAV & DENEME GELİŞİM ANALİZİ VE FİLTRELİ KONU TAKİBİ */}
              <div id="portal-gelisim" className="scroll-mt-20 grid lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-extrabold text-base text-slate-900">
                      <TrendingUp className="w-5 h-5 text-blue-600" />
                      Sınav & Deneme Gelişim Grafiği
                    </div>
                    <span className="rounded-full bg-slate-100 text-slate-600 px-2.5 py-1 text-[11px] font-bold">
                      {activeStudent.scoreUnit || 'Puan'} (Maks. {activeStudent.maxScore})
                    </span>
                  </div>

                  {allScores.length > 0 && (
                    <div className="grid grid-cols-3 gap-2">
                      <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-2.5 text-center">
                        <div className="text-[10px] font-bold text-slate-500">Son Sonuç</div>
                        <div className="text-base sm:text-lg font-black text-blue-600 mt-0.5">
                          {latestScore?.value}
                        </div>
                      </div>
                      <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-2.5 text-center">
                        <div className="text-[10px] font-bold text-slate-500">En Yüksek</div>
                        <div className="text-base sm:text-lg font-black text-emerald-600 mt-0.5">
                          {bestScoreVal}
                        </div>
                      </div>
                      <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-2.5 text-center">
                        <div className="text-[10px] font-bold text-slate-500">Toplam Gelişim</div>
                        <div
                          className={`text-base sm:text-lg font-black mt-0.5 ${
                            scoreDiffTotal === null
                              ? 'text-slate-400'
                              : scoreDiffTotal >= 0
                                ? 'text-emerald-600'
                                : 'text-rose-600'
                          }`}
                        >
                          {scoreDiffTotal === null
                            ? '—'
                            : scoreDiffTotal > 0
                              ? `+${scoreDiffTotal}`
                              : scoreDiffTotal}
                        </div>
                      </div>
                    </div>
                  )}

                  <ScoreChart
                    scores={activeStudent.scores}
                    maxScore={activeStudent.maxScore}
                    unit={activeStudent.scoreUnit}
                  />
                </div>

                <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                        <GraduationCap className="w-5 h-5 text-indigo-600" />
                        Konu & Müfredat Takibi
                      </h3>
                      <span className="text-xs font-extrabold text-indigo-600">
                        {completedTopics.length}/{allTopics.length}
                      </span>
                    </div>

                    <div className="inline-flex rounded-xl bg-slate-100 p-1 gap-1 w-full">
                      {[
                        { id: 'all', label: `Tümü (${allTopics.length})` },
                        { id: 'planned', label: `Sıradaki (${plannedTopics.length})` },
                        { id: 'completed', label: `Biten (${completedTopics.length})` },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setPortalTopicFilter(tab.id)}
                          className={`flex-1 rounded-lg py-1.5 px-2 text-[11px] font-extrabold transition ${
                            portalTopicFilter === tab.id
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredTopics.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">
                      Bu filtrede konu kaydı bulunmuyor.
                    </p>
                  ) : (
                    <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                      {filteredTopics.map((t) => {
                        const done = t.status === 'Tamamlandı';
                        return (
                          <div
                            key={t.id}
                            className={`flex items-start justify-between gap-3 p-3 rounded-2xl border ${
                              done
                                ? 'bg-emerald-50/40 border-emerald-100'
                                : 'bg-slate-50 border-slate-200/80'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-[11px] font-bold text-slate-400">{t.date}</div>
                              <div className="text-xs sm:text-sm font-extrabold text-slate-800 mt-0.5">
                                {t.title}
                              </div>
                            </div>
                            <span
                              className={`shrink-0 text-[10.5px] font-extrabold px-2.5 py-1 rounded-full ${
                                done
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-blue-100 text-blue-800'
                              }`}
                            >
                              {t.status}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              </>
              )}

              {portalNavTab === 'profile' && (
              <>
              {/* 5. BİLDİRİM AYARLARI VE UYGULAMA İÇİ BİLDİRİM GEÇMİŞİ */}
              <div id="portal-bildirimler" className="scroll-mt-20">
                <NotificationSettingsAndInbox
                  portalSession={portalSession}
                  onOpenInstallGuide={() => setOpenInstallModal(true)}
                  onNavigateActionUrl={handleActionUrlNavigation}
                  refreshSignal={pushRefreshTick}
                  onUnreadCountChange={setPortalUnreadCount}
                />
              </div>
              </>
              )}
              {portalNavTab === 'mistakes' && (
                <MistakeNotebook studentCode={activeStudent.code} onNotify={notify} />
              )}
              {portalNavTab === 'questions' && (
                <AskQuestionSection
                  student={activeStudent}
                  students={students}
                  portalSession={portalSession}
                  onStudentsUpdated={(nextStudents) => setStudents(nextStudents)}
                  onNotify={notify}
                />
              )}
            </div>
          )}
          </div>
        </main>
        {activeStudent && <BottomNav activeTab={portalNavTab} onChange={handlePortalTabChange} />}
        <FocusPomodoroModal open={showPomodoro} onClose={() => setShowPomodoro(false)} />
        <FormulaSheetModal
          open={showFormulaSheet}
          onClose={() => setShowFormulaSheet(false)}
          grade={activeStudent?.grade}
        />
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
    <div className="hh-shell hh-math-bg flex flex-col overflow-hidden text-slate-900 relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none hh-watermark-symbols font-serif font-black text-6xl leading-none"
      >
        <span className="absolute top-24 left-4">π</span>
        <span className="absolute top-1/3 right-6">∑</span>
        <span className="absolute top-1/2 left-8 text-5xl">√x</span>
        <span className="absolute bottom-36 right-10">∫</span>
        <span className="absolute bottom-24 left-1/3 text-5xl">Δ</span>
      </div>
      {toast && (
        <div
          className={`fixed top-5 right-5 z-[85] rounded-2xl px-5 py-3 text-sm font-bold shadow-xl border ${
            toast.tone === 'error'
              ? 'bg-rose-600 text-white border-rose-500'
              : 'bg-slate-900 text-white border-slate-700'
          }`}
        >
          {toast.text}
        </div>
      )}

      <PwaStatusBanners updateAvailable={swUpdateAvailable} />
      <InstallAppPrompt
        hideBanner
        externalOpenModal={openInstallModal}
        onCloseExternalModal={() => setOpenInstallModal(false)}
        onOpenPortal={() => navigateView('portal')}
        onOpenInstallPage={() => navigateView('install')}
        onCopyToast={notify}
        deferredPromptExternal={deferredInstallPrompt}
        onTriggerNativeInstallExternal={triggerNativeInstallPrompt}
      />

      {/* SABİT ÜST BAR (HEADER) */}
      <header className="shrink-0 relative z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 pwa-safe-top">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            {(homeTab !== 'kesfet' || homeTabHistory.length > 0) && (
              <button
                type="button"
                onClick={goBackHomeTab}
                aria-label="Önceki ekrana geri dön"
                className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-2.5 py-2 text-xs font-extrabold active:scale-[0.96] transition shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Geri</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => selectHomeTab('kesfet')}
              className="flex items-center gap-2 text-left active:scale-[0.97] transition min-w-0"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#0b1230] to-blue-700 text-white flex items-center justify-center font-extrabold text-sm shadow-sm shrink-0">
                HŞ
              </div>
              <div className="leading-tight min-w-0">
                <div className="font-extrabold text-slate-900 text-xs sm:text-base truncate">{displayTeacherName}</div>
                {displayHandle && (
                  <div className="text-[10.5px] font-medium text-slate-500 truncate">@{displayHandle}</div>
                )}
              </div>
            </button>
          </div>

          {/* Masaüstü 5 Sekme Navigasyonu */}
          <nav aria-label="Ana sekmeler" className="hidden lg:flex items-center gap-1 rounded-2xl bg-slate-100 p-1 border border-slate-200">
            {[
              { id: 'kesfet', label: 'Ana Sayfa' },
              { id: 'takvim', label: 'Takvim' },
              { id: 'kaynaklar', label: 'Kaynaklar' },
              { id: 'analiz', label: 'Analiz' },
              { id: 'hakkimda', label: 'Hakkımda' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectHomeTab(tab.id)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold active:scale-[0.97] transition ${
                  homeTab === tab.id
                    ? 'bg-[#0b1230] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Sağ Aksiyonlar: WhatsApp, Tema, Kurulum, Veli/Öğrenci, Öğretmen */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {settings.whatsappNumber && (
              <a
                href={generalWaUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp ile Hızlı Bilgi Al"
                title="WhatsApp ile İletişim"
                className="inline-flex items-center justify-center rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 p-2 active:scale-[0.96] transition"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            )}
            <ThemeSwitcher theme={appTheme} onChange={setAppTheme} />
            <button
              type="button"
              onClick={() => navigateView('portal')}
              className="inline-flex items-center gap-1 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 dark:border-blue-400/40 text-blue-700 px-2.5 sm:px-3 py-2 text-xs font-extrabold active:scale-[0.97] transition"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Veli / Öğrenci</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAdminModal(true)}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 dark:border-slate-500 text-white px-2.5 sm:px-3 py-2 text-xs font-extrabold active:scale-[0.97] transition"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Öğretmen</span>
              {pendingRequestCount > 0 && (
                <span className="rounded-full bg-emerald-400 text-slate-950 font-black px-1.5 py-0.5 text-[10px]">
                  {pendingRequestCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* KAYDIRILABİLİR AKTİF SEKME EKRANI */}
      <main id="home-scroll" className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]">
        {!isStandaloneApp && (
          <div className="max-w-5xl mx-auto px-4 pt-3 pb-0">
            <div className="rounded-2xl bg-gradient-to-r from-[#0b1230] via-indigo-950 to-slate-900 text-white px-3.5 py-2.5 border border-indigo-400/25 shadow-md flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 text-xs font-extrabold">
                <img
                  src="/apple-touch-icon.png"
                  alt="Halil Hoca Matematik"
                  className="w-7 h-7 rounded-lg border border-white/20 shrink-0"
                />
                <span className="truncate">📲 Uygulamayı Telefonuna Yükle</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setOpenInstallModal('ios')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white text-slate-950 hover:bg-sky-50 font-extrabold px-3 py-1.5 text-[11px] sm:text-xs shadow-sm active:scale-[0.97] transition"
                >
                  <Smartphone className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
                  <span>iPhone’a Yükle</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (deferredInstallPrompt && !deviceInfo.isInAppBrowser) {
                      await triggerNativeInstallPrompt();
                      return;
                    }
                    setOpenInstallModal('android');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold px-3 py-1.5 text-[11px] sm:text-xs shadow-sm active:scale-[0.97] transition"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>Android’e Yükle</span>
                </button>
              </div>
            </div>
          </div>
        )}
        <div key={homeTab} className="hh-tab-anim">
          {/* SEKME 1: ANA SAYFA (KEŞFET) */}
          {homeTab === 'kesfet' && (
            <div className="max-w-5xl mx-auto px-4 py-4 sm:py-7 space-y-4 sm:space-y-5">
              {/* 1. VİTRİN HERO: AÇILIR AÇILMAZ MATEMATİK ÖZEL DERSİ KİMLİĞİ */}
              <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#070d26] via-[#101942] to-[#1e1b4b] text-white p-5 sm:p-7 shadow-2xl border border-indigo-400/20">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden select-none"
                >
                  <div className="hh-hero-grid absolute inset-0 opacity-75" />
                  <div className="absolute -top-16 -right-14 w-56 h-56 rounded-full bg-blue-500/25 blur-3xl" />
                  <div className="absolute -bottom-16 -left-12 w-56 h-56 rounded-full bg-violet-500/25 blur-3xl" />
                  <span className="absolute bottom-2 left-1/3 font-serif font-black text-5xl text-violet-300/[0.08]">∫</span>
                  <span className="absolute top-3 left-1/2 font-serif font-black text-3xl text-emerald-300/[0.09]">√x</span>
                </div>

                <div className="relative z-10 grid md:grid-cols-12 gap-5 items-center">
                  {/* Sol: Net Mesaj + Doğrudan Aksiyonlar */}
                  <div className="md:col-span-7 space-y-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/25 border border-indigo-300/35 px-3 py-1 text-[11px] font-black tracking-wide text-indigo-100">
                        <span>📐</span>
                        <span>BİREBİR MATEMATİK & GEOMETRİ ÖZEL DERSİ</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => selectHomeTab('takvim')}
                        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/45 px-3 py-1 text-[11px] font-extrabold text-emerald-300 active:scale-[0.97] transition"
                      >
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span>
                          {hasScheduleSnapshot
                            ? `${availableSlotCount} Müsait Saat`
                            : 'Canlı Takvim'}
                        </span>
                      </button>
                    </div>

                    <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-[1.12]">
                      Benimle tanış,{' '}
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-cyan-200 to-emerald-300">
                        matematikle yeniden tanış!
                      </span>
                    </h1>

                    <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed max-w-xl">
                      <strong>3–12. Sınıflar (LGS · TYT · AYT)</strong> için tablet & mobil kütüphane destekli,
                      ezberletmeyen birebir özel dersler ve anlık veli gelişim takibi.
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => selectHomeTab('takvim')}
                        className="inline-flex items-center gap-2 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black px-4 py-2.5 text-xs sm:text-sm shadow-lg shadow-emerald-500/20 active:scale-[0.97] transition"
                      >
                        <Calendar className="w-4 h-4" />
                        <span>Müsait Saatleri Gör</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => selectHomeTab('analiz')}
                        className="inline-flex items-center gap-2 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/20 text-white font-extrabold px-4 py-2.5 text-xs sm:text-sm active:scale-[0.97] transition"
                      >
                        <Compass className="w-4 h-4 text-sky-300" />
                        <span>Program Analizi</span>
                      </button>
                    </div>
                  </div>

                  {/* Sağ: Matematiksel Koordinat Grafiği + Eğitmen Kartı */}
                  <div className="md:col-span-5 space-y-2.5">
                    <div className="relative overflow-hidden rounded-2xl bg-slate-950/60 border border-sky-400/25 p-3.5 backdrop-blur-md">
                      <div className="flex items-center justify-between text-[10.5px] font-bold text-sky-200 mb-2">
                        <span className="font-mono text-emerald-300">f(x) = x² · a²+b²=c²</span>
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white">
                          LGS · TYT · AYT
                        </span>
                      </div>

                      <svg
                        viewBox="0 0 280 110"
                        className="w-full h-24 sm:h-28 overflow-visible"
                        aria-hidden="true"
                      >
                        {/* Koordinat eksenleri */}
                        <line x1="16" y1="88" x2="264" y2="88" stroke="rgba(148,163,184,0.35)" strokeWidth="1.2" />
                        <line x1="78" y1="10" x2="78" y2="100" stroke="rgba(148,163,184,0.35)" strokeWidth="1.2" />
                        {/* Parabol eğrisi */}
                        <path
                          d="M24 22 Q78 130 132 22"
                          fill="none"
                          stroke="#38bdf8"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        <circle cx="78" cy="76" r="4" fill="#34d399" />
                        {/* Dik üçgen */}
                        <path
                          d="M168 88 L168 30 L246 88 Z"
                          fill="rgba(139,92,246,0.18)"
                          stroke="#a78bfa"
                          strokeWidth="2"
                          strokeLinejoin="round"
                        />
                        <rect x="168" y="76" width="12" height="12" fill="none" stroke="#a78bfa" strokeWidth="1.5" />
                        {/* Formül etiketleri */}
                        <text x="114" y="20" fill="#7dd3fc" fontSize="11" fontFamily="monospace" fontWeight="700">y = x²</text>
                        <text x="208" y="54" fill="#ddd6fe" fontSize="11" fontFamily="monospace" fontWeight="700">c</text>
                        <text x="155" y="62" fill="#ddd6fe" fontSize="10" fontFamily="monospace" fontWeight="700">a</text>
                        <text x="202" y="102" fill="#ddd6fe" fontSize="10" fontFamily="monospace" fontWeight="700">b</text>
                      </svg>

                      {/* Eğitmen Kimlik Şeridi */}
                      <div className="mt-2 pt-2.5 border-t border-white/10 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-emerald-400 p-0.5 shrink-0 hh-float-slow">
                          {settings.profilePhotoUrl ? (
                            <img
                              src={settings.profilePhotoUrl}
                              alt={displayTeacherName}
                              className="w-full h-full rounded-[10px] object-cover bg-slate-900"
                            />
                          ) : (
                            <div className="w-full h-full rounded-[10px] bg-slate-900 flex items-center justify-center text-xs font-black">
                              HŞ
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 text-xs">
                          <div className="font-extrabold text-white truncate">{displayTeacherName}</div>
                          <div className="text-[11px] text-sky-200 truncate">{displayCity}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Alt Güven / Özellik Şeridi */}
                <div className="relative z-10 mt-4 pt-3.5 border-t border-white/10 grid grid-cols-3 gap-2 text-[10.5px] sm:text-xs font-bold text-slate-200">
                  <div className="flex items-center gap-1.5 truncate">
                    <Tablet className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                    <span className="truncate">Tablet Kütüphane</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    <span className="truncate">Ödev & Gelişim Takibi</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <ShieldCheck className="w-3.5 h-3.5 text-violet-300 shrink-0" />
                    <span className="truncate">Birebir İlgili Anlatım</span>
                  </div>
                </div>
              </section>

              {/* 2. 4'LÜ HIZLI ERİŞİM KARTLARI (BENTO GRID) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => navigateView('portal')}
                  className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white p-3.5 sm:p-4 text-left shadow-md flex flex-col justify-between gap-2 active:scale-[0.97] transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                      <UserCheck className="w-4 h-4" />
                    </span>
                    <ChevronRight className="w-4 h-4 text-white/75" />
                  </div>
                  <div>
                    <div className="font-black text-xs sm:text-sm">Veli / Öğrenci</div>
                    <div className="text-[11px] text-blue-100 mt-0.5">Ödev, hata defteri & XP</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => selectHomeTab('takvim')}
                  className="rounded-2xl bg-white hover:border-emerald-300 border border-slate-200 p-3.5 sm:p-4 text-left shadow-sm flex flex-col justify-between gap-2 active:scale-[0.97] transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <Calendar className="w-4 h-4" />
                    </span>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-black text-emerald-700">
                      {hasScheduleSnapshot ? `${availableSlotCount} Açık` : 'Canlı'}
                    </span>
                  </div>
                  <div>
                    <div className="font-black text-xs sm:text-sm text-slate-900">Müsait Takvim</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">Saat seç, hızlı talep gönder</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => selectHomeTab('analiz')}
                  className="rounded-2xl bg-white hover:border-indigo-300 border border-slate-200 p-3.5 sm:p-4 text-left shadow-sm flex flex-col justify-between gap-2 active:scale-[0.97] transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                      <Compass className="w-4 h-4" />
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                  <div>
                    <div className="font-black text-xs sm:text-sm text-slate-900">Program Analizi</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">4 adımda çalışma planı</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => selectHomeTab('kaynaklar')}
                  className="rounded-2xl bg-white hover:border-amber-300 border border-slate-200 p-3.5 sm:p-4 text-left shadow-sm flex flex-col justify-between gap-2 active:scale-[0.97] transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                      <BookOpen className="w-4 h-4" />
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                  <div>
                    <div className="font-black text-xs sm:text-sm text-slate-900">PDF & Kesitler</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">Çözüm videoları & notlar</div>
                  </div>
                </button>
              </div>

              {/* 3. GÜNÜN MATEMATİK SORUSU — HEMEN ÜST BÖLÜMDE ETKİLEŞİM */}
              <DailyMathChallenge />

              {/* 4. HIZLI DERS KESİTLERİ */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                    🎬 Derslerden Hızlı Kesitler
                  </h2>
                  <button
                    type="button"
                    onClick={() => selectHomeTab('kaynaklar', { resourcesSubTab: 'kesitler' })}
                    className="text-xs font-extrabold text-blue-600 hover:underline"
                  >
                    Tümünü Gör →
                  </button>
                </div>
                <div className="flex gap-3 overflow-x-auto pb-2 snap-x md:grid md:grid-cols-2 md:overflow-visible md:pb-0">
                  {videos.map((v) => (
                    <a
                      key={v.id}
                      href={v.url}
                      target="_blank"
                      rel="noreferrer"
                      className="snap-start shrink-0 w-64 md:w-auto relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-[#111936] to-indigo-950 text-white p-4 border border-indigo-400/20 hover:border-sky-400/60 shadow-sm flex flex-col justify-between gap-3 active:scale-[0.98] transition"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-pink-500/20 border border-pink-400/30 text-pink-200 px-2.5 py-0.5 text-[10px] font-extrabold">
                          {v.tag || 'Reels'}
                        </span>
                        <span className="w-7 h-7 rounded-full bg-emerald-400/20 border border-emerald-400/40 flex items-center justify-center">
                          <Play className="w-3.5 h-3.5 text-emerald-300 fill-emerald-300" />
                        </span>
                      </div>
                      <div>
                        <div className="font-extrabold text-sm leading-snug line-clamp-2">{v.title}</div>
                        <div className="text-[11px] text-slate-300 mt-1 line-clamp-1">{v.subtitle}</div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              {/* 5. GÜNÜN MOTİVASYON SÖZÜ (+ Söz Yaz) */}
              {quotes.length > 0 && (
                <div className="rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 text-white p-4 sm:p-5 shadow-md space-y-3 border border-white/10">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-blue-200">
                        <Quote className="w-3.5 h-3.5" />
                        Günün Motivasyon Sözü
                      </div>
                      <p className="text-sm sm:text-base font-bold leading-snug">
                        “{quotes[quoteIdx % quotes.length]?.text}”
                      </p>
                      <div className="text-xs text-blue-200 font-semibold">
                        — {quotes[quoteIdx % quotes.length]?.author}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setQuoteIdx((i) => (i + 1) % Math.max(1, quotes.length))}
                        className="rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white px-3 py-1.5 text-[11px] font-extrabold active:scale-[0.96] transition"
                      >
                        Sonraki →
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddQuote((v) => !v)}
                        className="rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 px-3 py-1.5 text-[11px] font-extrabold active:scale-[0.96] transition"
                      >
                        {showAddQuote ? 'Kapat' : '+ Söz Yaz'}
                      </button>
                    </div>
                  </div>
                  {showAddQuote && (
                    <form onSubmit={handleAddQuote} className="hh-accordion-anim grid sm:grid-cols-12 gap-2 pt-2 border-t border-white/15">
                      <input
                        required
                        value={newQuoteText}
                        onChange={(e) => setNewQuoteText(e.target.value)}
                        placeholder="Motive edici sözünüzü yazın..."
                        className="sm:col-span-6 rounded-xl bg-slate-950/50 border border-white/25 px-3 py-2 text-xs text-white placeholder:text-slate-300"
                      />
                      <input
                        value={newQuoteAuthor}
                        onChange={(e) => setNewQuoteAuthor(e.target.value)}
                        placeholder="Adınız / Sınıfınız"
                        className="sm:col-span-4 rounded-xl bg-slate-950/50 border border-white/25 px-3 py-2 text-xs text-white placeholder:text-slate-300"
                      />
                      <button
                        type="submit"
                        className="sm:col-span-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-xs py-2"
                      >
                        Paylaş
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* 6. AKILLI UYGULAMA YÜKLEME KARTI (Standalone modda otomatik gizli) */}
              {!isStandaloneApp && (
                <div className="rounded-2xl bg-gradient-to-r from-[#0b1230] via-indigo-950 to-slate-900 text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md border border-indigo-400/20">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src="/apple-touch-icon.png"
                      alt="Halil Hoca Matematik"
                      className="w-10 h-10 rounded-xl border border-white/20 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-extrabold">
                        📲 Halil Hoca Matematik Uygulamasını Yükle
                      </div>
                      <div className="text-[11px] text-blue-200 truncate">
                        {deviceInfo.isAndroid
                          ? 'Android telefonuna tek dokunuşla ekle, bildirimleri kaçırma'
                          : deviceInfo.isIOS
                            ? 'iPhone ana ekranına ekle, uygulama gibi kullan'
                            : 'iPhone ve Android’e ekle, bildirimleri kaçırma'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleSmartInstallClick}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold px-3.5 py-2 text-xs shadow-sm active:scale-[0.97] transition"
                    >
                      {deviceInfo.isAndroid ? (
                        <>
                          <Download className="w-3.5 h-3.5 shrink-0" />
                          <span>Android’e Ekle</span>
                        </>
                      ) : deviceInfo.isIOS ? (
                        <>
                          <Smartphone className="w-3.5 h-3.5 shrink-0" />
                          <span>iPhone’a Ekle</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5 shrink-0" />
                          <span>Uygulamayı Yükle</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenInstallModal(deviceInfo.isAndroid ? 'android' : 'ios')
                      }
                      className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold px-3 py-2 text-xs active:scale-[0.97] transition"
                    >
                      Rehber
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SEKME 2: TAKVİM */}
          {homeTab === 'takvim' && (
            <>
      <section id="takvim" className="hh-math-bg hh-premium-section border-b border-slate-200 py-10 sm:py-14">
        <div className="max-w-6xl mx-auto px-3 sm:px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-1 text-xs font-extrabold mb-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {hasScheduleSnapshot
                  ? `Canlı Haftalık Müsaitlik Takvimi • ${availableSlotCount} Boş Saat`
                  : 'Canlı Haftalık Müsaitlik Takvimi'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Özel Ders Müsait Saatlerim
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Size uygun yeşil <strong>Müsait</strong> saatin üzerindeki{' '}
                <strong className="text-emerald-700">Ders Talep Et</strong> butonuna dokunarak 30 saniyede ön kayıt oluşturabilirsiniz.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
              <div className="flex items-center gap-3 text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  {hasScheduleSnapshot ? `Müsait (${availableSlotCount})` : 'Müsait'}
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  Dolu
                </span>
              </div>

              <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setCalendarViewMode('week')}
                  className={`rounded-lg px-3 py-1.5 text-[11px] font-extrabold transition ${
                    calendarViewMode === 'week'
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Haftalık Takvim
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarViewMode('day')}
                  className={`rounded-lg px-3 py-1.5 text-[11px] font-extrabold transition ${
                    calendarViewMode === 'day'
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tek Gün Seç
                </button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12 text-sm text-slate-500">Takvim yükleniyor...</div>
          ) : calendarViewMode === 'week' ? (
            <div className="space-y-2.5">
              <div className="grid grid-cols-7 gap-1 lg:hidden">
                {schedule.map((dayObj, idx) => {
                  const freeCount = dayObj.slots.filter((s) => s.status === 'musait').length;
                  const isToday = dayObj.day === todayTurkishDay;
                  const shortLabel = DAY_SHORT_LABELS[dayObj.day] || dayObj.day.slice(0, 3);
                  return (
                    <button
                      key={dayObj.day}
                      type="button"
                      onClick={() => {
                        document
                          .getElementById(`cal-col-${idx}`)
                          ?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
                      }}
                      className={`rounded-xl py-1.5 px-1 text-center border transition ${
                        isToday
                          ? 'bg-blue-50 border-blue-300 text-blue-800'
                          : 'bg-slate-50 border-slate-200 text-slate-700 active:bg-slate-100'
                      }`}
                    >
                      <div className="text-[11px] font-extrabold leading-tight">{shortLabel}</div>
                      <div
                        className={`text-[9.5px] font-bold leading-tight mt-0.5 ${
                          freeCount > 0 ? 'text-emerald-600' : 'text-slate-400'
                        }`}
                      >
                        {freeCount > 0 ? `${freeCount} boş` : 'Dolu'}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-3xl border border-slate-200 bg-slate-50/50 shadow-sm overflow-hidden">
                <div className="overflow-x-auto snap-x snap-mandatory">
                  <div className="grid grid-flow-col auto-cols-[156px] sm:auto-cols-[172px] lg:auto-cols-auto lg:grid-cols-7 divide-x divide-slate-200">
                    {schedule.map((dayObj, idx) => {
                      const freeCount = dayObj.slots.filter((s) => s.status === 'musait').length;
                      const isToday = dayObj.day === todayTurkishDay;
                      return (
                        <div
                          key={dayObj.day}
                          id={`cal-col-${idx}`}
                          className={`snap-start flex flex-col min-w-0 ${
                            isToday ? 'bg-blue-50/30' : 'bg-white'
                          }`}
                        >
                          <div
                            className={`relative px-3 py-3 border-b border-slate-200 flex items-center justify-between gap-1 ${
                              isToday ? 'bg-blue-50/90' : 'bg-slate-50'
                            }`}
                          >
                            {isToday && (
                              <span className="absolute inset-x-0 top-0 h-1 bg-blue-600" />
                            )}
                            <div className="font-extrabold text-xs sm:text-sm text-slate-900 truncate">
                              {dayObj.day}
                            </div>
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                freeCount > 0
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-200/70 text-slate-500'
                              }`}
                            >
                              {freeCount > 0 ? `${freeCount} Müsait` : 'Dolu'}
                            </span>
                          </div>

                          <div className="p-2 flex flex-col gap-2 flex-1">
                            {dayObj.slots.length === 0 ? (
                              <div className="py-8 text-center text-xs text-slate-400">
                                Kayıtlı saat yok
                              </div>
                            ) : (
                              dayObj.slots.map((slot) => {
                                const isAvailable = slot.status === 'musait';
                                if (!isAvailable) {
                                  return (
                                    <div
                                      key={slot.id}
                                      className="rounded-xl bg-rose-50/70 border border-rose-200/80 px-2.5 py-2 flex items-center justify-between gap-1.5 select-none"
                                    >
                                      <span className="text-[11.5px] font-bold text-slate-600 tabular-nums tracking-tight truncate">
                                        {slot.time}
                                      </span>
                                      <span className="shrink-0 rounded-full bg-rose-100 text-rose-700 px-2 py-0.5 text-[9.5px] font-extrabold">
                                        Dolu
                                      </span>
                                    </div>
                                  );
                                }

                                return (
                                  <button
                                    key={slot.id}
                                    type="button"
                                    onClick={() => {
                                      setSelectedSlot({ day: dayObj.day, ...slot });
                                      setBookingSuccess(null);
                                    }}
                                    className="group w-full rounded-2xl bg-gradient-to-b from-emerald-50/95 via-white to-emerald-50/60 border-2 border-emerald-400 hover:border-emerald-600 p-2.5 text-left shadow-sm hover:shadow-md active:scale-[0.98] transition cursor-pointer"
                                  >
                                    <div className="flex items-center justify-between gap-1">
                                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-extrabold">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        Müsait
                                      </span>
                                    </div>

                                    <div className="text-[12.5px] sm:text-[13px] font-extrabold text-slate-900 mt-1.5 tracking-tight">
                                      {slot.time}
                                    </div>

                                    <div className="mt-2 w-full rounded-xl bg-emerald-600 group-hover:bg-emerald-700 text-white px-2.5 py-1.5 text-[11px] font-extrabold flex items-center justify-between shadow-sm transition">
                                      <span>Ders Talep Et</span>
                                      <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                                    </div>
                                  </button>
                                );
                              })
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between px-1 text-[11px] text-slate-500">
                <span className="lg:hidden font-semibold text-slate-600">
                  ← Sağa-sola kaydırarak tüm haftayı inceleyin • Yeşil butona dokunup ders talep edin
                </span>
                <span className="hidden lg:inline">
                  Size uygun saatin üzerindeki yeşil <strong>Ders Talep Et</strong> butonuna tıklayarak anında ön kayıt oluşturabilirsiniz.
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-5 space-y-4">
              <div className="grid grid-cols-7 gap-1 sm:gap-2">
                {schedule.map((dayObj) => {
                  const freeCount = dayObj.slots.filter((s) => s.status === 'musait').length;
                  const activeDay =
                    (schedule.find((d) => d.day === selectedCalendarDay)?.day ||
                      schedule[0]?.day) === dayObj.day;
                  const shortLabel = DAY_SHORT_LABELS[dayObj.day] || dayObj.day.slice(0, 3);
                  return (
                    <button
                      key={dayObj.day}
                      type="button"
                      onClick={() => setSelectedCalendarDay(dayObj.day)}
                      className={`rounded-xl py-2 px-1 text-center border transition ${
                        activeDay
                          ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs font-extrabold">
                        <span className="sm:hidden">{shortLabel}</span>
                        <span className="hidden sm:inline">{dayObj.day}</span>
                      </div>
                      <div
                        className={`text-[10px] font-bold mt-0.5 ${
                          activeDay
                            ? 'text-emerald-300'
                            : freeCount > 0
                              ? 'text-emerald-600'
                              : 'text-slate-400'
                        }`}
                      >
                        {freeCount > 0 ? `${freeCount} Müsait` : 'Dolu'}
                      </div>
                    </button>
                  );
                })}
              </div>

              {(() => {
                const activeDayObj =
                  schedule.find((d) => d.day === selectedCalendarDay) || schedule[0];
                if (!activeDayObj) return null;
                return (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-sm font-extrabold text-slate-900">
                        {activeDayObj.day} Müsaitlik Durumu
                      </span>
                      <button
                        type="button"
                        onClick={() => setCalendarViewMode('week')}
                        className="text-xs font-bold text-blue-600 hover:text-blue-700"
                      >
                        ← Haftalık Takvime Dön
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 items-start">
                      {activeDayObj.slots.map((slot) => {
                        const isAvailable = slot.status === 'musait';
                        if (!isAvailable) {
                          return (
                            <div
                              key={slot.id}
                              className="rounded-2xl bg-rose-50/70 border border-rose-200/80 p-3 flex flex-col justify-between select-none"
                            >
                              <span className="inline-flex self-start rounded-full bg-rose-100 text-rose-700 px-2 py-0.5 text-[10px] font-extrabold">
                                Dolu
                              </span>
                              <div className="text-xs sm:text-sm font-extrabold text-slate-700 tabular-nums mt-2">
                                {slot.time}
                              </div>
                            </div>
                          );
                        }
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => {
                              setSelectedSlot({ day: activeDayObj.day, ...slot });
                              setBookingSuccess(null);
                            }}
                            className="group rounded-2xl bg-gradient-to-b from-emerald-50 via-white to-emerald-50/70 border-2 border-emerald-400 hover:border-emerald-600 p-3 text-left shadow-sm hover:shadow-md active:scale-[0.98] transition cursor-pointer"
                          >
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-extrabold">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Müsait
                            </span>
                            <div className="text-xs sm:text-sm font-extrabold text-slate-900 mt-2">
                              {slot.time}
                            </div>
                            <div className="mt-2.5 w-full rounded-xl bg-emerald-600 group-hover:bg-emerald-700 text-white px-3 py-2 text-xs font-extrabold flex items-center justify-between shadow-sm">
                              <span>Ders Talep Et</span>
                              <ChevronRight className="w-4 h-4 shrink-0" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </section>

            </>
          )}

          {/* SEKME 3: KAYNAKLAR (Ücretsiz PDF & Ders Kesitleri) */}
          {homeTab === 'kaynaklar' && (
            <div className="space-y-4">
              <div className="max-w-6xl mx-auto px-4 pt-5">
                <div className="inline-flex w-full sm:w-auto rounded-2xl bg-slate-200/80 dark:bg-slate-900/90 p-1.5 border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setResourcesSubTab('pdf')}
                    className={`flex-1 sm:flex-none rounded-xl px-5 py-2.5 text-xs font-extrabold active:scale-[0.98] transition ${
                      resourcesSubTab === 'pdf'
                        ? 'bg-[#0b1230] dark:bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    📄 Ücretsiz PDF ({resources.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setResourcesSubTab('kesitler')}
                    className={`flex-1 sm:flex-none rounded-xl px-5 py-2.5 text-xs font-extrabold active:scale-[0.98] transition ${
                      resourcesSubTab === 'kesitler'
                        ? 'bg-[#0b1230] dark:bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    🎬 Ders Kesitleri & Kankanla Gel
                  </button>
                </div>
              </div>

              {resourcesSubTab === 'pdf' ? (
                <>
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

                  {/^https?:\/\//i.test(String(res.url || '').trim()) ? (
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 w-full rounded-2xl bg-slate-900 hover:bg-blue-700 text-white font-bold px-4 py-3 text-xs active:scale-[0.98] transition"
                    >
                      <Download className="w-4 h-4" />
                      PDF İndir / Görüntüle
                    </a>
                  ) : (
                    <a
                      href={buildWhatsAppUrl(
                        settings.whatsappNumber,
                        `Merhaba ${displayTeacherName} Hocam, ${res.grade} ${res.category || 'Yazılıya Hazırlık'} PDF kaynağı çıktığında haber verir misiniz?`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 w-full rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold px-4 py-3 text-xs active:scale-[0.98] transition"
                    >
                      <Bell className="w-4 h-4" />
                      Çıkınca Haber Ver (WhatsApp)
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 rounded-3xl bg-gradient-to-r from-slate-900 to-blue-900 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-extrabold text-base">
                {resources.some((r) => /^https?:\/\//i.test(String(r.url || '').trim()))
                  ? "PDF'teki sorularda takıldığın yer mi var?"
                  : 'Matematik veya Geometri sorularında takıldığın yer mi var?'}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Birebir özel derslerle eksik konuları birlikte kapatabilir, yazılı ve sınavlara eksiksiz hazırlanabilirsin.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => selectHomeTab('takvim')}
                className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2.5 text-xs active:scale-[0.97] transition"
              >
                Müsait Saatleri Gör
              </button>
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

                </>
              ) : (
                <>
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
                Anlatım tarzımı ve soru çözüm yaklaşımımı kısa Reels videolarından ve sınıf bazlı öne çıkanlardan hemen inceleyebilirsiniz.
              </p>
            </div>
            <a
              href={displayInstagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-4 py-2.5 text-xs font-bold transition self-start"
            >
              <Instagram className="w-4 h-4 text-pink-400" />
              Tüm Videoları Gör
            </a>
          </div>

          {videos.length > 0 && (
            <div className="grid sm:grid-cols-2 gap-5">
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

          <div className="mt-8 rounded-3xl bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-rose-500/20 border border-amber-400/35 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                <Users className="w-4 h-4" />
                Grup Dersi Fırsatı
              </div>
              <h3 className="text-2xl sm:text-3xl font-black tracking-wide text-white uppercase">
                KANKANLA GEL!
              </h3>
              <p className="text-xs sm:text-sm text-slate-200">
                Arkadaşınla birlikte katılabileceğin grup dersi kontenjanları, program detayları ve ücretlendirme için WhatsApp'tan hemen bilgi al.
              </p>
            </div>

            <a
              href={groupClassWaUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-5 py-3.5 text-xs sm:text-sm shadow-lg transition shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Grup Dersi İçin WhatsApp'tan Bilgi Al</span>
            </a>
          </div>

          <div className="mt-10 pt-8 border-t border-white/10">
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

                </>
              )}
            </div>
          )}

          {/* SEKME 4: ANALİZ SİHİRBAZI */}
          {homeTab === 'analiz' && (
            <>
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

              {wizardStep === 1 && (() => {
                const g = String(wizardAnswers.grade || '');
                const adaptedGoals = WIZARD_OPTIONS.goal.map((opt) => {
                  if (!opt.includes('LGS / YKS')) return opt;
                  if (g.includes('8.')) return 'LGS Yeni Nesil Hazırlık';
                  if (g.includes('11.') || g.includes('12.')) return 'YKS (TYT - AYT) Yeni Nesil Hazırlık';
                  return 'Sınavlara & Yeni Nesil Sorulara Hazırlık';
                });
                return (
                <div>
                  <h3 className="font-bold text-slate-900 mb-3">2. Öncelikli hedefimiz nedir?</h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {adaptedGoals.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          setWizardAnswers((p) => ({ ...p, goal: opt }));
                          setWizardStep(2);
                        }}
                        className={`rounded-2xl border p-4 text-left text-sm font-bold active:scale-[0.98] transition ${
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
                );
              })()}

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

              {wizardStep > 0 && (
                <div className="pt-2 flex justify-start">
                  <button
                    type="button"
                    onClick={() => setWizardStep((st) => Math.max(0, st - 1))}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2 text-xs font-extrabold active:scale-[0.97] transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Geri</span>
                  </button>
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

            </>
          )}

          {/* SEKME 5: HAKKIMDA & DİĞER */}
          {homeTab === 'hakkimda' && (
            <div>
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

      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 max-w-4xl mx-auto mb-8">
          <div className="text-center sm:text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Veli & Öğrenci Yorumları</h2>
            <p className="text-sm text-slate-600 mt-1">Birlikte çalıştığımız ailelerin deneyimleri</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowPublicReviewForm((v) => !v);
              setPublicReviewSent(false);
            }}
            className="self-center sm:self-auto inline-flex items-center gap-1.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-4 py-2.5 text-xs sm:text-sm shadow-sm transition"
          >
            <span>{showPublicReviewForm ? 'Formu Kapat' : '✍️ Yorum Ekle'}</span>
          </button>
        </div>

        {showPublicReviewForm && (
          <div className="max-w-2xl mx-auto mb-8 rounded-3xl bg-white border-2 border-indigo-200 p-5 sm:p-6 shadow-md">
            {publicReviewSent ? (
              <div className="text-center py-4 space-y-2">
                <div className="text-2xl">✅</div>
                <div className="font-extrabold text-slate-900 text-sm sm:text-base">
                  Yorumunuz başarıyla iletildi!
                </div>
                <p className="text-xs text-slate-600">
                  Yorumunuz öğretmeniniz tarafından incelenip onaylandıktan sonra burada yayınlanacaktır.
                </p>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!publicReviewForm.author.trim() || !publicReviewForm.text.trim()) return;
                  await persistReviews([
                    {
                      id: `rev-${Date.now()}`,
                      author: publicReviewForm.author.trim(),
                      role: publicReviewForm.role.trim() || 'Veli',
                      rating: Number(publicReviewForm.rating) || 5,
                      text: publicReviewForm.text.trim(),
                      status: 'pending',
                      createdAt: new Date().toISOString(),
                    },
                    ...reviews,
                  ]);
                  setPublicReviewForm({ author: '', role: '', rating: 5, text: '' });
                  setPublicReviewSent(true);
                  notify('Yorumunuz alındı, öğretmen onayından sonra yayınlanacaktır.');
                }}
                className="space-y-3"
              >
                <div className="text-sm font-extrabold text-slate-900">Deneyiminizi Paylaşın</div>
                <p className="text-xs text-slate-500">
                  Gönderilen yorumlar öğretmen onayından sonra yayınlanır.
                </p>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <input
                    required
                    value={publicReviewForm.author}
                    onChange={(e) => setPublicReviewForm((p) => ({ ...p, author: e.target.value }))}
                    placeholder="Adınız (Örn: Ayşe Hanım)"
                    className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm"
                  />
                  <input
                    value={publicReviewForm.role}
                    onChange={(e) => setPublicReviewForm((p) => ({ ...p, role: e.target.value }))}
                    placeholder="Sınıf / Unvan (Örn: 8. Sınıf Velisi)"
                    className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <span>Değerlendirme:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setPublicReviewForm((p) => ({ ...p, rating: star }))}
                      className="p-0.5"
                      aria-label={`${star} yıldız`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= publicReviewForm.rating
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  required
                  rows={3}
                  value={publicReviewForm.text}
                  onChange={(e) => setPublicReviewForm((p) => ({ ...p, text: e.target.value }))}
                  placeholder="Derslerle ilgili düşüncelerinizi yazın..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-5 py-2.5 text-xs sm:text-sm shadow transition"
                  >
                    Yorumu Gönder
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-5">
          {reviews
            .filter((rev) => rev.status !== 'pending')
            .map((rev) => (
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
              Instagram Bio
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
            </div>
          )}
        </div>
      </main>

      {/* SABİT MOBİL ALT MENÜ (5 SEKME) */}
      <nav
        aria-label="Ana uygulama navigasyonu"
        className="lg:hidden shrink-0 relative z-40 border-t border-indigo-400/20 bg-[#0b1230]/95 backdrop-blur pwa-safe-bottom"
      >
        <div className="mx-auto flex max-w-3xl items-center justify-around px-1.5 py-1.5 gap-0.5">
          {[
            { id: 'kesfet', label: 'Ana Sayfa', icon: '🏠' },
            { id: 'takvim', label: 'Takvim', icon: '📅' },
            { id: 'kaynaklar', label: 'Kaynaklar', icon: '📚' },
            { id: 'analiz', label: 'Analiz', icon: '🎯' },
            { id: 'hakkimda', label: 'Hakkımda', icon: '👤' },
          ].map((t) => {
            const active = homeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => selectHomeTab(t.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[10.5px] font-bold active:scale-[0.97] transition ${
                  active
                    ? 'bg-gradient-to-b from-indigo-500/40 to-violet-500/30 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {active && (
                  <span className="absolute top-0 inset-x-4 h-0.5 rounded-full bg-emerald-400" />
                )}
                <span className="text-base leading-none">{t.icon}</span>
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* MODAL 1: SLOT BOOKING REQUEST — AKILLI ÖN-REZERVASYON */}
      {selectedSlot && (
        <div
          className="hh-fade-anim fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelectedSlot(null)}
        >
          <div
            className="hh-sheet-anim bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full max-h-[92dvh] overflow-y-auto p-6 shadow-2xl relative pwa-safe-bottom"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedSlot(null)}
              aria-label="Kapat"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center active:scale-[0.95] transition"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 px-3 py-1 text-xs font-bold mb-2">
              <Calendar className="w-3.5 h-3.5" />
              {selectedSlot.day} • {selectedSlot.time}
            </span>
            <h3 className="text-xl font-extrabold text-slate-900">Akıllı Ders Ön-Rezervasyonu</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Bilgilerinizi seçin, WhatsApp’tan hazır mesajla veya doğrudan sistemden talep iletin.
            </p>

            {!bookingSuccess ? (
              <form onSubmit={handleBookingSubmit} className="mt-4 space-y-3">
                {/* Ders Şekli: Yüz Yüze / Online hızlı seçim */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    Ders Şekli <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 'Adana Yüz Yüze', label: '🏫 Yüz Yüze (Adana)' },
                      { value: 'Online (Tablet Ekranlı)', label: '💻 Online Ders' },
                    ].map((opt) => {
                      const active = bookingForm.lessonType === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setBookingForm((p) => ({ ...p, lessonType: opt.value }))}
                          className={`rounded-xl border px-3 py-2.5 text-xs font-extrabold active:scale-[0.98] transition ${
                            active
                              ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Öğrenci Sınıfı <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={bookingForm.grade}
                    onChange={(e) => setBookingForm((p) => ({ ...p, grade: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {WIZARD_OPTIONS.grade.map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Konu / Kısa Not (İsteğe Bağlı)
                  </label>
                  <textarea
                    rows={2}
                    value={bookingForm.note}
                    onChange={(e) => setBookingForm((p) => ({ ...p, note: e.target.value }))}
                    placeholder="Örn: 8. sınıf LGS yeni nesil sorular / yazılı hazırlık..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Ad Soyad <span className="text-rose-500">*</span>
                    </label>
                    <input
                      required
                      value={bookingForm.parentName}
                      onChange={(e) => setBookingForm((p) => ({ ...p, parentName: e.target.value }))}
                      placeholder="Ad Soyad"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Telefon <span className="text-rose-500">*</span>
                    </label>
                    <input
                      required
                      value={bookingForm.phone}
                      onChange={(e) => setBookingForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="05XX XXX XX XX"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <p className="text-[11px] text-slate-500">
                  <span className="text-rose-500 font-bold">*</span> Sistem üzerinden talep kaydetmek için zorunlu alanlar.
                </p>

                {/* Birincil Aksiyon: WhatsApp ile Formatlı Talep Gönder */}
                {settings.whatsappNumber && (
                  <button
                    type="button"
                    onClick={() => {
                      const waMsg = [
                        `Merhaba ${displayTeacherName} Hocam, özel ders için ön rezervasyon talebi göndermek istiyorum:`,
                        `📅 Gün & Saat: ${selectedSlot.day} • ${selectedSlot.time}`,
                        `🎓 Öğrenci Sınıfı: ${bookingForm.grade}`,
                        `💻 Ders Şekli: ${bookingForm.lessonType}`,
                        bookingForm.parentName.trim() ? `👤 İsim: ${bookingForm.parentName.trim()}` : null,
                        bookingForm.note.trim() ? `📝 Konu / Not: ${bookingForm.note.trim()}` : null,
                      ]
                        .filter(Boolean)
                        .join('\n');
                      const url = buildWhatsAppUrl(settings.whatsappNumber, waMsg);
                      window.open(url, '_blank', 'noopener,noreferrer');
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3 text-sm shadow-md active:scale-[0.98] transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp ile Talep Gönder</span>
                  </button>
                )}

                {/* İkincil Aksiyon: Öğretmen Paneline Sistem Talebi Olarak Kaydet */}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/40 text-white font-extrabold py-2.5 text-xs sm:text-sm shadow-md active:scale-[0.98] transition"
                >
                  Sisteme Ön Talep Olarak Kaydet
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

      {/* MODAL: KVKK AYDINLATMA METNİ */}
      {showKvkkModal && (
        <div
          className="hh-fade-anim fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowKvkkModal(false)}
        >
          <div
            className="hh-sheet-anim bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[85dvh] overflow-y-auto p-6 shadow-2xl border border-slate-200 relative pwa-safe-bottom space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowKvkkModal(false)}
              aria-label="Kapat"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 text-indigo-700 px-3 py-1 text-xs font-extrabold">
              <ShieldCheck className="w-3.5 h-3.5" />
              6698 Sayılı KVKK Aydınlatma Metni
            </div>
            <h3 className="text-lg font-black text-slate-900">
              Kişisel Verilerin Korunması Hakkında Bilgilendirme
            </h3>
            <div className="text-xs text-slate-600 leading-relaxed space-y-2.5">
              <p>
                <strong>Veri Sorumlusu:</strong> {displayTeacherName} (Halil Hoca Matematik & Geometri Özel Ders).
              </p>
              <p>
                <strong>İşlenen Veriler ve Amaç:</strong> Ön rezervasyon formu ve Veli/Öğrenci portalı üzerinden
                paylaşılan ad-soyad, telefon numarası, sınıf seviyesi, ders geçmişi, ödev ve gelişim kayıtları;
                yalnızca özel ders planlaması, veli bilgilendirmesi ve eğitim takibi amacıyla işlenmektedir.
              </p>
              <p>
                <strong>Veri Güvenliği ve Paylaşım:</strong> Kişisel veriler üçüncü kişilere veya ticari kuruluşlara
                aktarılmaz, reklam amacıyla kullanılmaz. Öğrenci takip kayıtları yalnızca ilgili erişim koduyla
                yetkilendirilmiş veli/öğrenci ve öğretmen tarafından görüntülenir.
              </p>
              <p>
                <strong>Haklarınız:</strong> KVKK’nın 11. maddesi kapsamındaki veri erişim, düzeltme ve silme
                taleplerinizi WhatsApp iletişim hattımız üzerinden doğrudan iletebilirsiniz.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowKvkkModal(false)}
              className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold py-2.5 text-xs sm:text-sm transition"
            >
              Anladım, Kapat
            </button>
          </div>
        </div>
      )}

      {/* MODAL 2: TEACHER ADMIN PANEL */}
      {showAdminModal && (
        <div className={adminAuthenticated ? 'fixed inset-0 z-50 hh-shell hh-math-bg flex flex-col overflow-hidden hh-fade-anim' : 'fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto'}>
          <div className={adminAuthenticated ? 'flex flex-col flex-1 min-h-0 w-full max-w-4xl mx-auto relative pwa-safe-top' : 'bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl relative'}>
            <button
              onClick={() => setShowAdminModal(false)}
              className="absolute top-[calc(env(safe-area-inset-top,0px)+0.75rem)] right-4 z-20 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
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
              <>
              <div id="admin-scroll" key={adminTab} className="hh-tab-anim flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 pb-6 space-y-5">
                <div className="sticky top-0 z-10 -mx-4 px-4 py-3 bg-white/95 backdrop-blur border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 pr-14">
                  <div className="flex items-center gap-2.5">
                    {(adminTab !== 'talepler' || adminTabHistory.length > 0) && (
                      <button
                        type="button"
                        onClick={goBackAdminTab}
                        className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-2.5 py-2 text-xs font-extrabold active:scale-[0.96] transition shrink-0"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Geri</span>
                      </button>
                    )}
                    <div>
                      <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">Öğretmen Yönetim Paneli</h3>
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
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ThemeSwitcher theme={appTheme} onChange={setAppTheme} />
                    <button
                      onClick={handleAdminLogout}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-2 text-xs font-bold text-slate-700"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Kilitle
                    </button>
                  </div>
                </div>

                {adminTab === 'bildirimler' && (
                  <AdminNotificationCenter
                    adminSession={adminSession}
                    onAdminSessionEstablished={(sess) => {
                      setAdminSession(sess);
                      if (sess) setAdminServerError('');
                    }}
                    adminServerError={adminServerError}
                    students={students}
                    onNotifyToast={notify}
                  />
                )}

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

                {adminTab === 'takvim' && (
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-indigo-50/80 border border-indigo-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="text-xs text-slate-700">
                        <strong className="text-slate-900">Güncel Haftalık Program Şablonu:</strong>{' '}
                        9 dolu özel ders + 17 müsait saat dilimini tek dokunuşla canlı takvime aktarabilirsiniz.
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await persistSchedule(DEFAULT_SCHEDULE);
                          notify('Güncel haftalık takvim canlıya kaydedildi!');
                        }}
                        className="shrink-0 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-4 py-2 text-xs shadow-sm active:scale-[0.97] transition"
                      >
                        📅 Güncel Programı Canlıya Uygula
                      </button>
                    </div>
                    <form onSubmit={handleAddSlot} className="flex flex-wrap gap-2 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                      <select
                        value={newSlotDay}
                        onChange={(e) => setNewSlotDay(e.target.value)}
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold bg-white"
                      >
                        {schedule.map((d) => (
                          <option key={d.day}>{d.day}</option>
                        ))}
                      </select>
                      <input
                        value={newSlotTime}
                        onChange={(e) => setNewSlotTime(e.target.value)}
                        placeholder="Yeni saat (Örn: 20:00 - 21:00)"
                        className="flex-1 min-w-[160px] rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-slate-900 text-white font-bold px-4 py-2 text-xs"
                      >
                        + Saat Ekle
                      </button>
                    </form>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-slate-500">
                        {adminCalendarView === 'week'
                          ? 'Saate dokunarak MÜSAİT / DOLU değiştirin:'
                          : 'Seçili günün saatlerini düzenleyin veya silin:'}
                      </span>
                      <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 shrink-0">
                        <button
                          type="button"
                          onClick={() => setAdminCalendarView('week')}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                            adminCalendarView === 'week'
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-600'
                          }`}
                        >
                          Haftalık Takvim
                        </button>
                        <button
                          type="button"
                          onClick={() => setAdminCalendarView('day')}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                            adminCalendarView === 'day'
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-600'
                          }`}
                        >
                          Gün / Saat Sil
                        </button>
                      </div>
                    </div>

                    {adminCalendarView === 'week' ? (
                      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                        <div className="grid grid-cols-7 divide-x divide-slate-200 bg-slate-50 border-b border-slate-200">
                          {schedule.map((d) => {
                            const shortLabel = DAY_SHORT_LABELS[d.day] || d.day.slice(0, 3);
                            const freeCount = d.slots.filter((s) => s.status === 'musait').length;
                            return (
                              <button
                                key={d.day}
                                type="button"
                                onClick={() => {
                                  setNewSlotDay(d.day);
                                  setAdminCalendarView('day');
                                }}
                                className="px-1 py-2 text-center hover:bg-slate-100 transition"
                              >
                                <div className="text-[11px] sm:text-xs font-extrabold text-slate-900">
                                  <span className="md:hidden">{shortLabel}</span>
                                  <span className="hidden md:inline">{d.day}</span>
                                </div>
                                <div className="text-[9.5px] font-bold text-emerald-600">
                                  {freeCount}/{d.slots.length}
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        <div className="grid grid-cols-7 divide-x divide-slate-100">
                          {schedule.map((d) => (
                            <div key={d.day} className="p-1 sm:p-1.5 flex flex-col gap-1.5 min-w-0">
                              {d.slots.map((s) => {
                                const isAvail = s.status === 'musait';
                                const t = splitSlotTime(s.time);
                                return (
                                  <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => toggleSlotStatus(d.day, s.id)}
                                    className={`w-full rounded-lg px-1 py-1.5 text-center border transition min-h-[48px] flex flex-col justify-center ${
                                      isAvail
                                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                                        : 'bg-slate-100 border-slate-200 text-slate-400'
                                    }`}
                                  >
                                    <div className="text-[10.5px] sm:text-xs font-extrabold leading-tight">
                                      {t.start}
                                    </div>
                                    {t.hasRange && (
                                      <div className="text-[9px] opacity-75 leading-tight">
                                        {t.end}
                                      </div>
                                    )}
                                    <div
                                      className={`text-[8.5px] font-extrabold mt-0.5 ${
                                        isAvail ? 'text-emerald-700' : 'text-slate-400'
                                      }`}
                                    >
                                      {isAvail ? 'AÇIK' : 'DOLU'}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid grid-cols-7 gap-1">
                          {schedule.map((d) => {
                            const shortLabel = DAY_SHORT_LABELS[d.day] || d.day.slice(0, 3);
                            const active = newSlotDay === d.day;
                            return (
                              <button
                                key={d.day}
                                type="button"
                                onClick={() => setNewSlotDay(d.day)}
                                className={`rounded-xl py-2 px-1 text-center text-xs font-extrabold border transition ${
                                  active
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : 'bg-slate-50 text-slate-700 border-slate-200'
                                }`}
                              >
                                {shortLabel}
                              </button>
                            );
                          })}
                        </div>

                        {(() => {
                          const activeDay =
                            schedule.find((d) => d.day === newSlotDay) || schedule[0];
                          if (!activeDay) return null;
                          return (
                            <div className="rounded-2xl border border-slate-200 p-3.5 space-y-2">
                              <div className="font-extrabold text-sm text-slate-900">
                                {activeDay.day} Saatleri
                              </div>
                              {activeDay.slots.length === 0 ? (
                                <p className="text-xs text-slate-400 py-2">
                                  Bu güne henüz saat eklenmemiş.
                                </p>
                              ) : (
                                <div className="grid sm:grid-cols-2 gap-2">
                                  {activeDay.slots.map((s) => (
                                    <div key={s.id} className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => toggleSlotStatus(activeDay.day, s.id)}
                                        className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold text-left border transition ${
                                          s.status === 'musait'
                                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                            : 'bg-slate-100 border-slate-200 text-slate-500'
                                        }`}
                                      >
                                        {s.time} — {s.status === 'musait' ? 'MÜSAİT' : 'DOLU'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteSlot(activeDay.day, s.id)}
                                        className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 border border-rose-100"
                                        title="Saati Sil"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                )}

                {adminTab === 'ogrenciler' && (
                  <div className="space-y-6">
                    <div className="rounded-2xl bg-gradient-to-r from-[#0b1230] via-indigo-950 to-slate-900 text-white p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 border border-indigo-400/25 shadow-sm">
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-black">🖨️ Ödev & Yazılı PDF Üretici</div>
                        <div className="text-[11px] text-sky-200">
                          MEB kazanımı seçin, kişisel soru havuzunuzdan anında yazdırılabilir PDF çıkarın.
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setWorksheetStudentOverride(editingStudent || null);
                          setShowWorksheetGenerator(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black px-3.5 py-2 text-xs shadow active:scale-[0.97] transition shrink-0"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>PDF Oluştur</span>
                      </button>
                    </div>

                    <form onSubmit={handleAddStudent} className="grid sm:grid-cols-5 gap-2 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                      <input
                        required
                        value={newStudentForm.code}
                        onChange={(e) => setNewStudentForm((p) => ({ ...p, code: e.target.value }))}
                        placeholder="Öğrenci Kodu (Örn: KEREM-8A)"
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
                          {students.map((s) => {
                            const pendingApprovalCount = (s.homeworks || []).filter(
                              (hw) => hw.studentSubmitted && hw.status !== 'Tamamlandı'
                            ).length;
                            const pendingQCount = (s.askedQuestions || []).filter(
                              (q) => q.status === 'waiting'
                            ).length;
                            return (
                              <button
                                key={s.code}
                                onClick={() => {
                                  setEditingStudentCode(s.code);
                                  setEditingTopicId(null);
                                  setEditingHwId(null);
                                  setStudentModule(null);
                                }}
                                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold border ${
                                  editingStudent?.code === s.code
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : pendingApprovalCount > 0 || pendingQCount > 0
                                      ? 'bg-indigo-50 border-indigo-300 text-indigo-900'
                                      : 'bg-white border-slate-200 text-slate-700'
                                }`}
                              >
                                <span>
                                  {s.name} ({s.code})
                                </span>
                                {pendingApprovalCount > 0 && (
                                  <span className="rounded-full bg-indigo-600 text-white px-1.5 py-0.5 text-[10px] font-extrabold">
                                    🔔 {pendingApprovalCount}
                                  </span>
                                )}
                                {pendingQCount > 0 && (
                                  <span className="rounded-full bg-fuchsia-600 text-white px-1.5 py-0.5 text-[10px] font-extrabold">
                                    ❓ {pendingQCount}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                        {editingStudent && (() => {
                          const normCode = String(editingStudent.code || '').toUpperCase();
                          const pushCounts = studentPushMap[normCode] || {
                            parentDevices: 0,
                            studentDevices: 0,
                          };
                          const portalUrl = `${window.location.origin}/veli`;
                          const inviteMsg =
                            `Merhaba, ${editingStudent.name} için işlenen ders konularının ve verilen ödevlerin telefonunuza anında bildirim olarak gelmesi için:\n\n` +
                            `1) ${portalUrl} adresini açın ve üstteki "iPhone'a Ekle" (Safari -> Paylaş -> Ana Ekrana Ekle) veya "Android'e Ekle" (Chrome -> Uygulamayı Yükle) adımıyla uygulamayı telefonunuza kurun.\n` +
                            `2) Uygulamayı açıp "Veli Girişi" sekmesinden Öğrenci Kodunu girin: ${editingStudent.code}\n` +
                            `3) Açılan ekranda "Bildirimleri Etkinleştir" butonuna bir kez dokunun.\n\n` +
                            `Sevgiler, Halil Şenlen (Halilhocamat)`;
                          const waInviteHref = `https://wa.me/?text=${encodeURIComponent(inviteMsg)}`;
                          const waitingQCount = (editingStudent.askedQuestions || []).filter(
                            (q) => q.status === 'waiting'
                          ).length;

                          return (
                            <div className="rounded-2xl border border-slate-200 p-5 space-y-5">
                              <div className="flex flex-wrap items-center justify-between gap-3">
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
<div className="grid grid-cols-3 gap-2">
{[
  ['odev', '📝 Ödev Ver'],
  ['konu', '📚 İşlenen Konu'],
  ['ders', '🎓 Yapılan Ders'],
  ['mufredat', '🧭 Müfredat'],
  ['planla', '📅 Ders Planla'],
  ['deneme', '📈 Deneme/Grafik'],
  ['sorular', waitingQCount > 0 ? `❓ Sorular (${waitingQCount})` : '❓ Sorular'],
  ['xp', '⭐ XP Ver'],
].map(([id, label]) => (
  <button
    key={id}
    type="button"
    onClick={() => setStudentModule(id)}
    className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-extrabold py-3 px-1.5 shadow active:scale-[0.98]"
  >
    {label}
  </button>
))}
  <button
    type="button"
    onClick={() => {
      setWorksheetStudentOverride(editingStudent);
      setShowWorksheetGenerator(true);
    }}
    className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-extrabold py-3 px-1.5 shadow active:scale-[0.98]"
  >
    🖨️ Ödev/Yazılı PDF
  </button>
</div>

                              <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/90 via-white to-blue-50/60 p-4 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
                                    <Bell className="w-4 h-4 text-emerald-600 shrink-0" />
                                    <span>Veli & Öğrenci Otomatik Bildirim Bağlantısı</span>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                                    <span
                                      className={`px-2.5 py-0.5 rounded-full border ${
                                        pushCounts.parentDevices > 0
                                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                          : 'bg-amber-100 text-amber-800 border-amber-300'
                                      }`}
                                    >
                                      {pushCounts.parentDevices > 0
                                        ? `👨‍👩‍👧 Veli Bildirimi: Açık (${pushCounts.parentDevices} Cihaz)`
                                        : '👨‍👩‍👧 Veli Telefon Bildirimi: Henüz Açılmadı'}
                                    </span>
                                    <span
                                      className={`px-2.5 py-0.5 rounded-full border ${
                                        pushCounts.studentDevices > 0
                                          ? 'bg-blue-100 text-blue-800 border-blue-300'
                                          : 'bg-slate-100 text-slate-600 border-slate-200'
                                      }`}
                                    >
                                      {pushCounts.studentDevices > 0
                                        ? `🎓 Öğrenci: Açık (${pushCounts.studentDevices} Cihaz)`
                                        : '🎓 Öğrenci: Kapalı'}
                                    </span>
                                  </div>
                                </div>

                                <p className="text-[11px] text-slate-600 leading-relaxed">
                                  Aşağıdan <strong>+ Konu Ekle</strong>, <strong>+ Ödev Ekle</strong> veya ödevde{' '}
                                  <strong>Tamamlandı / Eksik</strong> seçtiğinizde <strong>{editingStudent.name}</strong>{' '}
                                  velisine otomatik bildirim gider.
                                </p>

                                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                  <button
                                    type="button"
                                    disabled={summaryPushBusy}
                                    onClick={async () => {
                                      if (!adminSession?.token) {
                                        notify('Önce Bildirim Merkezi sekmesinden sunucu oturumunu doğrulayın.', 'error');
                                        return;
                                      }
                                      setSummaryPushBusy(true);
                                      try {
                                        const latestTopicObj = (editingStudent.topics || [])[0];
                                        const latestTopic = latestTopicObj
                                          ? `${latestTopicObj.title} (${latestTopicObj.date || 'Son Ders'})`
                                          : '';
                                        const activeHws = (editingStudent.homeworks || [])
                                          .filter((h) => h.status !== 'Tamamlandı')
                                          .slice(0, 2)
                                          .map((h) => h.title);
                                        const res = await triggerAutomaticNotificationFromAdmin(adminSession.token, {
                                          eventType: 'parent_lesson_summary',
                                          studentCode: editingStudent.code,
                                          studentName: editingStudent.name,
                                          latestTopic,
                                          activeHomeworksText: activeHws.join(', '),
                                          clientHints: { students },
                                        });
                                        if (res?.ok) {
                                          notifyParentPushResult(
                                            'Ders & ödev özeti oluşturuldu',
                                            res.parentRes,
                                            editingStudent.name
                                          );
                                          refreshStudentPushMap(adminSession.token);
                                        } else {
                                          notify(res?.error || 'Bildirim gönderilemedi.', 'error');
                                        }
                                      } finally {
                                        setSummaryPushBusy(false);
                                      }
                                    }}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-extrabold px-3.5 py-2 shadow-sm transition"
                                  >
                                    <Bell className="w-3.5 h-3.5" />
                                    {summaryPushBusy
                                      ? 'Gönderiliyor...'
                                      : '📲 Veliye Konu & Ödev Özeti Bildirimi Gönder'}
                                  </button>

                                  <a
                                    href={waInviteHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold px-3.5 py-2 transition"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                                    Veliye Bildirim Kurulum Daveti (WhatsApp)
                                  </a>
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

{studentModule && (
<div className="hh-fade-anim fixed inset-0 z-[70] bg-slate-950/60 flex items-end sm:items-center justify-center" onClick={() => setStudentModule(null)}>
<div className="hh-sheet-anim w-full sm:max-w-3xl max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-3xl sm:rounded-3xl bg-white p-4 space-y-3 pwa-safe-bottom" onClick={(e) => e.stopPropagation()}>
<div className="sticky -top-4 -mx-4 -mt-4 px-4 py-3 bg-white/95 backdrop-blur border-b border-slate-200 flex items-center justify-between z-10">
<div className="text-sm font-black text-slate-900">{editingStudent.name} · {({odev: 'Ödev Ver',konu: 'İşlenen Konu',ders: 'Yapılan Ders',mufredat: 'Müfredat',planla: 'Ders Planla',deneme: 'Deneme / Grafik',sorular: 'Öğrenci Soruları (Sorumu Sor)',xp: 'XP Ver'})[studentModule]}</div>
<button type="button" onClick={() => setStudentModule(null)} className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-extrabold text-slate-700">Kapat ✕</button>
</div>
                              {studentModule === 'konu' && (
<>
<div className="rounded-2xl bg-indigo-50/60 border border-indigo-200 p-4 space-y-2">
<div className="text-xs font-extrabold text-slate-900">📚 Müfredattan Konu / Kazanım Seç (tek tıkla ekle)</div>
<CurriculumTopicPicker
  student={editingStudent}
  onUpdateStudentCurriculum={({ curriculumTrack, curriculumProgress }) =>
    updateCurrentStudent((s) => ({ ...s, curriculumTrack, curriculumProgress }))
  }
  onPick={handlePickCurriculumTopic}
/>
</div>
                              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="text-xs font-extrabold text-slate-800">
                                    İşlenen Ders Konuları (Ekle / Düzenle / Sil)
                                  </div>
                                  <span className="text-[11px] font-bold text-emerald-700">
                                    Otomatik Veli & Öğrenci Bildirimi Aktif
                                  </span>
                                </div>
                                <div className="grid sm:grid-cols-3 gap-2">
                                  <input
                                    value={newTopicDate}
                                    onChange={(e) => setNewTopicDate(e.target.value)}
                                    placeholder="Tarih (Örn: 18 Aralık)"
                                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white"
                                  />
                                  <input
                                    value={newTopicTitle}
                                    onChange={(e) => setNewTopicTitle(e.target.value)}
                                    placeholder="İşlenen konu başlığı"
                                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white"
                                  />
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      if (!newTopicTitle.trim()) return;
                                      const topicId = String(Date.now());
                                      const topicDate = newTopicDate.trim() || 'Bugün';
                                      const topicTitle = newTopicTitle.trim();
                                      const targetCode = editingStudent.code;
                                      const targetName = editingStudent.name;
                                      const nextStudents = await updateCurrentStudent(
                                        (s) => ({
                                          ...s,
                                          topics: [
                                            {
                                              id: topicId,
                                              date: topicDate,
                                              title: topicTitle,
                                              status: 'Tamamlandı',
                                            },
                                            ...(s.topics || []),
                                          ],
                                        }),
                                        { silent: true }
                                      );
                                      setNewTopicTitle('');
                                      setNewTopicDate('');
                                      if (adminSession?.token) {
                                        const res = await triggerAutomaticNotificationFromAdmin(adminSession.token, {
                                          eventType: 'new_topic',
                                          studentCode: targetCode,
                                          studentName: targetName,
                                          topicId,
                                          topicTitle,
                                          topicDate,
                                          topicStatus: 'Tamamlandı',
                                          clientHints: { students: nextStudents },
                                        });
                                        if (res?.ok) {
                                          notifyParentPushResult('İşlenen konu eklendi', res.parentRes, targetName);
                                        } else {
                                          notify('Konu kaydedildi.');
                                        }
                                      } else {
                                        notify('Konu kaydedildi.');
                                      }
                                    }}
                                    className="rounded-lg bg-slate-900 text-white text-xs font-bold py-1.5 px-3"
                                  >
                                    + Konu Ekle & Veliye Bildir
                                  </button>
                                </div>

                                <div className="space-y-2 pt-1">
                                  {(editingStudent.topics || []).length === 0 ? (
                                    <p className="text-xs text-slate-400">Henüz konu kaydı yok.</p>
                                  ) : (
                                    (editingStudent.topics || []).map((t) => (
                                      <div
                                        key={t.id}
                                        className="bg-white rounded-xl border border-slate-200 p-2.5 text-xs"
                                      >
                                        {editingTopicId === t.id ? (
                                          <div className="grid sm:grid-cols-12 gap-2 items-center">
                                            <input
                                              value={topicDraft.date}
                                              onChange={(e) => setTopicDraft((p) => ({ ...p, date: e.target.value }))}
                                              placeholder="Tarih"
                                              className="sm:col-span-3 rounded-lg border border-slate-300 px-2 py-1 text-xs"
                                            />
                                            <input
                                              value={topicDraft.title}
                                              onChange={(e) => setTopicDraft((p) => ({ ...p, title: e.target.value }))}
                                              placeholder="Konu başlığı"
                                              className="sm:col-span-5 rounded-lg border border-slate-300 px-2 py-1 text-xs"
                                            />
                                            <select
                                              value={topicDraft.status}
                                              onChange={(e) => setTopicDraft((p) => ({ ...p, status: e.target.value }))}
                                              className="sm:col-span-2 rounded-lg border border-slate-300 px-2 py-1 text-xs"
                                            >
                                              <option value="Tamamlandı">Tamamlandı</option>
                                              <option value="Sıradaki Konu">Sıradaki Konu</option>
                                            </select>
                                            <div className="sm:col-span-2 flex items-center justify-end gap-1">
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  if (!topicDraft.title.trim()) return;
                                                  updateCurrentStudent((s) => ({
                                                    ...s,
                                                    topics: (s.topics || []).map((item) =>
                                                      item.id === t.id
                                                        ? {
                                                            ...item,
                                                            date: topicDraft.date.trim() || item.date,
                                                            title: topicDraft.title.trim(),
                                                            status: topicDraft.status,
                                                          }
                                                        : item
                                                    ),
                                                  }));
                                                  setEditingTopicId(null);
                                                }}
                                                className="p-1.5 rounded-lg bg-emerald-600 text-white"
                                                title="Kaydet"
                                              >
                                                <Check className="w-3.5 h-3.5" />
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => setEditingTopicId(null)}
                                                className="p-1.5 rounded-lg bg-slate-100 text-slate-600"
                                                title="İptal"
                                              >
                                                <X className="w-3.5 h-3.5" />
                                              </button>
                                            </div>
                                          </div>
                                        ) : (
                                          <div className="flex items-center justify-between gap-2">
                                            <div className="min-w-0">
                                              <span className="text-slate-400 font-semibold mr-2">{t.date}</span>
                                              <span className="font-bold text-slate-800">{t.title}</span>
                                              <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                                                {t.status}
                                              </span>
                                            </div>
                                            <div className="flex items-center gap-1 shrink-0">
                                              <button
                                                type="button"
                                                onClick={async () => {
                                                  if (!adminSession?.token) {
                                                    notify('Önce Bildirim Merkezi sekmesinden sunucu oturumunu doğrulayın.', 'error');
                                                    return;
                                                  }
                                                  const res = await triggerAutomaticNotificationFromAdmin(adminSession.token, {
                                                    eventType: 'new_topic',
                                                    studentCode: editingStudent.code,
                                                    studentName: editingStudent.name,
                                                    topicId: `${t.id}_resend_${Math.floor(Date.now() / 30000)}`,
                                                    topicTitle: t.title,
                                                    topicDate: t.date || 'Bugün',
                                                    topicStatus: t.status || 'Tamamlandı',
                                                    clientHints: { students },
                                                  });
                                                  if (res?.ok) {
                                                    notifyParentPushResult('Konu bildirimi gönderildi', res.parentRes, editingStudent.name);
                                                  }
                                                }}
                                                className="px-2 py-1 rounded-lg text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                                                title="Bu konuyu veliye bildirim olarak gönder"
                                              >
                                                📲 Veliye Bildir
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setEditingTopicId(t.id);
                                                  setTopicDraft({
                                                    date: t.date || '',
                                                    title: t.title || '',
                                                    status: t.status || 'Tamamlandı',
                                                  });
                                                }}
                                                className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50"
                                                title="Düzenle"
                                              >
                                                <Pencil className="w-3.5 h-3.5" />
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  updateCurrentStudent((s) => ({
                                                    ...s,
                                                    topics: (s.topics || []).filter((item) => item.id !== t.id),
                                                  }))
                                                }
                                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                                                title="Sil"
                                              >
                                                <Trash2 className="w-3.5 h-3.5" />
                                              </button>
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    ))
                                  )}
                                </div>
                              </div>
</>
                              )}
                              {studentModule === 'odev' && (
<>
                              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="text-xs font-extrabold text-slate-800">
                                    Verilen Ödevler (Ekle / Düzenle / Sil)
                                  </div>
                                  <span className="text-[11px] font-bold text-emerald-700">
                                    Otomatik Veli & Öğrenci Bildirimi Aktif
                                  </span>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-2">
                                  <input
                                    value={newHwTitle}
                                    onChange={(e) => setNewHwTitle(e.target.value)}
                                    placeholder="Yeni ödev açıklaması (Örn: Üslü İfadeler 30 Soru)"
                                    className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white"
                                  />
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      if (!newHwTitle.trim()) return;
                                      const hwId = String(Date.now());
                                      const hwTitle = newHwTitle.trim();
                                      const targetCode = editingStudent.code;
                                      const targetName = editingStudent.name;
                                      const nextStudents = await updateCurrentStudent(
                                        (s) => ({
                                          ...s,
                                          homeworks: [
                                            { id: hwId, title: hwTitle, status: 'Devam Ediyor' },
                                            ...(s.homeworks || []),
                                          ],
                                        }),
                                        { silent: true }
                                      );
                                      setNewHwTitle('');
                                      if (adminSession?.token) {
                                        const res = await triggerAutomaticNotificationFromAdmin(adminSession.token, {
                                          eventType: 'new_homework',
                                          studentCode: targetCode,
                                          studentName: targetName,
                                          homeworkId: hwId,
                                          homeworkTitle: hwTitle,
                                          clientHints: { students: nextStudents },
                                        });
                                        if (res?.ok) {
                                          notifyParentPushResult('Yeni ödev eklendi', res.parentRes, targetName);
                                        } else {
                                          notify('Ödev kaydedildi.');
                                        }
                                      } else {
                                        notify('Ödev kaydedildi.');
                                      }
                                    }}
                                    className="rounded-lg bg-slate-900 text-white text-xs font-bold py-1.5 px-4"
                                  >
                                    + Ödev Ekle & Veliye Bildir
                                  </button>
                                </div>

                                <div className="space-y-2 pt-1">
                                  {(editingStudent.homeworks || []).length === 0 ? (
                                    <p className="text-xs text-slate-400">Henüz ödev kaydı yok.</p>
                                  ) : (
                                    (editingStudent.homeworks || []).map((h) => {
                                      const awaitingApproval =
                                        Boolean(h.studentSubmitted) && h.status !== 'Tamamlandı';
                                      return (
                                        <div
                                          key={h.id}
                                          className={`rounded-xl border p-2.5 text-xs ${
                                            awaitingApproval
                                              ? 'bg-indigo-50/70 border-indigo-300 border-l-4 border-l-indigo-600'
                                              : 'bg-white border-slate-200'
                                          }`}
                                        >
                                          {editingHwId === h.id ? (
                                            <div className="grid sm:grid-cols-12 gap-2 items-center">
                                              <input
                                                value={hwDraft.title}
                                                onChange={(e) => setHwDraft((p) => ({ ...p, title: e.target.value }))}
                                                placeholder="Ödev başlığı"
                                                className="sm:col-span-7 rounded-lg border border-slate-300 px-2 py-1 text-xs"
                                              />
                                              <select
                                                value={hwDraft.status}
                                                onChange={(e) => setHwDraft((p) => ({ ...p, status: e.target.value }))}
                                                className="sm:col-span-3 rounded-lg border border-slate-300 px-2 py-1 text-xs"
                                              >
                                                <option value="Tamamlandı">Tamamlandı</option>
                                                <option value="Devam Ediyor">Devam Ediyor</option>
                                                <option value="Eksik">Eksik</option>
                                              </select>
                                              <div className="sm:col-span-2 flex items-center justify-end gap-1">
                                                <button
                                                  type="button"
                                                  onClick={async () => {
                                                    if (!hwDraft.title.trim()) return;
                                                    const nextTitle = hwDraft.title.trim();
                                                    const nextStatus = hwDraft.status;
                                                    const statusChanged = nextStatus !== h.status;
                                                    const targetCode = editingStudent.code;
                                                    const targetName = editingStudent.name;
                                                    const nextStudents = await updateCurrentStudent(
                                                      (s) => ({
                                                        ...s,
                                                        homeworks: (s.homeworks || []).map((item) =>
                                                          item.id === h.id
                                                            ? {
                                                                ...item,
                                                                title: nextTitle,
                                                                status: nextStatus,
                                                                studentSubmitted:
                                                                  nextStatus === 'Eksik'
                                                                    ? false
                                                                    : item.studentSubmitted,
                                                              }
                                                            : item
                                                        ),
                                                      }),
                                                      { silent: statusChanged && (nextStatus === 'Tamamlandı' || nextStatus === 'Eksik') }
                                                    );
                                                    setEditingHwId(null);
                                                    if (
                                                      statusChanged &&
                                                      (nextStatus === 'Tamamlandı' || nextStatus === 'Eksik') &&
                                                      adminSession?.token
                                                    ) {
                                                      const res = await triggerAutomaticNotificationFromAdmin(
                                                        adminSession.token,
                                                        {
                                                          eventType: 'homework_status',
                                                          studentCode: targetCode,
                                                          studentName: targetName,
                                                          homeworkId: h.id,
                                                          homeworkTitle: nextTitle,
                                                          homeworkStatus: nextStatus,
                                                          clientHints: { students: nextStudents },
                                                        }
                                                      );
                                                      if (res?.ok && res?.parentRes) {
                                                        notifyParentPushResult(
                                                          `Ödev "${nextStatus}" işaretlendi`,
                                                          res.parentRes,
                                                          targetName
                                                        );
                                                      }
                                                    }
                                                  }}
                                                  className="p-1.5 rounded-lg bg-emerald-600 text-white"
                                                  title="Kaydet"
                                                >
                                                  <Check className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={() => setEditingHwId(null)}
                                                  className="p-1.5 rounded-lg bg-slate-100 text-slate-600"
                                                  title="İptal"
                                                >
                                                  <X className="w-3.5 h-3.5" />
                                                </button>
                                              </div>
                                            </div>
                                          ) : (
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                              <div className="min-w-0 space-y-1">
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                  <span className="font-bold text-slate-800">{h.title}</span>
                                                  <span
                                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                                      h.status === 'Tamamlandı'
                                                        ? 'bg-emerald-100 text-emerald-700'
                                                        : awaitingApproval
                                                          ? 'bg-indigo-600 text-white'
                                                          : h.status === 'Eksik'
                                                            ? 'bg-rose-100 text-rose-700'
                                                            : 'bg-amber-100 text-amber-700'
                                                    }`}
                                                  >
                                                    {awaitingApproval
                                                      ? '🔔 Öğrenci Bitirdim Dedi (Onay Bekliyor)'
                                                      : h.status}
                                                  </span>
                                                </div>
                                                {h.studentNote && (
                                                  <div className="text-[11px] font-semibold text-indigo-900 bg-white/90 border border-indigo-200 rounded-lg px-2 py-0.5 inline-block">
                                                    💬 Öğrenci Notu: “{h.studentNote}”
                                                  </div>
                                                )}
                                              </div>
                                              <div className="flex flex-wrap items-center gap-1 shrink-0">
                                                {h.status !== 'Tamamlandı' && (
                                                  <button
                                                    type="button"
                                                    onClick={async () => {
                                                      const targetCode = editingStudent.code;
                                                      const targetName = editingStudent.name;
                                                      const nextStudents = await updateCurrentStudent(
                                                        (s) => ({
                                                          ...s,
                                                          homeworks: (s.homeworks || []).map((item) =>
                                                            item.id === h.id ? { ...item, status: 'Tamamlandı' } : item
                                                          ),
                                                        }),
                                                        { silent: true }
                                                      );
                                                      if (adminSession?.token) {
                                                        const res = await triggerAutomaticNotificationFromAdmin(
                                                          adminSession.token,
                                                          {
                                                            eventType: 'homework_status',
                                                            studentCode: targetCode,
                                                            studentName: targetName,
                                                            homeworkId: h.id,
                                                            homeworkTitle: h.title,
                                                            homeworkStatus: 'Tamamlandı',
                                                            clientHints: { students: nextStudents },
                                                          }
                                                        );
                                                        if (res?.ok && res?.parentRes) {
                                                          notifyParentPushResult(
                                                            'Ödev onaylandı ve tamamlandı',
                                                            res.parentRes,
                                                            targetName
                                                          );
                                                          return;
                                                        }
                                                      }
                                                      notify('Ödev tamamlandı olarak güncellendi.');
                                                    }}
                                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
                                                      awaitingApproval
                                                        ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                                                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                                    }`}
                                                    title="Tamamlandı işaretle ve veliye bildir"
                                                  >
                                                    {awaitingApproval ? '✓ Onayla (Tamamlandı)' : '✓ Tamamlandı'}
                                                  </button>
                                                )}
                                                {h.status !== 'Eksik' && (
                                                  <button
                                                    type="button"
                                                    onClick={async () => {
                                                      const targetCode = editingStudent.code;
                                                      const targetName = editingStudent.name;
                                                      const nextStudents = await updateCurrentStudent(
                                                        (s) => ({
                                                          ...s,
                                                          homeworks: (s.homeworks || []).map((item) =>
                                                            item.id === h.id
                                                              ? { ...item, status: 'Eksik', studentSubmitted: false }
                                                              : item
                                                          ),
                                                        }),
                                                        { silent: true }
                                                      );
                                                      if (adminSession?.token) {
                                                        const res = await triggerAutomaticNotificationFromAdmin(
                                                          adminSession.token,
                                                          {
                                                            eventType: 'homework_status',
                                                            studentCode: targetCode,
                                                            studentName: targetName,
                                                            homeworkId: h.id,
                                                            homeworkTitle: h.title,
                                                            homeworkStatus: 'Eksik',
                                                            clientHints: { students: nextStudents },
                                                          }
                                                        );
                                                        if (res?.ok && res?.parentRes) {
                                                          notifyParentPushResult(
                                                            'Ödev eksik işaretlendi',
                                                            res.parentRes,
                                                            targetName
                                                          );
                                                          return;
                                                        }
                                                      }
                                                      notify('Ödev eksik olarak güncellendi.');
                                                    }}
                                                    className="px-2 py-1 rounded-lg text-[11px] font-bold bg-rose-50 text-rose-700 hover:bg-rose-100"
                                                    title="Eksik işaretle ve veliye bildir"
                                                  >
                                                    ! Eksik
                                                  </button>
                                                )}
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    setEditingHwId(h.id);
                                                    setHwDraft({
                                                      title: h.title || '',
                                                      status: h.status || 'Devam Ediyor',
                                                    });
                                                  }}
                                                  className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50"
                                                  title="Düzenle"
                                                >
                                                  <Pencil className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    updateCurrentStudent((s) => ({
                                                      ...s,
                                                      homeworks: (s.homeworks || []).filter((item) => item.id !== h.id),
                                                    }))
                                                  }
                                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                                                  title="Sil"
                                                >
                                                  <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })
                                  )}
                                </div>
                              </div>
</>
                              )}
                              {studentModule === 'ders' && (
<>
                              <LessonPackageTracker
                                mode="admin"
                                student={editingStudent}
                                onSavePackageData={async (patch, opts = {}) =>
                                  updateCurrentStudent((s) => ({ ...s, ...patch }), opts)
                                }
                                onNotifyParentLessonLog={async ({
                                  logId,
                                  lessonDate,
                                  topicSummary,
                                  nextStudents,
                                }) => {
                                  if (!adminSession?.token) {
                                    notify('Ders kaydı işlendi.');
                                    return;
                                  }
                                  const res = await triggerAutomaticNotificationFromAdmin(
                                    adminSession.token,
                                    {
                                      eventType: 'lesson_completed_log',
                                      studentCode: editingStudent.code,
                                      studentName: editingStudent.name,
                                      logId,
                                      lessonDate,
                                      topicSummary,
                                      clientHints: { students: nextStudents },
                                    }
                                  );
                                  if (res?.ok && res?.parentRes) {
                                    notifyParentPushResult(
                                      'Yapılan ders sayaca işlendi',
                                      res.parentRes,
                                      editingStudent.name
                                    );
                                  } else {
                                    notify('Yapılan ders sayaca işlendi.');
                                  }
                                }}
                              />
</>
                              )}
                              {studentModule === 'mufredat' && (
<>
                              <CurriculumProgressMap
                                mode="admin"
                                student={editingStudent}
                                onUpdateStudentCurriculum={({ curriculumTrack, curriculumProgress }) =>
                                  updateCurrentStudent((s) => ({
                                    ...s,
                                    curriculumTrack,
                                    curriculumProgress,
                                  }))
                                }
                                onNotifyParentCurriculum={async ({ theme, track, overallPercent }) => {
                                  if (!adminSession?.token) {
                                    notify('Önce Bildirim Merkezi sekmesinden sunucu oturumunu doğrulayın.', 'error');
                                    return;
                                  }
                                  const res = await triggerAutomaticNotificationFromAdmin(
                                    adminSession.token,
                                    {
                                      eventType: 'curriculum_progress',
                                      studentCode: editingStudent.code,
                                      studentName: editingStudent.name,
                                      themeKey: theme.themeKey,
                                      themeName: theme.name,
                                      themeStatus:
                                        theme.effectiveStatus === 'completed'
                                          ? 'completed'
                                          : 'in_progress',
                                      overallPercent,
                                      curriculumTitle: `${track.grade}. Sınıf Matematik (${track.shortBadge})`,
                                      clientHints: { students },
                                    }
                                  );
                                  if (res?.ok && res?.parentRes) {
                                    notifyParentPushResult(
                                      `Müfredat ilerlemesi (%${overallPercent}) bildirildi`,
                                      res.parentRes,
                                      editingStudent.name
                                    );
                                  }
                                }}
                              />
</>
                              )}
                              {studentModule === 'planla' && (
<>
                              <div className="bg-blue-50/60 rounded-2xl border border-blue-200 p-4 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                                    <Calendar className="w-4 h-4 text-blue-600" />
                                    Ders Planla & Derse 30 Dk Kala Otomatik Hatırlatma (Türkiye Saati)
                                  </div>
                                </div>
                                <div className="grid sm:grid-cols-4 gap-2">
                                  <input
                                    type="date"
                                    value={newLessonDate}
                                    onChange={(e) => setNewLessonDate(e.target.value)}
                                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white"
                                  />
                                  <input
                                    type="time"
                                    value={newLessonTime}
                                    onChange={(e) => setNewLessonTime(e.target.value)}
                                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white"
                                  />
                                  <input
                                    value={newLessonTitle}
                                    onChange={(e) => setNewLessonTitle(e.target.value)}
                                    placeholder="Ders notu (Örn: Online Geometri)"
                                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white"
                                  />
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      if (!newLessonDate || !newLessonTime) {
                                        notify('Lütfen ders tarihi ve saatini seçin.', 'error');
                                        return;
                                      }
                                      const lessonId = String(Date.now());
                                      const lessonTitle = newLessonTitle.trim() || 'Birebir Matematik Dersi';
                                      const targetCode = editingStudent.code;
                                      const targetName = editingStudent.name;
                                      const nextStudents = await updateCurrentStudent((s) => ({
                                        ...s,
                                        plannedLessons: [
                                          {
                                            id: lessonId,
                                            date: newLessonDate,
                                            time: newLessonTime,
                                            title: lessonTitle,
                                          },
                                          ...(s.plannedLessons || []),
                                        ],
                                      }));
                                      setNewLessonDate('');
                                      setNewLessonTime('');
                                      setNewLessonTitle('');
                                      if (adminSession?.token) {
                                        await triggerAutomaticNotificationFromAdmin(adminSession.token, {
                                          eventType: 'lesson_scheduled',
                                          studentCode: targetCode,
                                          studentName: targetName,
                                          lessonId,
                                          lessonDate: newLessonDate,
                                          lessonTime: newLessonTime,
                                          lessonTitle,
                                          clientHints: { students: nextStudents },
                                        });
                                        notify('Ders planlandı ve 30 dk öncesi hatırlatma kuruldu!');
                                      }
                                    }}
                                    className="rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-1.5 px-3"
                                  >
                                    + Ders Planla
                                  </button>
                                </div>
                                {(editingStudent.plannedLessons || []).length > 0 && (
                                  <div className="space-y-1.5 pt-1">
                                    {(editingStudent.plannedLessons || []).map((ls) => (
                                      <div
                                        key={ls.id}
                                        className="flex items-center justify-between gap-2 bg-white rounded-xl border border-blue-100 px-3 py-2 text-xs"
                                      >
                                        <div>
                                          <span className="font-bold text-slate-900">{ls.title}</span>
                                          <span className="text-slate-500 ml-2">
                                            {ls.date} • {ls.time}
                                          </span>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            updateCurrentStudent((s) => ({
                                              ...s,
                                              plannedLessons: (s.plannedLessons || []).filter(
                                                (item) => item.id !== ls.id
                                              ),
                                            }))
                                          }
                                          className="p-1 rounded-lg text-rose-600 hover:bg-rose-50"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
</>
                              )}
                              {studentModule === 'deneme' && (
<>
                              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-2">
                                <div className="text-xs font-extrabold text-slate-800">Grafiğe Puan / Net Ekle</div>
                                <div className="grid sm:grid-cols-3 gap-2">
                                  <input
                                    value={newScoreLabel}
                                    onChange={(e) => setNewScoreLabel(e.target.value)}
                                    placeholder="Etiket (Örn: Deneme 5)"
                                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white"
                                  />
                                  <input
                                    type="number"
                                    step="0.5"
                                    value={newScoreValue}
                                    onChange={(e) => setNewScoreValue(e.target.value)}
                                    placeholder="Değer (Örn: 18 veya 95)"
                                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white"
                                  />
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      if (!newScoreLabel.trim() || newScoreValue === '') return;
                                      const scoreLabel = newScoreLabel.trim();
                                      const scoreNumeric = Number(newScoreValue);
                                      const scoreKey = `${scoreLabel}_${Date.now()}`;
                                      const targetCode = editingStudent.code;
                                      const targetName = editingStudent.name;
                                      const scoreUnit = editingStudent.scoreUnit || 'Puan';
                                      const nextStudents = await updateCurrentStudent((s) => ({
                                        ...s,
                                        scores: [...(s.scores || []), { label: scoreLabel, value: scoreNumeric }],
                                      }));
                                      setNewScoreLabel('');
                                      setNewScoreValue('');
                                      if (adminSession?.token) {
                                        triggerAutomaticNotificationFromAdmin(adminSession.token, {
                                          eventType: 'exam_result',
                                          studentCode: targetCode,
                                          studentName: targetName,
                                          scoreKey,
                                          scoreLabel,
                                          scoreValue: scoreNumeric,
                                          scoreUnit,
                                          clientHints: { students: nextStudents },
                                        });
                                      }
                                    }}
                                    className="rounded-lg bg-blue-600 text-white text-xs font-bold py-1.5 px-3"
                                  >
                                    + Grafiğe Ekle
                                  </button>
                                </div>
                              </div>
</>
                              )}
{studentModule === 'sorular' && (
<AdminQuestionInbox
  student={editingStudent}
  students={students}
  adminSession={adminSession}
  onStudentsUpdated={(nextStudents) => setStudents(nextStudents)}
  onNotify={notify}
/>
)}
{studentModule === 'xp' && (
<>
{adminSession?.token ? (
<div className="space-y-3">
<LevelProgressCard
  token={adminSession.token}
  studentCode={editingStudent.code}
  studentName={editingStudent.name}
  variant="teacher"
  refreshKey={xpRefreshKey}
/>
<TeacherXpAwardForm
  adminToken={adminSession.token}
  studentCode={editingStudent.code}
  onSaved={() => setXpRefreshKey((k) => k + 1)}
/>
</div>
) : (
<p className="text-xs text-rose-600 font-bold">XP vermek için doğrulanmış yönetici oturumu gerekli.</p>
)}
</>
)}
</div>
</div>
)}
                            </div>
                          );
                        })()}
                      </>
                    )}
                  </div>
                )}

                {adminTab === 'pdf' && (
                  <div className="space-y-5">
                    <div className="rounded-2xl bg-gradient-to-r from-[#0b1230] via-indigo-950 to-slate-900 text-white p-4 flex flex-wrap items-center justify-between gap-3 border border-indigo-400/25 shadow-sm">
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-black">🖨️ Kazanım Bazlı Ödev & Yazılı PDF Üretici</div>
                        <div className="text-[11px] text-sky-200">
                          Kendi soru havuzunuzdan kazanım seçip cevap anahtarlı A4 PDF çıktısı hazırlayın.
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setWorksheetStudentOverride(editingStudent || null);
                          setShowWorksheetGenerator(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black px-3.5 py-2 text-xs shadow active:scale-[0.97] transition shrink-0"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Üreticiyi Aç</span>
                      </button>
                    </div>
                    <form onSubmit={handleAddResource} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs font-extrabold text-slate-800">
                          Yeni Ücretsiz PDF / Yazılı Föyü Ekle
                        </div>
                        <label className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sendResourceAnnouncement}
                            onChange={(e) => setSendResourceAnnouncement(e.target.checked)}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span>Öğrenci ve velilere anlık duyuru bildirimi gönder</span>
                        </label>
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

                {adminTab === 'icerik' && (
                  <div className="space-y-6">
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

                    <div className="space-y-3 pt-4 border-t border-slate-200">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-extrabold text-sm text-slate-900">Veli Yorumları</h4>
                        {reviews.some((r) => r.status === 'pending') && (
                          <span className="rounded-full bg-amber-100 text-amber-900 px-2.5 py-0.5 text-[11px] font-extrabold">
                            ⏳ {reviews.filter((r) => r.status === 'pending').length} Onay Bekliyor
                          </span>
                        )}
                      </div>

                      {reviews.some((r) => r.status === 'pending') && (
                        <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-3.5 space-y-2.5">
                          <div className="text-xs font-extrabold text-amber-900">
                            Onay Bekleyen Veli Yorumları
                          </div>
                          {reviews
                            .filter((r) => r.status === 'pending')
                            .map((rev) => (
                              <div
                                key={rev.id}
                                className="rounded-xl bg-white border border-amber-200 p-3 space-y-2 text-xs"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div>
                                    <span className="font-extrabold text-slate-900">{rev.author}</span>
                                    <span className="text-slate-500 ml-1.5">({rev.role || 'Veli'})</span>
                                    <span className="text-amber-500 ml-2 font-bold">
                                      {'★'.repeat(rev.rating || 5)}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        persistReviews(
                                          reviews.map((item) =>
                                            item.id === rev.id ? { ...item, status: 'approved' } : item
                                          )
                                        );
                                        notify('Yorum onaylandı ve sitede yayınlandı.');
                                      }}
                                      className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-[11px] font-extrabold"
                                    >
                                      ✓ Onayla & Yayınla
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        persistReviews(reviews.filter((item) => item.id !== rev.id));
                                        notify('Yorum reddedildi ve silindi.');
                                      }}
                                      className="rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-2.5 py-1 text-[11px] font-extrabold"
                                    >
                                      ✕ Reddet
                                    </button>
                                  </div>
                                </div>
                                <p className="text-slate-700 leading-relaxed">“{rev.text}”</p>
                              </div>
                            ))}
                        </div>
                      )}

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
                              { id: String(Date.now()), rating: 5, status: 'approved', ...newReview },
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

                      <div className="space-y-1.5">
                        {reviews
                          .filter((r) => r.status !== 'pending')
                          .map((rev) => (
                            <div
                              key={rev.id}
                              className="flex items-center justify-between gap-2 bg-slate-50 rounded-xl px-3 py-2 text-xs"
                            >
                              <span className="truncate">
                                <strong>{rev.author}</strong> ({rev.role}): “{rev.text}”
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  persistReviews(reviews.filter((item) => item.id !== rev.id));
                                  notify('Yorum silindi.');
                                }}
                                className="text-rose-600 font-bold shrink-0"
                              >
                                Sil
                              </button>
                            </div>
                          ))}
                      </div>
                    </div>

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
              <nav className="shrink-0 relative z-30 border-t border-indigo-400/20 bg-[#0b1230]/95 backdrop-blur pwa-safe-bottom">
                {adminMoreOpen && (
                  <div className="hh-sheet-anim absolute bottom-full inset-x-0 p-3 flex gap-2 justify-end bg-gradient-to-t from-[#0b1230]/90 to-transparent">
                    {[
                      { id: 'pdf', label: '📄 PDF Kaynaklar' },
                      { id: 'icerik', label: '🎬 Reels / Yorum' },
                      { id: 'ayarlar', label: '⚙️ Ayarlar' },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => goAdminTab(m.id)}
                        className={`rounded-xl px-3 py-2 text-xs font-extrabold shadow ${adminTab === m.id ? 'bg-sky-400 text-slate-950' : 'bg-white text-slate-800'}`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                )}
                <div className="mx-auto flex max-w-3xl items-center justify-around px-2 py-2">
                  {[
                    { id: 'talepler', label: 'Talepler', icon: '📥', badge: pendingRequestCount },
                    {
                      id: 'ogrenciler',
                      label: 'Öğrenciler',
                      icon: '🎓',
                      badge: students.reduce(
                        (acc, s) =>
                          acc +
                          (s.askedQuestions || []).filter((q) => q.status === 'waiting').length +
                          (s.homeworks || []).filter((h) => h.studentSubmitted && h.status !== 'Tamamlandı').length,
                        0
                      ),
                    },
                    { id: 'takvim', label: 'Takvim', icon: '📅', badge: 0 },
                    { id: 'bildirimler', label: 'Bildirim', icon: '🔔', badge: 0 },
                    {
                      id: 'more',
                      label: 'Daha',
                      icon: '⋯',
                      badge: reviews.filter((r) => r.status === 'pending').length,
                    },
                  ].map((t) => {
                    const active = t.id === 'more' ? ['pdf', 'icerik', 'ayarlar'].includes(adminTab) || adminMoreOpen : adminTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => (t.id === 'more' ? setAdminMoreOpen((v) => !v) : goAdminTab(t.id))}
                        className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-bold transition ${active ? 'bg-gradient-to-b from-indigo-500/40 to-violet-500/30 text-sky-300' : 'text-slate-400'}`}
                      >
                        <span className="text-lg leading-none">{t.icon}</span>
                        <span>{t.label}</span>
                        {t.badge > 0 && (
                          <span className="absolute top-0 right-2 min-w-[16px] rounded-full bg-rose-500 px-1 text-[9px] font-black text-white">{t.badge}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </nav>
              </>
            )}
          </div>
        </div>
      )}

      <WorksheetGeneratorModal
        open={showWorksheetGenerator}
        onClose={() => setShowWorksheetGenerator(false)}
        student={worksheetStudentOverride}
        questionPool={questionPool}
        onSavePool={persistQuestionPool}
        onNotify={notify}
      />
    </div>
  );
}


export const DEFAULT_WEEKLY_LESSONS = [
  { id: 'wl-pzt-1', day: 'Pazartesi', time: '18:00 – 20:00', studentName: 'Belis', note: 'Haftalık özel ders' },
  { id: 'wl-pzt-2', day: 'Pazartesi', time: '20:00', studentName: 'Eliz', note: 'Haftalık özel ders' },
  { id: 'wl-sal-1', day: 'Salı', time: '18:00 – 20:00', studentName: 'Bartu Gül abla tanıdık', note: 'Haftalık özel ders' },
  { id: 'wl-car-1', day: 'Çarşamba', time: '17:30 – 19:30', studentName: 'Canın kuzeni', note: 'Haftalık özel ders' },
  { id: 'wl-car-2', day: 'Çarşamba', time: '20:00', studentName: 'Uzak', note: 'Haftalık özel ders' },
  { id: 'wl-per-1', day: 'Perşembe', time: '18:00 – 20:00', studentName: 'Can', note: 'Haftalık özel ders' },
  { id: 'wl-per-2', day: 'Perşembe', time: '20:00', studentName: 'Eliz', note: 'Haftalık özel ders' },
  { id: 'wl-cum-1', day: 'Cuma', time: '16:00 – 18:00', studentName: 'Eliz kuzeni', note: 'Haftalık özel ders' },
  { id: 'wl-cum-2', day: 'Cuma', time: '18:00 – 20:00', studentName: 'Eliz kuzenin komşusu', note: 'Haftalık özel ders' },
  { id: 'wl-cmt-1', day: 'Cumartesi', time: '12:00 – 13:30', studentName: 'Melike', note: 'Haftalık özel ders' },
];

export const WEEKLY_LESSONS_STORAGE_KEY = 'halilhocamat_teacher_weekly_lessons_v1';

export const TURKISH_DAYS_ORDER = [
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
  'Pazar',
];

export function getTurkishDayNameFromDate(dateObj = new Date()) {
  const idx = dateObj.getDay(); // 0=Pazar
  return ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'][idx];
}

export function loadTeacherWeeklyLessons() {
  try {
    const raw = localStorage.getItem(WEEKLY_LESSONS_STORAGE_KEY);
    if (!raw) return DEFAULT_WEEKLY_LESSONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_WEEKLY_LESSONS;
  } catch {
    return DEFAULT_WEEKLY_LESSONS;
  }
}

export function saveTeacherWeeklyLessons(list) {
  try {
    localStorage.setItem(WEEKLY_LESSONS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

export function extractStartTimeKey(timeStr) {
  const m = String(timeStr || '').match(/(\d{1,2})[:.](\d{2})/);
  if (!m) return '99:99';
  return `${m[1].padStart(2, '0')}:${m[2]}`;
}

export const DEFAULT_PUBLISHERS = [
  'Fenomen',
  'Ankara Yayıncılık',
  'Hız Yayınları',
  'Okyanus',
  'Tonguç',
  '3D Yayınları',
  'Bilgi Sarmal',
  'Acil Matematik',
];

const CUSTOM_PUBLISHERS_KEY = 'halilhocamat_custom_publishers_v1';

export function loadCustomPublishers() {
  try {
    const raw = localStorage.getItem(CUSTOM_PUBLISHERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string' && x.trim()) : [];
  } catch {
    return [];
  }
}

export function saveCustomPublisher(name) {
  const clean = String(name || '').trim();
  if (!clean) return loadCustomPublishers();
  const current = loadCustomPublishers();
  if (
    DEFAULT_PUBLISHERS.some((p) => p.toLowerCase() === clean.toLowerCase()) ||
    current.some((p) => p.toLowerCase() === clean.toLowerCase())
  ) {
    return current;
  }
  const next = [...current, clean];
  try {
    localStorage.setItem(CUSTOM_PUBLISHERS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function formatIsoDateTr(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return String(iso || '');
  return `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
}

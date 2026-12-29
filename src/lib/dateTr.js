const ISTANBUL_TZ = 'Europe/Istanbul';

/**
 * Europe/Istanbul (UTC+3) saat diliminde YYYY-MM-DD döner.
 * UTC kaymasından (gece 00:00–03:00 arası bir önceki gün görünmesi) korur.
 */
export function getIstanbulTodayIso(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: ISTANBUL_TZ,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    const trMs = date.getTime() + 3 * 60 * 60 * 1000;
    return new Date(trMs).toISOString().slice(0, 10);
  }
}

export function addDaysIstanbulIso(iso, days) {
  const base = iso || getIstanbulTodayIso();
  const [y, m, d] = base.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
  dt.setUTCDate(dt.getUTCDate() + Number(days || 0));
  return getIstanbulTodayIso(dt);
}

const TR_DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

export function getIstanbulWeekdayName(iso) {
  if (!iso) {
    try {
      const idx = new Date(
        new Intl.DateTimeFormat('en-US', { timeZone: ISTANBUL_TZ }).format(new Date())
      ).getDay();
      return TR_DAYS[idx] || 'Pazartesi';
    } catch {
      return TR_DAYS[new Date().getDay()] || 'Pazartesi';
    }
  }
  const [y, m, d] = String(iso).split('-').map(Number);
  if (!y || !m || !d) return '';
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return TR_DAYS[dt.getUTCDay()] || '';
}

export function formatTrDate(isoOrDate) {
  if (!isoOrDate) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(isoOrDate))) {
    const [y, m, d] = String(isoOrDate).split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    return new Intl.DateTimeFormat('tr-TR', {
      timeZone: ISTANBUL_TZ,
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(dt);
  }
  const dt = new Date(isoOrDate);
  if (Number.isNaN(dt.getTime())) return String(isoOrDate);
  return new Intl.DateTimeFormat('tr-TR', {
    timeZone: ISTANBUL_TZ,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(dt);
}

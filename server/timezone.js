/**
 * Türkiye Saat Dilimi (Europe/Istanbul, kalıcı UTC+03:00) Yardımcıları
 * Sunucu UTC veya farklı bir bölgede çalışsa bile tüm planlanmış ders ve
 * bildirim zamanlamaları Europe/Istanbul saat dilimine göre hesaplanır.
 */

export const ISTANBUL_TZ = 'Europe/Istanbul';
export const ISTANBUL_OFFSET = '+03:00';

/**
 * 'YYYY-MM-DD' ve 'HH:mm' biçimindeki Türkiye yerel tarih/saatini
 * kesin UTC ISO timestamptz dizgesine dönüştürür.
 */
export function parseIstanbulDateTime(dateStr, timeStr) {
  const cleanDate = String(dateStr || '').trim();
  const cleanTime = String(timeStr || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate) || !/^\d{2}:\d{2}(:\d{2})?$/.test(cleanTime)) {
    throw new Error('Geçersiz tarih veya saat biçimi. Lütfen GG.AA.YYYY ve SS:DD seçin.');
  }
  const timeWithSec = cleanTime.length === 5 ? `${cleanTime}:00` : cleanTime;
  const isoWithOffset = `${cleanDate}T${timeWithSec}${ISTANBUL_OFFSET}`;
  const parsed = new Date(isoWithOffset);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('Geçersiz ders tarihi veya saati.');
  }
  return parsed.toISOString();
}

/**
 * Verilen ders başlangıç zamanından `minutesBefore` (varsayılan 30) dakika öncesini hesaplar.
 */
export function computeReminderIso(lessonStartIso, minutesBefore = 30) {
  const startMs = new Date(lessonStartIso).getTime();
  if (Number.isNaN(startMs)) {
    throw new Error('Geçersiz ders başlangıç zamanı.');
  }
  return new Date(startMs - minutesBefore * 60 * 1000).toISOString();
}

/**
 * ISO tarihini Türkiye (Europe/Istanbul) saat diliminde okunaklı Türkçe metne çevirir.
 */
export function formatIstanbulDateTime(isoString) {
  if (!isoString) return '';
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      timeZone: ISTANBUL_TZ,
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return String(isoString);
  }
}

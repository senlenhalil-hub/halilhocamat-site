import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, CreditCard, Plus, Trash2 } from 'lucide-react';
import { getIstanbulTodayIso } from '../../lib/dateTr';
import { isCountableCompletedLesson } from '../../lib/calendarSync';

function getCurrentMonthPrefix() {
  return getIstanbulTodayIso().slice(0, 7);
}

export default function TeacherPaymentTracker({
  students,
  payments,
  needsMigration,
  onSavePayments,
  onScheduleUndo,
  onNotify,
  fixedStudentCode = '',
}) {
  const [studentCode, setStudentCode] = useState(fixedStudentCode || students?.[0]?.code || '');
  const [packageTotal, setPackageTotal] = useState('8');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState('odendi');
  const [date, setDate] = useState(() => getIstanbulTodayIso());
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const list = useMemo(() => {
    const all = Array.isArray(payments) ? payments : [];
    if (!fixedStudentCode) return all;
    return all.filter((p) => p.studentCode === fixedStudentCode);
  }, [payments, fixedStudentCode]);

  const monthPrefix = getCurrentMonthPrefix();
  const monthlyPaid = useMemo(
    () =>
      list
        .filter((p) => p.status === 'odendi' && String(p.date || '').startsWith(monthPrefix))
        .reduce((acc, p) => acc + Number(p.amount || 0), 0),
    [list, monthPrefix]
  );
  const totalPending = useMemo(
    () =>
      list
        .filter((p) => p.status !== 'odendi')
        .reduce((acc, p) => acc + Number(p.amount || 0), 0),
    [list]
  );

  const activeCode = fixedStudentCode || studentCode || students?.[0]?.code || '';
  const selectedStudent = (students || []).find((s) => s.code === activeCode);
  const completedLessonsCount = Array.isArray(selectedStudent?.lessonLogs)
    ? selectedStudent.lessonLogs.filter((l) => {
        const st = String(l?.lessonStatus || l?.status || 'completed').toLocaleLowerCase('tr-TR').trim();
        return !st || st === 'completed' || st === 'tamamlandı' || st === 'tamamlandi';
      }).length
    : Number(selectedStudent?.packageUsed || 0);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!activeCode) {
      onNotify?.('Lütfen bir öğrenci seçin.', 'error');
      return;
    }
    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      onNotify?.('Geçerli bir tutar girin.', 'error');
      return;
    }
    setSaving(true);
    try {
      const targetStudent = (students || []).find((s) => s.code === activeCode);
      const next = [
        {
          id: `pay-${Date.now()}`,
          studentCode: activeCode,
          studentName: targetStudent?.name || activeCode,
          packageTotal: Number(packageTotal) || 8,
          amount: amt,
          status,
          date,
          note: note.trim(),
          createdAt: new Date().toISOString(),
        },
        ...(Array.isArray(payments) ? payments : []),
      ];
      await onSavePayments(next);
      setAmount('');
      setNote('');
      onNotify?.('Ödeme / paket kaydı eklendi.');
    } catch (err) {
      onNotify?.(err?.message || 'Ödeme kaydedilemedi.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (item) => {
    const nextStatus = item.status === 'odendi' ? 'bekliyor' : 'odendi';
    const next = (payments || []).map((p) =>
      p.id === item.id ? { ...p, status: nextStatus } : p
    );
    try {
      await onSavePayments(next);
      onNotify?.(nextStatus === 'odendi' ? 'Ödendi olarak işaretlendi.' : 'Bekliyor olarak işaretlendi.');
    } catch (err) {
      onNotify?.(err?.message || 'Durum güncellenemedi.', 'error');
    }
  };

  const handleDelete = (item) => {
    const prev = [...(payments || [])];
    const next = prev.filter((p) => p.id !== item.id);
    if (onScheduleUndo) {
      onScheduleUndo({
        label: `${item.studentName} ödeme kaydı silindi`,
        applyImmediate: () => onSavePayments(next),
        undo: () => onSavePayments(prev),
      });
    } else {
      onSavePayments(next);
    }
  };

  return (
    <div className="space-y-4">
      {needsMigration && (
        <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3.5 text-xs text-amber-800 dark:text-amber-200">
          <strong>Bilgi:</strong> Ödeme kayıtları gizlilik gereği herkese açık tabloya yazılmaz. Şu an yalnızca bu cihazda saklanıyor; tüm cihazlardan eşitlemek için Supabase&apos;de{' '}
          <code>teacher_private_state</code> tablosunu oluşturun.
        </div>
      )}

      {/* Aylık Özet */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Bu Ay Ödenen</div>
          <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
            {monthlyPaid.toLocaleString('tr-TR')} ₺
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Bekleyen</div>
          <div className="text-lg font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">
            {totalPending.toLocaleString('tr-TR')} ₺
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Yapılan Ders</div>
          <div className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400 mt-0.5">
            {fixedStudentCode
              ? completedLessonsCount
              : (students || []).reduce(
                  (a, s) => a + (s.lessonLogs || []).filter(isCountableCompletedLesson).length,
                  0
                )}
          </div>
        </div>
      </div>

      {/* Yeni Kayıt Formu */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
      >
        <div className="text-xs font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
          <CreditCard className="w-4 h-4 text-indigo-600" />
          <span>Yeni Paket / Ödeme Kaydı (Yalnızca Öğretmen Görür)</span>
        </div>
        <div className="grid sm:grid-cols-3 gap-2.5">
          {!fixedStudentCode && (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                Öğrenci
              </label>
              <select
                value={activeCode}
                onChange={(e) => setStudentCode(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-bold text-slate-900 dark:text-white"
              >
                {(students || []).map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
              Paket Ders Sayısı
            </label>
            <input
              type="number"
              min="1"
              value={packageTotal}
              onChange={(e) => setPackageTotal(e.target.value)}
              placeholder="Örn: 8"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
              Tutar (₺)
            </label>
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Tutar (₺)"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-bold text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
              Ödeme Durumu
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-bold text-slate-900 dark:text-white"
            >
              <option value="odendi">Ödendi</option>
              <option value="bekliyor">Bekliyor</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
              Tarih
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
              Açıklama / Not
            </label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Örn: Aralık 8 ders paketi"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="min-h-[44px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? 'Kaydediliyor...' : 'Ödeme Kaydı Ekle'}</span>
        </button>
      </form>

      {/* Liste */}
      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
          Henüz ödeme kaydı yok.
        </div>
      ) : (
        <div className="space-y-2">
          {list.map((p) => {
            const st = (students || []).find((s) => s.code === p.studentCode);
            const used = (st?.lessonLogs || []).filter(isCountableCompletedLesson).length;
            const remaining = Math.max(0, (Number(p.packageTotal) || 8) - (used % (Number(p.packageTotal) || 8)));
            const formattedDate = /^\d{4}-\d{2}-\d{2}$/.test(String(p.date || ''))
              ? `${p.date.slice(8, 10)}.${p.date.slice(5, 7)}.${p.date.slice(0, 4)}`
              : p.date;
            return (
              <div
                key={p.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {p.studentName}
                    </span>
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {Number(p.amount || 0).toLocaleString('tr-TR')} ₺
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {formattedDate} • {p.packageTotal || 8} derslik paket (kalan tahmini: {remaining} ders)
                    {p.note ? ` • ${p.note}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleStatus(p)}
                    className={`min-h-[44px] px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border ${
                      p.status === 'odendi'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                    }`}
                  >
                    {p.status === 'odendi' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                    <span>{p.status === 'odendi' ? 'Ödendi' : 'Bekliyor'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="min-w-[44px] min-h-[44px] rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center"
                    aria-label="Sil"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


import React, { useState } from 'react';
import { Award, PlusCircle } from 'lucide-react';

const categories = [
  { value: 'homework', label: 'Ödev başarısı' },
  { value: 'topic', label: 'Konu çalışması' },
  { value: 'exam', label: 'Deneme / sınav çalışması' },
  { value: 'weekly_goal', label: 'Haftalık hedef' },
  { value: 'streak', label: 'Düzenli çalışma' },
  { value: 'teacher_bonus', label: 'Öğretmen özel ödülü' },
];

export default function TeacherXpAwardForm({
  adminToken,
  studentCode,
  onSaved,
}) {
  const [points, setPoints] = useState(20);
  const [category, setCategory] = useState('teacher_bonus');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();

    if (!adminToken || !studentCode || !reason.trim()) {
      setMessage('Öğrenci ve açıklama bilgilerini kontrol edin.');
      return;
    }

    setBusy(true);
    setMessage('');

    try {
      const response = await fetch('/api/gamification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          studentCode,
          points: Number(points),
          category,
          reason: reason.trim(),
          eventKey: crypto.randomUUID(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(result.error || 'XP eklenemedi.');
      }

      setMessage('Başarı puanı eklendi!');
      setReason('');
      onSaved?.(result);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-center gap-2">
        <Award className="text-indigo-600" size={22} />
        <h3 className="font-bold text-slate-900">
          Öğrenciye başarı puanı ver
        </h3>
      </div>

      <p className="text-xs text-slate-500">
        Öğrenci kodu: {studentCode || 'Seçilmedi'}
      </p>

      <div>
        <label className="mb-1 block text-sm font-semibold">
          XP miktarı
        </label>

        <input
          type="number"
          min="1"
          max="250"
          value={points}
          onChange={(e) => setPoints(e.target.value)}
          className="w-full rounded-xl border border-slate-300 p-3"
          required
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold">
          Başarı kategorisi
        </label>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-xl border border-slate-300 p-3"
        >
          {categories.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold">
          Açıklama
        </label>

        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={180}
          placeholder="Örneğin: Haftalık ödevlerini eksiksiz tamamladı."
          className="min-h-24 w-full rounded-xl border border-slate-300 p-3"
          required
        />
      </div>

      <button
        type="submit"
        disabled={busy || !studentCode}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 p-3 font-bold text-white disabled:opacity-50"
      >
        <PlusCircle size={18} />
        {busy ? 'Ekleniyor...' : 'XP Puanı Ekle'}
      </button>

      {message && (
        <p className="text-sm font-semibold text-indigo-700">
          {message}
        </p>
      )}
    </form>
  );
}

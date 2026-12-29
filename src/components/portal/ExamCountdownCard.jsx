import React, { useEffect, useMemo, useState } from 'react';
import { Clock, Flame, GraduationCap, Sparkles } from 'lucide-react';

function resolveExamTarget(gradeText = '') {
  const now = new Date();
  const year = now.getFullYear();
  const norm = String(gradeText || '').toLocaleLowerCase('tr-TR');

  // 8. Sınıf -> LGS (2027: 13 Haziran Pazar, saat 09:30 TR)
  if (/\b8\b/.test(norm) || norm.includes('lgs')) {
    const getLgsDate = (y) => {
      if (y === 2027) {
        return new Date('2027-06-13T09:30:00+03:00');
      }
      // Haziran'ın ikinci Pazar'ı
      const d = new Date(`${y}-06-01T09:30:00+03:00`);
      const dayOfWeek = d.getDay();
      const offset = (7 - dayOfWeek) % 7;
      d.setDate(1 + offset + 7);
      return d;
    };
    let target = getLgsDate(year);
    if (target.getTime() <= now.getTime()) target = getLgsDate(year + 1);
    return {
      badge: 'LGS Geri Sayımı',
      title: `LGS ${target.getFullYear()}`,
      subtitle: 'Her gün düzenli soru çözümüyle hedefine adım adım yaklaş!',
      targetDate: target,
      accent: 'from-[#0b1230] via-indigo-900 to-violet-800',
    };
  }

  // 12. Sınıf / Mezun / YKS -> YKS (Haziran üçüncü Cumartesi, saat 10:15 TR)
  if (/\b12\b/.test(norm) || norm.includes('yks') || norm.includes('mezun') || norm.includes('tyt') || norm.includes('ayt')) {
    const getYksDate = (y) => {
      const d = new Date(`${y}-06-01T10:15:00+03:00`);
      const firstSatOffset = (6 - d.getDay() + 7) % 7;
      d.setDate(1 + firstSatOffset + 14);
      return d;
    };
    let target = getYksDate(year);
    if (target.getTime() <= now.getTime()) target = getYksDate(year + 1);
    return {
      badge: 'YKS Geri Sayımı',
      title: `YKS ${target.getFullYear()} (TYT - AYT)`,
      subtitle: 'Planlı tekrar ve deneme analizleriyle netlerini zirveye taşı!',
      targetDate: target,
      accent: 'from-[#0b1230] via-blue-900 to-indigo-800',
    };
  }

  // Diğer tüm sınıflar (3-7, 9-11) -> Yaklaşan MEB Yazılı Dönemi
  const examWindows = [
    { label: '1. Dönem 2. Yazılı Dönemi', date: new Date(`${year}-01-04T09:00:00+03:00`) },
    { label: '2. Dönem 1. Yazılı Dönemi', date: new Date(`${year}-03-29T09:00:00+03:00`) },
    { label: '2. Dönem 2. Yazılı Dönemi', date: new Date(`${year}-05-24T09:00:00+03:00`) },
    { label: '1. Dönem 1. Yazılı Dönemi', date: new Date(`${year}-11-01T09:00:00+03:00`) },
    { label: '1. Dönem 2. Yazılı Dönemi', date: new Date(`${year + 1}-01-04T09:00:00+03:00`) },
  ];

  const upcoming = examWindows.find((w) => w.date.getTime() > now.getTime()) || examWindows[examWindows.length - 1];
  return {
    badge: 'Yazılı Dönemi Geri Sayımı',
    title: upcoming.label,
    subtitle: 'Yazılı hazırlık föyleri ve tekrarlarla tam puan hedefliyoruz!',
    targetDate: upcoming.date,
    accent: 'from-slate-900 via-indigo-950 to-sky-900',
  };
}

function getRemainingParts(targetDate) {
  const diff = Math.max(0, targetDate.getTime() - Date.now());
  const totalMinutes = Math.floor(diff / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  return { days, hours, minutes };
}

export default function ExamCountdownCard({ grade }) {
  const target = useMemo(() => resolveExamTarget(grade), [grade]);
  const [remaining, setRemaining] = useState(() => getRemainingParts(target.targetDate));

  useEffect(() => {
    setRemaining(getRemainingParts(target.targetDate));
    const timer = setInterval(() => {
      setRemaining(getRemainingParts(target.targetDate));
    }, 30000);
    return () => clearInterval(timer);
  }, [target]);

  const formattedDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(target.targetDate);
    } catch {
      return '';
    }
  }, [target]);

  return (
    <div
      className={`rounded-3xl bg-gradient-to-br ${target.accent} text-white p-4 sm:p-5 shadow-lg relative overflow-hidden`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-4 -bottom-4 text-7xl font-black text-white/10 select-none"
      >
        ∑
      </div>

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-2.5 py-0.5 text-[10.5px] font-extrabold text-sky-200">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>{target.badge}</span>
          </div>
          <div className="text-base sm:text-lg font-black tracking-tight flex items-center gap-1.5">
            <span>{target.title}</span>
            <Flame className="w-4 h-4 text-amber-300 shrink-0" />
          </div>
          <p className="text-[11px] text-blue-100/85 leading-snug">{target.subtitle}</p>
          {formattedDate && (
            <div className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-300 pt-0.5">
              <Clock className="w-3 h-3" />
              <span>Hedef Tarih: {formattedDate}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 shrink-0">
          <div className="rounded-2xl bg-white/10 border border-white/15 px-3 py-2 text-center min-w-[64px]">
            <div className="text-xl sm:text-2xl font-black text-emerald-300 leading-none">
              {remaining.days}
            </div>
            <div className="text-[10px] font-bold text-slate-200 mt-1">Gün</div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 px-3 py-2 text-center min-w-[64px]">
            <div className="text-xl sm:text-2xl font-black text-sky-300 leading-none">
              {String(remaining.hours).padStart(2, '0')}
            </div>
            <div className="text-[10px] font-bold text-slate-200 mt-1">Saat</div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 px-3 py-2 text-center min-w-[64px]">
            <div className="text-xl sm:text-2xl font-black text-amber-300 leading-none">
              {String(remaining.minutes).padStart(2, '0')}
            </div>
            <div className="text-[10px] font-bold text-slate-200 mt-1">Dakika</div>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute top-3 right-4 opacity-20">
        <Sparkles className="w-4 h-4" />
      </div>
    </div>
  );
}

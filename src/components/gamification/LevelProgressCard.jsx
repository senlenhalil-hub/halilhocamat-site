
import React, { useEffect, useState } from 'react';
import {
  Award,
  Crown,
  LockKeyhole,
  Sparkles,
  Trophy,
} from 'lucide-react';

const levelIcons = {
  1: '🌱',
  2: '🧭',
  3: '💎',
  4: '👑',
  5: '🏆',
};

export default function LevelProgressCard({
  token,
  studentName = '',
  refreshKey = 0,
  studentCode = '',
  variant = 'student',
}) {
  const [celebrate, setCelebrate] = useState(null);
  const isParent = variant === 'parent';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    let active = true;

    async function loadProgress() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`/api/gamification${studentCode ? `?studentCode=${encodeURIComponent(studentCode)}` : ''}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok || !result.ok) {
          throw new Error(
            result.error || 'Seviye bilgisi alınamadı.'
          );
        }

        if (active) {
          setData(result);
          // Yeni rozet kutlaması: ilk yüklemede sessizce kaydet, sonraki yeni rozetlerde göster.
          try {
            const storeKey = `hh_seen_badges:${variant}:${studentCode || result.studentCode || ''}`;
            const codes = (result.summary?.badges || []).map((b) => b.badge_code);
            const raw = localStorage.getItem(storeKey);
            if (raw !== null && variant !== 'teacher') {
              const seen = JSON.parse(raw);
              const fresh = (result.summary?.badges || []).find((b) => !seen.includes(b.badge_code));
              if (fresh) setCelebrate(fresh);
            }
            if (variant !== 'teacher') localStorage.setItem(storeKey, JSON.stringify(codes));
          } catch {
            // localStorage kullanılamıyorsa kutlama atlanır
          }
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProgress();

    return () => {
      active = false;
    };
  }, [token, refreshKey, studentCode, variant]);

  useEffect(() => {
    if (!celebrate) return undefined;
    const t = setTimeout(() => setCelebrate(null), 4500);
    return () => clearTimeout(t);
  }, [celebrate]);

  if (loading) {
    if (isParent) return null;
    return (
      <div className="animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-800 p-5 text-xs text-slate-500 dark:text-slate-400">
        Seviye ve rozetler yükleniyor...
      </div>
    );
  }

  if (error) {
    if (isParent) return null;
    return (
      <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4 text-sm text-amber-800 dark:text-amber-200">
        {error}
      </div>
    );
  }

  if (!data?.summary) return null;

  const summary = data.summary;
  const badges = summary.badges || [];

  return (
    <>
    {celebrate && (
      <div
        className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0b1230]/70 backdrop-blur-sm"
        onClick={() => setCelebrate(null)}
      >
        <style>{`@keyframes hhPop{0%{transform:scale(.3) rotate(-8deg);opacity:0}60%{transform:scale(1.12) rotate(3deg);opacity:1}100%{transform:scale(1) rotate(0)}}@keyframes hhFloat{0%{transform:translateY(0);opacity:1}100%{transform:translateY(-140px);opacity:0}}`}</style>
        <div
          className="relative rounded-3xl bg-gradient-to-br from-[#1D3472] to-[#542C91] px-8 py-8 text-center text-white shadow-2xl border border-cyan-300/40"
          style={{ animation: 'hhPop .6s ease-out both' }}
        >
          {['✨', '🎉', '⭐', '✨', '🎊'].map((e, i) => (
            <span
              key={i}
              className="absolute text-2xl"
              style={{ left: `${10 + i * 20}%`, bottom: 10, animation: `hhFloat 1.8s ease-out ${i * 0.15}s infinite` }}
            >
              {e}
            </span>
          ))}
          <div className="text-6xl">{celebrate.student_badge_catalog?.icon || '🏅'}</div>
          <p className="mt-3 text-xs font-bold uppercase tracking-widest text-cyan-200">Yeni rozet!</p>
          <p className="text-xl font-black">{celebrate.student_badge_catalog?.title || celebrate.badge_code}</p>
        </div>
      </div>
    )}
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#101D3A] via-[#1D3472] to-[#542C91] p-5 text-white shadow-xl">
      <div className="pointer-events-none absolute -right-10 -top-10 text-8xl opacity-10">
        π
      </div>

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-200">
              Halilhocamat başarı yolculuğu
            </p>

            <h3 className="mt-2 text-xl font-bold">
              {studentName
                ? (isParent ? `${studentName} — başarı özeti` : `${studentName}, harika gidiyorsun!`)
                : 'Matematik yolculuğun'}
            </h3>
          </div>

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-3xl">
            {levelIcons[summary.levelNo] || '⭐'}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-blue-200">
              Mevcut seviyen
            </p>

            <p className="text-2xl font-extrabold">
              {summary.levelName}
            </p>
          </div>

          {!isParent && (
          <div className="rounded-xl bg-white/10 px-4 py-2 text-center">
            <p className="text-2xl font-black">
              {summary.totalXp}
            </p>
            <p className="text-xs text-blue-200">Toplam XP</p>
          </div>
          )}
        </div>

        {!isParent && (
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span>Seviye ilerlemesi</span>
            {summary.nextLevelName ? (
              <span>{summary.remainingXp} XP kaldı</span>
            ) : (
              <span>En üst seviyedesin!</span>
            )}
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-blue-400 transition-all duration-700"
              style={{
                width: `${summary.progressPercent}%`,
              }}
            />
          </div>

          {summary.nextLevelName && (
            <p className="mt-2 text-xs text-blue-100">
              Sıradaki hedef: {summary.nextLevelName}
            </p>
          )}
        </div>
        )}
      </div>

      <div className="relative z-10 mt-6 border-t border-white/15 pt-4">
        <div className="flex items-center gap-2">
          <Award size={18} />
          <h4 className="font-bold">{isParent ? 'Kazanılan rozetler' : 'Kazandığın rozetler'}</h4>
        </div>

        {badges.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {badges.map((badge) => (
              <div
                key={badge.badge_code}
                title={badge.student_badge_catalog?.description || ''}
                className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2"
              >
                <span className="text-xl">
                  {badge.student_badge_catalog?.icon || '🏅'}
                </span>
                <span className="text-xs font-semibold">
                  {badge.student_badge_catalog?.title || badge.badge_code}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-blue-100">
            İlk rozetini kazanmak için çalışmaya başla!
          </p>
        )}
      </div>

      <div className="pointer-events-none absolute bottom-3 right-5 opacity-20">
        <Sparkles size={36} />
      </div>
    </section>
    </>
  );
}

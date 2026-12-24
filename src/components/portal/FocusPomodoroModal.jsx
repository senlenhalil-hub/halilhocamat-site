import React, { useEffect, useRef, useState } from 'react';
import { Coffee, Pause, Play, RotateCcw, Sparkles, Timer, X } from 'lucide-react';

const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.55);
  } catch {
    // Ses desteklenmiyorsa sessizce atla
  }
}

export default function FocusPomodoroModal({ open, onClose }) {
  const [phase, setPhase] = useState('focus'); // 'focus' | 'break'
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);
  const [running, setRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [finishedBanner, setFinishedBanner] = useState('');
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return undefined;
    }

    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          setRunning(false);

          // Bitiş bildirimi: titreşim + hafif ses + görsel banner
          try {
            navigator.vibrate?.([220, 100, 220, 100, 280]);
          } catch {
            // ignore
          }
          playGentleChime();

          if (phase === 'focus') {
            setCompletedSessions((c) => c + 1);
            setFinishedBanner('Harika! 25 dakikalık odak turu bitti. 5 dakika mola verebilirsin.');
            setPhase('break');
            return BREAK_SECONDS;
          } else {
            setFinishedBanner('Mola bitti! Yeni 25 dakikalık çalışma turuna hazırsın.');
            setPhase('focus');
            return FOCUS_SECONDS;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, phase]);

  if (!open) return null;

  const totalForPhase = phase === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS;
  const percent = Math.round(((totalForPhase - secondsLeft) / totalForPhase) * 100);
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const switchPhase = (nextPhase) => {
    setRunning(false);
    setFinishedBanner('');
    setPhase(nextPhase);
    setSecondsLeft(nextPhase === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
  };

  const resetTimer = () => {
    setRunning(false);
    setFinishedBanner('');
    setSecondsLeft(phase === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
  };

  return (
    <div
      className="hh-fade-anim fixed inset-0 z-[80] bg-slate-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="hh-sheet-anim w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-gradient-to-b from-[#0b1230] via-indigo-950 to-slate-950 text-white p-6 shadow-2xl border border-indigo-400/25 space-y-5 pwa-safe-bottom relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Odak Modunu kapat"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center active:scale-[0.95] transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 pr-10">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/25 border border-indigo-400/40 flex items-center justify-center">
            <Timer className="w-5 h-5 text-sky-300" />
          </div>
          <div>
            <h3 className="text-lg font-black">Odak Modu</h3>
            <p className="text-xs text-slate-300">25 dk çalışma • 5 dk mola (Pomodoro)</p>
          </div>
        </div>

        {/* Mod Seçimi */}
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white/10 p-1.5">
          <button
            type="button"
            onClick={() => switchPhase('focus')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition active:scale-[0.98] ${
              phase === 'focus' ? 'bg-indigo-500 text-white shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Çalışma (25 dk)</span>
          </button>
          <button
            type="button"
            onClick={() => switchPhase('break')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition active:scale-[0.98] ${
              phase === 'break' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Coffee className="w-3.5 h-3.5" />
            <span>Mola (5 dk)</span>
          </button>
        </div>

        {/* Bitiş Bildirimi */}
        {finishedBanner && (
          <div className="hh-fade-anim rounded-2xl bg-emerald-500/20 border border-emerald-400/40 px-4 py-3 text-xs font-bold text-emerald-200 text-center">
            🎉 {finishedBanner}
          </div>
        )}

        {/* Zamanlayıcı Gösterge */}
        <div className="flex flex-col items-center justify-center py-4 space-y-4">
          <div
            className={`w-48 h-48 rounded-full flex flex-col items-center justify-center border-4 shadow-2xl transition-colors ${
              phase === 'focus'
                ? running
                  ? 'border-sky-400 bg-indigo-900/40'
                  : 'border-indigo-400/40 bg-white/5'
                : running
                  ? 'border-emerald-400 bg-emerald-900/30'
                  : 'border-emerald-400/40 bg-white/5'
            }`}
          >
            <span className="text-[11px] font-bold uppercase tracking-widest text-sky-200">
              {phase === 'focus' ? 'Odaklan' : 'Dinlen'}
            </span>
            <span className="text-5xl font-black tracking-tight tabular-nums mt-1">
              {mins}:{secs}
            </span>
            <span className="text-[11px] text-slate-300 mt-1">%{percent} tamamlandı</span>
          </div>

          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                phase === 'focus'
                  ? 'bg-gradient-to-r from-sky-400 to-indigo-400'
                  : 'bg-gradient-to-r from-emerald-400 to-teal-400'
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        {/* Kontroller */}
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setFinishedBanner('');
              setRunning((r) => !r);
            }}
            className={`flex-1 inline-flex items-center justify-center gap-2 rounded-2xl font-extrabold py-3.5 text-sm shadow-lg active:scale-[0.98] transition ${
              running
                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
            }`}
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{running ? 'Duraklat' : 'Başlat'}</span>
          </button>

          <button
            type="button"
            onClick={resetTimer}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 px-4 py-3.5 text-xs font-extrabold active:scale-[0.98] transition"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Sıfırla</span>
          </button>
        </div>

        <div className="text-center text-[11px] text-slate-400 font-semibold">
          Bugün tamamlanan odak turu: <strong className="text-white">{completedSessions}</strong>
        </div>
      </div>
    </div>
  );
}

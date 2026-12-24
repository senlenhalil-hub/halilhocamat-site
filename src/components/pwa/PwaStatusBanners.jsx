import React, { useEffect, useState } from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';

export default function PwaStatusBanners({ updateAvailable = false, onReloadUpdate }) {
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  );

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (!isOffline && !updateAvailable) return null;

  return (
    <div className="fixed top-[calc(env(safe-area-inset-top,0px)+0.5rem)] inset-x-3 z-[80] mx-auto max-w-md space-y-2 pointer-events-none">
      {isOffline && (
        <div
          role="status"
          className="pointer-events-auto flex items-center gap-2.5 rounded-2xl bg-rose-600 text-white px-4 py-3 text-xs font-extrabold shadow-xl border border-rose-400/50"
        >
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>İnternet bağlantısı yok. Bağlantı geldiğinde veriler otomatik güncellenecek.</span>
        </div>
      )}

      {updateAvailable && (
        <div
          role="status"
          className="pointer-events-auto flex items-center justify-between gap-3 rounded-2xl bg-[#0b1230] text-white px-4 py-3 text-xs font-extrabold shadow-xl border border-sky-400/40"
        >
          <span className="leading-snug">Halil Hoca Matematik için yeni sürüm hazır!</span>
          <button
            type="button"
            onClick={() => {
              if (typeof onReloadUpdate === 'function') onReloadUpdate();
              else window.location.reload();
            }}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 px-3 py-1.5 text-xs font-black transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Güncelle</span>
          </button>
        </div>
      )}
    </div>
  );
}

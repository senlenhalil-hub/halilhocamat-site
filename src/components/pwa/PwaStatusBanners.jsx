import React, { useEffect, useState } from 'react';
import { RefreshCw, WifiOff, X } from 'lucide-react';

export default function PwaStatusBanners({ updateAvailable = false, onReloadUpdate }) {
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  );
  const [dismissedUpdate, setDismissedUpdate] = useState(false);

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

  const showUpdate = updateAvailable && !dismissedUpdate;
  if (!isOffline && !showUpdate) return null;

  return (
    <div className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+4.75rem)] lg:bottom-5 right-4 z-30 w-[calc(100vw-2rem)] max-w-xs space-y-2 pointer-events-none">
      {isOffline && (
        <div
          role="status"
          className="pointer-events-auto flex items-center gap-2.5 rounded-2xl bg-rose-600 text-white px-3.5 py-2.5 text-xs font-extrabold shadow-xl border border-rose-400/50"
        >
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>İnternet bağlantısı yok. Bağlantı gelince güncellenecek.</span>
        </div>
      )}

      {showUpdate && (
        <div
          role="status"
          className="pointer-events-auto flex items-center gap-2 rounded-2xl bg-[#0b1230]/95 backdrop-blur text-white px-3.5 py-2.5 text-xs font-extrabold shadow-xl border border-sky-400/40"
        >
          <span className="flex-1 leading-snug">Yeni sürüm hazır!</span>
          <button
            type="button"
            onClick={() => {
              if (typeof onReloadUpdate === 'function') onReloadUpdate();
              else window.location.reload();
            }}
            className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 px-2.5 py-1.5 text-[11px] font-black active:scale-[0.96] transition"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Güncelle</span>
          </button>
          <button
            type="button"
            onClick={() => setDismissedUpdate(true)}
            aria-label="Bildirimi kapat"
            className="shrink-0 p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

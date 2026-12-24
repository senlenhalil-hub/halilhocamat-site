import React, { useEffect, useState } from 'react';
import { ChevronLeft, Sparkles, UserCheck } from 'lucide-react';
import { detectDeviceAndPwaState } from '../../lib/pwaClient';
import InstallGuideExperience from './InstallGuideExperience';

export default function InstallGuidePage({ onNavigateHome, onNavigatePortal, onNotify }) {
  const [device, setDevice] = useState(() => detectDeviceAndPwaState());
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    setDevice(detectDeviceAndPwaState());

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      onNotify?.('Halil Hoca Matematik uygulaması kuruldu!');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [onNotify]);

  const handleNativeInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice.catch(() => ({ outcome: 'dismissed' }));
    if (choice?.outcome === 'accepted') {
      setDeferredPrompt(null);
      onNotify?.('Kurulum başlatıldı.');
    }
  };

  const detectedBadge = device.isStandalone
    ? 'Uygulama Modunda Açık'
    : device.isIOS
      ? 'iPhone / iPad Algılandı'
      : device.isAndroid
        ? 'Android Cihaz Algılandı'
        : 'Bilgisayar Algılandı — QR Kod Hazır';

  return (
    <div className="min-h-screen hh-math-bg text-slate-900 pwa-safe-bottom">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 pwa-safe-top">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 rounded-xl hover:bg-slate-100 px-2.5 py-1.5 text-xs sm:text-sm font-bold text-slate-700 hover:text-indigo-700 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Ana Sayfa</span>
          </button>

          <div className="flex items-center gap-2 font-extrabold text-slate-900 text-xs sm:text-sm min-w-0">
            <img
              src="/apple-touch-icon.png"
              alt="Halil Hoca Matematik"
              className="w-7 h-7 rounded-lg shadow-sm shrink-0"
            />
            <span className="truncate">Halil Hoca Matematik</span>
          </div>

          <button
            type="button"
            onClick={onNavigatePortal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 text-xs font-extrabold transition shrink-0"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Giriş</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 sm:py-10 space-y-6">
        <section className="rounded-3xl bg-gradient-to-br from-[#0b1230] via-indigo-950 to-violet-900 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 -bottom-6 text-8xl font-black text-white/10 select-none"
          >
            π
          </div>
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4">
            <img
              src="/apple-touch-icon.png"
              alt="Halil Hoca Matematik İkonu"
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 border-white/20 shadow-xl shrink-0"
            />
            <div className="space-y-2 min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 border border-emerald-300/30 px-3 py-0.5 text-[11px] font-extrabold text-emerald-200">
                <Sparkles className="w-3 h-3" />
                {detectedBadge}
              </span>
              <h1 className="text-xl sm:text-3xl font-black leading-tight">
                📲 Halil Hoca Matematik Uygulamasını Yükle
              </h1>
              <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
                Ödevlerini, derslerini, işlenen konuları ve özel ders taleplerini telefonundan
                kolayca takip et.
              </p>
            </div>
          </div>
        </section>

        <InstallGuideExperience
          deferredPrompt={deferredPrompt}
          onTriggerNativeInstall={handleNativeInstall}
          onCompleted={() => onNotify?.('Harika! Şimdi giriş ekranına geçebilirsin.')}
          onOpenPortal={onNavigatePortal}
          onCopyToast={(msg) => onNotify?.(msg)}
        />
      </main>
    </div>
  );
}

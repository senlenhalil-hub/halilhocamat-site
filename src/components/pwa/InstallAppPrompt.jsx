import React, { useEffect, useState } from 'react';
import { BookOpen, Download, Smartphone, Sparkles, X } from 'lucide-react';
import {
  detectDeviceAndPwaState,
  dismissInstallBanner,
  shouldShowInstallBanner,
} from '../../lib/pwaClient';
import InstallGuideExperience from './InstallGuideExperience';

export default function InstallAppPrompt({
  externalOpenModal,
  onCloseExternalModal,
  onOpenPortal,
  onOpenInstallPage,
  onCopyToast,
  hideBanner = false,
}) {
  const [device, setDevice] = useState(() => detectDeviceAndPwaState());
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showBanner, setShowBanner] = useState(() => shouldShowInstallBanner());
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [guideTab, setGuideTab] = useState(() => {
    const d = detectDeviceAndPwaState();
    if (d.isIOS) return 'ios';
    if (d.isAndroid) return 'android';
    return 'qr';
  });
  const [installedJustNow, setInstalledJustNow] = useState(false);

  useEffect(() => {
    const detected = detectDeviceAndPwaState();
    setDevice(detected);
    if (detected.isAndroid && !detected.isIOS) {
      setGuideTab('android');
    } else if (detected.isIOS) {
      setGuideTab('ios');
    } else {
      setGuideTab('qr');
    }

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setInstalledJustNow(true);
      setDeferredPrompt(null);
      setShowBanner(false);
      setShowGuideModal(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (externalOpenModal) {
      if (externalOpenModal === 'android') {
        setGuideTab('android');
      } else if (externalOpenModal === 'ios') {
        setGuideTab('ios');
      } else if (externalOpenModal === 'qr') {
        setGuideTab('qr');
      } else {
        const d = detectDeviceAndPwaState();
        setGuideTab(d.isIOS ? 'ios' : d.isAndroid ? 'android' : 'qr');
      }
      setShowGuideModal(true);
    }
  }, [externalOpenModal]);

  if (device.isStandalone || installedJustNow) {
    return null;
  }

  const closeModal = () => {
    setShowGuideModal(false);
    if (typeof onCloseExternalModal === 'function') {
      onCloseExternalModal();
    }
  };

  const handleCloseBanner = () => {
    dismissInstallBanner();
    setShowBanner(false);
  };

  const triggerNativeInstallIfReady = async () => {
    if (!deferredPrompt) return false;
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice.catch(() => ({ outcome: 'dismissed' }));
    if (choice?.outcome === 'accepted') {
      setDeferredPrompt(null);
      setShowBanner(false);
      setShowGuideModal(false);
    }
    return true;
  };

  const handleOpenIosInstall = () => {
    setGuideTab('ios');
    setShowGuideModal(true);
  };

  const handleOpenAndroidInstall = async () => {
    if (deferredPrompt) {
      await triggerNativeInstallIfReady();
      return;
    }
    setGuideTab('android');
    setShowGuideModal(true);
  };

  return (
    <>
      {!hideBanner && showBanner && (
        <div className="bg-gradient-to-r from-[#0b1230] via-indigo-950 to-violet-950 text-white border-b border-white/10">
          <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <img
                  src="/apple-touch-icon.png"
                  alt="Halil Hoca Matematik"
                  className="w-11 h-11 rounded-2xl border border-white/20 shadow-lg shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-extrabold text-sm sm:text-base text-white">
                      Halil Hoca Matematik Uygulamasını Yükle
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      <Sparkles className="w-3 h-3" />
                      Ücretsiz Mobil Uygulama
                    </span>
                  </div>
                  <p className="text-xs text-blue-100/90 mt-0.5">
                    Ödevlerini, derslerini, işlenen konuları ve özel ders taleplerini telefonundan
                    kolayca takip et.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseBanner}
                aria-label="Kurulum bildirimini kapat"
                className="lg:hidden p-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 hover:text-white transition shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto shrink-0">
              <button
                type="button"
                onClick={handleOpenIosInstall}
                className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-blue-50 text-slate-950 font-extrabold px-3.5 py-2.5 text-xs shadow-lg transition"
              >
                <Smartphone className="w-3.5 h-3.5 text-slate-900 shrink-0" />
                <span>iPhone’a Yükle</span>
              </button>

              <button
                type="button"
                onClick={handleOpenAndroidInstall}
                className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-3.5 py-2.5 text-xs shadow-lg shadow-emerald-950/30 transition"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Android’e Yükle</span>
              </button>

              {typeof onOpenInstallPage === 'function' && (
                <button
                  type="button"
                  onClick={onOpenInstallPage}
                  className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-extrabold px-3.5 py-2.5 text-xs transition"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>Kurulum Rehberi</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCloseBanner}
                aria-label="Kurulum bildirimini kapat"
                className="hidden lg:inline-flex p-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {showGuideModal && (
        <div
          className="hh-fade-anim fixed inset-0 z-[75] bg-slate-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={closeModal}
        >
          <div
            className="hh-sheet-anim bg-slate-50 text-slate-900 rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[92dvh] overflow-y-auto overscroll-contain p-5 sm:p-7 shadow-2xl relative pwa-safe-bottom"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeModal}
              aria-label="Kapat"
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center shadow-sm"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3.5 pr-10 mb-4">
              <img
                src="/apple-touch-icon.png"
                alt="Halil Hoca Matematik Uygulama İkonu"
                className="w-12 h-12 rounded-2xl shadow-md border border-slate-200 shrink-0"
              />
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                  📲 Halil Hoca Matematik Uygulamasını Yükle
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Ödevlerini, derslerini, işlenen konuları ve özel ders taleplerini telefonundan
                  kolayca takip et.
                </p>
              </div>
            </div>

            <InstallGuideExperience
              initialTab={guideTab}
              deferredPrompt={deferredPrompt}
              onTriggerNativeInstall={triggerNativeInstallIfReady}
              onCompleted={closeModal}
              onOpenPortal={() => {
                closeModal();
                onOpenPortal?.();
              }}
              onCopyToast={onCopyToast}
              compact
            />
          </div>
        </div>
      )}
    </>
  );
}

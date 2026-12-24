import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Compass,
  Copy,
  Download,
  ExternalLink,
  QrCode,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import {
  detectDeviceAndPwaState,
  dismissInstallBanner,
  shouldShowInstallBanner,
} from '../../lib/pwaClient';
import InstallQrCode from './InstallQrCode';

const SAFARI_SUMMARY = [
  'Adres çubuğunun solundaki menü (≡) simgesine dokun.',
  'Açılan menünün en üstündeki "Paylaş" seçeneğine dokun.',
  'Paylaşım ekranında sağ alttaki "Daha Fazla (v)" butonuna dokun.',
  'Listeden "Ana Ekrana Ekle"ye dokun ve sağ üstten "Ekle" de.',
];

const CHROME_IOS_SUMMARY = [
  'Adres çubuğundaki "Paylaş" simgesine dokun.',
  'Açılan ekranda sağ alttaki "Daha Fazla (v)" butonuna dokun.',
  'Listeden "Ana Ekrana Ekle" seçeneğine dokun ve "Ekle" de.',
];

const ANDROID_SUMMARY = [
  'Instagram / WhatsApp içindeysen sağ üst (⋮) menüsünden "Chrome’da aç" seçeneğine dokun.',
  'Google Chrome’da sağ üstteki üç nokta (⋮) menüsünü aç.',
  '"Uygulamayı yükle" veya "Ana ekrana ekle" seçeneğine dokunup "Yükle" de.',
];

export default function InstallAppPrompt({
  externalOpenModal,
  onCloseExternalModal,
  onOpenPortal,
  onOpenInstallPage,
  onCopyToast,
  hideBanner = false,
  deferredPromptExternal = null,
  onTriggerNativeInstallExternal = null,
}) {
  const [device, setDevice] = useState(() => detectDeviceAndPwaState());
  const [internalDeferredPrompt, setInternalDeferredPrompt] = useState(null);
  const [showBanner, setShowBanner] = useState(() => shouldShowInstallBanner());
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Modal ana sekmesi: 'ios' | 'android' | 'qr'
  const [guideTab, setGuideTab] = useState(() => {
    const d = detectDeviceAndPwaState();
    if (d.isIOS) return 'ios';
    if (d.isAndroid) return 'android';
    return 'ios';
  });

  // iPhone alt tarayıcı sekmesi: CriOS varsa varsayılan 'chrome', yoksa 'safari'
  const [iosBrowserTab, setIosBrowserTab] = useState(() =>
    detectDeviceAndPwaState().isCriOS ? 'chrome' : 'safari'
  );

  const [installedJustNow, setInstalledJustNow] = useState(false);
  const deferredPrompt = deferredPromptExternal || internalDeferredPrompt;

  useEffect(() => {
    const detected = detectDeviceAndPwaState();
    setDevice(detected);
    if (detected.isAndroid && !detected.isIOS) {
      setGuideTab('android');
    } else if (detected.isIOS) {
      setGuideTab('ios');
      setIosBrowserTab(detected.isCriOS ? 'chrome' : 'safari');
    }

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setInternalDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setInstalledJustNow(true);
      setInternalDeferredPrompt(null);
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
    if (!externalOpenModal) return;
    const d = detectDeviceAndPwaState();
    setDevice(d);
    if (externalOpenModal === 'android') {
      setGuideTab('android');
    } else if (externalOpenModal === 'ios') {
      setGuideTab('ios');
      setIosBrowserTab(d.isCriOS ? 'chrome' : 'safari');
    } else if (externalOpenModal === 'ios-chrome') {
      setGuideTab('ios');
      setIosBrowserTab('chrome');
    } else if (externalOpenModal === 'ios-safari') {
      setGuideTab('ios');
      setIosBrowserTab('safari');
    } else if (externalOpenModal === 'qr') {
      setGuideTab('qr');
    } else {
      setGuideTab(d.isAndroid ? 'android' : 'ios');
      setIosBrowserTab(d.isCriOS ? 'chrome' : 'safari');
    }
    setShowGuideModal(true);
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
    if (typeof onTriggerNativeInstallExternal === 'function' && deferredPromptExternal) {
      const ok = await onTriggerNativeInstallExternal();
      if (ok) {
        setShowBanner(false);
        setShowGuideModal(false);
      }
      return ok;
    }
    if (!internalDeferredPrompt) return false;
    internalDeferredPrompt.prompt();
    const choice = await internalDeferredPrompt.userChoice.catch(() => ({ outcome: 'dismissed' }));
    if (choice?.outcome === 'accepted') {
      setInternalDeferredPrompt(null);
      setShowBanner(false);
      setShowGuideModal(false);
    }
    return true;
  };

  const handleOpenIosInstall = () => {
    const d = detectDeviceAndPwaState();
    setGuideTab('ios');
    setIosBrowserTab(d.isCriOS ? 'chrome' : 'safari');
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

  const currentUrl =
    typeof window !== 'undefined' ? window.location.href : 'https://halilhocamat-web.vercel.app/';

  const androidChromeIntentUrl = (() => {
    try {
      const u = new URL(currentUrl);
      return `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=com.android.chrome;end`;
    } catch {
      return '';
    }
  })();

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopiedUrl(true);
      onCopyToast?.('Bağlantı kopyalandı.');
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // ignore
    }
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
              {device.isAndroid ? (
                <button
                  type="button"
                  onClick={handleOpenAndroidInstall}
                  className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2.5 text-xs shadow-lg transition"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>Android’e Ekle</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleOpenIosInstall}
                  className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-blue-50 text-slate-950 font-extrabold px-4 py-2.5 text-xs shadow-lg transition"
                >
                  <Smartphone className="w-3.5 h-3.5 text-slate-900 shrink-0" />
                  <span>iPhone’a Ekle</span>
                </button>
              )}

              {typeof onOpenInstallPage === 'function' && (
                <button
                  type="button"
                  onClick={onOpenInstallPage}
                  className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-extrabold px-3.5 py-2.5 text-xs transition"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>Rehber</span>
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
            className="hh-sheet-anim bg-white text-slate-900 rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[92dvh] overflow-y-auto overscroll-contain p-5 sm:p-6 shadow-2xl relative pwa-safe-bottom space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeModal}
              aria-label="Kapat"
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center active:scale-[0.95] transition"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Başlık */}
            <div className="flex items-center gap-3 pr-10">
              <img
                src="/apple-touch-icon.png"
                alt="Halil Hoca Matematik"
                className="w-12 h-12 rounded-2xl shadow-md border border-slate-200 shrink-0"
              />
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                  📲 Halil Hoca Matematik Kurulum Rehberi
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Cihazınıza uygun adımları takip ederek ana ekrana tek dokunuşla ekleyin.
                </p>
              </div>
            </div>

            {/* Platform Sekmeleri: iPhone / Android / QR */}
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 p-1.5 border border-slate-200">
              <button
                type="button"
                onClick={() => setGuideTab('ios')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-2 text-xs font-extrabold active:scale-[0.97] transition ${
                  guideTab === 'ios'
                    ? 'bg-[#0b1230] text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>iPhone</span>
              </button>
              <button
                type="button"
                onClick={() => setGuideTab('android')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-2 text-xs font-extrabold active:scale-[0.97] transition ${
                  guideTab === 'android'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Android</span>
              </button>
              <button
                type="button"
                onClick={() => setGuideTab('qr')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-2 text-xs font-extrabold active:scale-[0.97] transition ${
                  guideTab === 'qr'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>QR Kod</span>
              </button>
            </div>

            {/* IPHONE GÖRSELLİ KURULUM (Safari & Google Chrome Sekmeleri) */}
            {guideTab === 'ios' && (
              <div className="space-y-4">
                {device.isInAppBrowser && (
                  <div className="rounded-2xl bg-amber-50 border border-amber-300 p-3.5 text-xs text-amber-950 space-y-2">
                    <div className="font-extrabold flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>{device.inAppName || 'Uygulama içi'} tarayıcısındasınız</span>
                    </div>
                    <p className="leading-relaxed">
                      Ana ekrana eklemek için sağ alt/üst menüden <strong>Safari’de Aç</strong>{' '}
                      seçeneğine dokunun veya bağlantıyı kopyalayıp Safari’de açın.
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-3 py-1.5 text-[11px] font-extrabold"
                    >
                      {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedUrl ? 'Kopyalandı!' : 'Bağlantıyı Kopyala'}</span>
                    </button>
                  </div>
                )}

                {/* Safari / Google Chrome Alt Sekmeleri (CriOS tespitiyle varsayılan seçili) */}
                <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1.5 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setIosBrowserTab('safari')}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 px-3 text-xs font-extrabold active:scale-[0.97] transition ${
                      iosBrowserTab === 'safari'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Safari</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIosBrowserTab('chrome')}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 px-3 text-xs font-extrabold active:scale-[0.97] transition ${
                      iosBrowserTab === 'chrome'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Google Chrome</span>
                  </button>
                </div>

                {/* Tam Genişlik Okunaklı Kurulum Görseli */}
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-[#0b1230] shadow-md">
                  <img
                    src={
                      iosBrowserTab === 'chrome'
                        ? '/guides/iphone-chrome.jpg'
                        : '/guides/iphone-safari.jpg'
                    }
                    alt={
                      iosBrowserTab === 'chrome'
                        ? 'iPhone Google Chrome Kurulum Rehberi'
                        : 'iPhone Safari Kurulum Rehberi'
                    }
                    className="w-full h-auto block"
                  />
                </div>

                {/* Kısa Adım Adım Metin Özeti */}
                <ol className="space-y-2 rounded-2xl bg-slate-50 border border-slate-200 p-4">
                  {(iosBrowserTab === 'chrome' ? CHROME_IOS_SUMMARY : SAFARI_SUMMARY).map(
                    (stepText, idx) => (
                      <li key={stepText} className="flex items-start gap-2.5 text-xs text-slate-700">
                        <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed font-semibold">{stepText}</span>
                      </li>
                    )
                  )}
                </ol>
              </div>
            )}

            {/* ANDROID GÖRSELLİ KURULUM & DOĞRUDAN YÜKLEME */}
            {guideTab === 'android' && (
              <div className="space-y-4">
                {deferredPrompt && (
                  <button
                    type="button"
                    onClick={triggerNativeInstallIfReady}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-3.5 text-sm shadow-lg active:scale-[0.98] transition"
                  >
                    <Download className="w-5 h-5" />
                    <span>Tek Dokunuşla Android’e Ekle</span>
                  </button>
                )}

                {(device.isInAppBrowser || !deferredPrompt) && (
                  <div className="rounded-2xl bg-amber-50 border border-amber-300 p-3.5 text-xs text-amber-950 space-y-2">
                    <div className="font-extrabold flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>
                        {device.isInAppBrowser
                          ? `${device.inAppName || 'Uygulama içi'} tarayıcısı algılandı`
                          : 'Tarayıcı doğrudan yükleme penceresini açmadı'}
                      </span>
                    </div>
                    <p className="leading-relaxed">
                      Sağ üst menüden <strong>“Chrome’da aç”</strong> seçeneğine dokunun, ardından
                      Chrome menüsünden <strong>“Ana ekrana ekle”</strong> veya{' '}
                      <strong>“Uygulamayı yükle”</strong> seçin.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {device.isAndroid && androidChromeIntentUrl && (
                        <a
                          href={androidChromeIntentUrl}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-3 py-1.5 text-[11px] font-extrabold"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Chrome’da Aç</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={handleCopyUrl}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-3 py-1.5 text-[11px] font-extrabold"
                      >
                        {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedUrl ? 'Kopyalandı!' : 'Bağlantıyı Kopyala'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Tam Genişlik Android Kurulum Görseli */}
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-[#0b1230] shadow-md">
                  <img
                    src="/guides/android-chrome.jpg"
                    alt="Android Google Chrome Kurulum Rehberi"
                    className="w-full h-auto block"
                  />
                </div>

                {/* Kısa Adım Adım Metin Özeti */}
                <ol className="space-y-2 rounded-2xl bg-slate-50 border border-slate-200 p-4">
                  {ANDROID_SUMMARY.map((stepText, idx) => (
                    <li key={stepText} className="flex items-start gap-2.5 text-xs text-slate-700">
                      <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed font-semibold">{stepText}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* QR KOD SEKMESİ */}
            {guideTab === 'qr' && (
              <InstallQrCode
                compact
                onCopySuccess={() => onCopyToast?.('Kurulum bağlantısı kopyalandı.')}
              />
            )}

            {/* Alt Eylem Çubuğu */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
              {typeof onOpenInstallPage === 'function' ? (
                <button
                  type="button"
                  onClick={() => {
                    closeModal();
                    onOpenInstallPage();
                  }}
                  className="text-xs font-bold text-indigo-600 hover:underline"
                >
                  Tam sayfa rehberi aç →
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => {
                  closeModal();
                  onOpenPortal?.();
                }}
                className="rounded-xl bg-[#0b1230] hover:bg-indigo-900 text-white font-extrabold px-4 py-2 text-xs active:scale-[0.97] transition"
              >
                Giriş Ekranına Geç →
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

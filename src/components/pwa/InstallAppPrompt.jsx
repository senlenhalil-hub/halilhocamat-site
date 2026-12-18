import React, { useEffect, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Compass,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import {
  detectDeviceAndPwaState,
  dismissInstallBanner,
  shouldShowInstallBanner,
} from '../../lib/pwaClient';

const IPHONE_STEPS = [
  {
    step: 1,
    title: 'Safari’de siteyi aç',
    desc: 'Instagram veya başka bir uygulama içindeysen sağ köşeden "Safari’de Aç" seçeneğine dokun.',
    icon: Compass,
    accent: 'bg-blue-500/15 text-blue-600 border-blue-200',
  },
  {
    step: 2,
    title: 'Paylaş simgesine dokun',
    desc: 'Safari alt (veya üst) çubuğundaki yukarı oklu Paylaş simgesine bas.',
    icon: Share,
    accent: 'bg-indigo-500/15 text-indigo-600 border-indigo-200',
  },
  {
    step: 3,
    title: 'Ana Ekrana Ekle seçeneğine bas',
    desc: 'Açılan menüyü biraz aşağı kaydırıp "Ana Ekrana Ekle" satırını seç.',
    icon: PlusSquare,
    accent: 'bg-emerald-500/15 text-emerald-600 border-emerald-200',
  },
  {
    step: 4,
    title: 'Ekle butonuna dokun',
    desc: 'Sağ üst köşedeki "Ekle" butonuna basarak kurulumu tamamla.',
    icon: CheckCircle2,
    accent: 'bg-emerald-500/15 text-emerald-600 border-emerald-200',
  },
  {
    step: 5,
    title: 'Ana ekrandan Halilhocamat uygulamasını aç',
    desc: 'Telefonunun ana ekranına eklenen HŞ (Halilhocamat) uygulama simgesine dokun.',
    icon: Smartphone,
    accent: 'bg-slate-900 text-white border-slate-800',
  },
  {
    step: 6,
    title: 'Bildirimleri etkinleştir',
    desc: 'Öğrenci veya Veli girişi yapıp tek dokunuşla anlık ödev ve ders bildirimlerini aç!',
    icon: Bell,
    accent: 'bg-amber-500/15 text-amber-600 border-amber-200',
  },
];

const ANDROID_STEPS = [
  {
    step: 1,
    title: 'Chrome tarayıcısında siteyi aç',
    desc: 'Instagram içindeysen sağ üstteki (⋮) menüsünden "Chrome’da Aç" veya "Tarayıcıda Aç" seçeneğine dokun.',
    icon: Compass,
    accent: 'bg-emerald-500/15 text-emerald-600 border-emerald-200',
  },
  {
    step: 2,
    title: 'Sağ üstteki üç nokta (⋮) menüsüne dokun',
    desc: 'Chrome adres çubuğunun sağ üst köşesinde bulunan menü simgesini aç.',
    icon: MoreVertical,
    accent: 'bg-blue-500/15 text-blue-600 border-blue-200',
  },
  {
    step: 3,
    title: '“Uygulamayı yükle” veya “Ana ekrana ekle”ye bas',
    desc: 'Açılan listeden "Uygulamayı yükle" (veya "Ana ekrana ekle") satırını seçip Yükle butonunu onayla.',
    icon: Download,
    accent: 'bg-emerald-500/15 text-emerald-600 border-emerald-200',
  },
  {
    step: 4,
    title: 'Ana ekrandan Halilhocamat uygulamasını aç',
    desc: 'Telefonunun ana ekranına eklenen HŞ (Halilhocamat) uygulama simgesine dokun.',
    icon: Smartphone,
    accent: 'bg-slate-900 text-white border-slate-800',
  },
  {
    step: 5,
    title: 'Bildirimleri etkinleştir',
    desc: 'Öğrenci veya Veli girişi yapıp tek dokunuşla anlık ödev ve ders bildirimlerini aç!',
    icon: Bell,
    accent: 'bg-amber-500/15 text-amber-600 border-amber-200',
  },
];

export default function InstallAppPrompt({ externalOpenModal, onCloseExternalModal }) {
  const [device, setDevice] = useState(() => detectDeviceAndPwaState());
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showBanner, setShowBanner] = useState(() => shouldShowInstallBanner());
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [guideTab, setGuideTab] = useState(() =>
    detectDeviceAndPwaState().isAndroid ? 'android' : 'ios'
  );
  const [installedJustNow, setInstalledJustNow] = useState(false);

  useEffect(() => {
    const detected = detectDeviceAndPwaState();
    setDevice(detected);
    if (detected.isAndroid && !detected.isIOS) {
      setGuideTab('android');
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
      }
      setShowGuideModal(true);
    }
  }, [externalOpenModal]);

  // Uygulama zaten ana ekrandan standalone açılmışsa kurulum çağrısını asla gösterme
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
      {/* Mobil ve Masaüstü Modern Kurulum Kartı (iPhone'a Ekle + Android'e Ekle Yan Yana) */}
      {showBanner && (
        <div className="bg-gradient-to-r from-slate-950 via-blue-950 to-slate-900 text-white border-b border-white/10">
          <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-slate-900 to-blue-600 border border-white/20 flex items-center justify-center font-extrabold text-sm shadow-lg shrink-0 relative">
                  HŞ
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 absolute -top-0.5 -right-0.5 ring-2 ring-slate-950" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-extrabold text-sm sm:text-base text-white">
                      Halilhocamat Uygulamasını Telefonuna Ekle!
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      <Sparkles className="w-3 h-3" />
                      Ücretsiz Mobil Uygulama
                    </span>
                  </div>
                  <p className="text-xs text-blue-100/90 mt-0.5">
                    Ödevlerini takip et, derslerini kaçırma ve yeni duyurulardan anında haberdar ol.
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

            <div className="flex items-center gap-2 w-full lg:w-auto shrink-0">
              <button
                type="button"
                onClick={handleOpenIosInstall}
                className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-blue-50 text-slate-950 font-extrabold px-3.5 py-2.5 text-xs shadow-lg transition"
              >
                <Smartphone className="w-3.5 h-3.5 text-slate-900 shrink-0" />
                <span>iPhone’a Ekle</span>
              </button>

              <button
                type="button"
                onClick={handleOpenAndroidInstall}
                className="flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-3.5 py-2.5 text-xs shadow-lg shadow-emerald-950/30 transition"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Android’e Ekle</span>
              </button>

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

      {/* Görsel Anlatımlı iPhone & Android Kurulum Rehberi Modalı */}
      {showGuideModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white text-slate-900 rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 sm:p-7 shadow-2xl relative pwa-safe-bottom">
            <button
              type="button"
              onClick={closeModal}
              aria-label="Kapat"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3.5 pr-8">
              <img
                src="/apple-touch-icon.png"
                alt="Halilhocamat Uygulama İkonu"
                className="w-14 h-14 rounded-2xl shadow-md border border-slate-200 shrink-0"
              />
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 text-blue-700 px-2.5 py-0.5 text-[11px] font-extrabold">
                  {guideTab === 'ios'
                    ? 'iPhone & iPad Kurulum Rehberi'
                    : 'Android Telefon & Tablet Rehberi'}
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5 leading-snug">
                  Halilhocamat Uygulamasını Telefonuna Ekle!
                </h3>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 mt-3 leading-relaxed">
              Ödevlerini takip et, derslerini kaçırma ve yeni duyurulardan anında haberdar ol.
            </p>

            {/* Yan Yana iPhone / Android Seçim Sekmeleri */}
            <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1.5 border border-slate-200">
              <button
                type="button"
                onClick={() => setGuideTab('ios')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-3 text-xs font-extrabold transition ${
                  guideTab === 'ios'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>iPhone’a Ekle</span>
              </button>

              <button
                type="button"
                onClick={() => setGuideTab('android')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-3 text-xs font-extrabold transition ${
                  guideTab === 'android'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Android’e Ekle</span>
              </button>
            </div>

            {device.isInAppBrowser && (
              <div className="mt-4 rounded-2xl bg-amber-50 border border-amber-300 p-3.5 text-xs text-amber-900 font-semibold leading-relaxed">
                {guideTab === 'ios' ? (
                  <>
                    <strong>Önemli İpucu:</strong> Şu an Instagram uygulama içi tarayıcısındasınız.
                    iPhone ana ekranına eklemek için önce sağ üstteki <strong>(•••)</strong> veya sağ
                    alttaki pusula simgesinden <strong>“Safari’de Aç”</strong> seçeneğine dokunun.
                  </>
                ) : (
                  <>
                    <strong>Önemli İpucu:</strong> Şu an Instagram uygulama içi tarayıcısındasınız.
                    Android telefonunuza yüklemek için sağ üstteki <strong>(⋮)</strong> menüsünden{' '}
                    <strong>“Chrome’da Aç”</strong> seçeneğine dokunun.
                  </>
                )}
              </div>
            )}

            {guideTab === 'android' ? (
              <div className="mt-4 space-y-3.5">
                {deferredPrompt && (
                  <button
                    type="button"
                    onClick={triggerNativeInstallIfReady}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-4 text-sm shadow-lg transition"
                  >
                    <Download className="w-5 h-5" />
                    Tek Dokunuşla Android Telefonuna Yükle
                  </button>
                )}

                {/* Görsel Chrome Menü -> Uygulamayı Yükle -> Bildirimi Aç Önizleme Şeridi */}
                <div className="rounded-2xl bg-slate-900 text-white p-3.5 flex items-center justify-around text-center text-[11px] font-bold">
                  <div className="flex flex-col items-center gap-1">
                    <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                      <MoreVertical className="w-4 h-4 text-blue-400" />
                    </span>
                    <span>1. Menü (⋮)</span>
                  </div>
                  <span className="text-slate-500">→</span>
                  <div className="flex flex-col items-center gap-1">
                    <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                      <Download className="w-4 h-4 text-emerald-400" />
                    </span>
                    <span>2. Uygulamayı Yükle</span>
                  </div>
                  <span className="text-slate-500">→</span>
                  <div className="flex flex-col items-center gap-1">
                    <span className="w-9 h-9 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center">
                      <Bell className="w-4 h-4" />
                    </span>
                    <span>3. Bildirimi Aç</span>
                  </div>
                </div>

                {/* 5 Adımlı Görsel Android Rehberi */}
                <div className="space-y-2.5">
                  {ANDROID_STEPS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.step}
                        className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3"
                      >
                        <div
                          className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${item.accent}`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-extrabold text-xs sm:text-sm text-slate-900">
                            {item.step}. {item.title}
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <>
                {/* Görsel Safari Paylaş -> Ana Ekrana Ekle Önizleme Şeridi */}
                <div className="mt-4 rounded-2xl bg-slate-900 text-white p-3.5 flex items-center justify-around text-center text-[11px] font-bold">
                  <div className="flex flex-col items-center gap-1">
                    <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                      <Share className="w-4 h-4 text-blue-400" />
                    </span>
                    <span>1. Paylaş</span>
                  </div>
                  <span className="text-slate-500">→</span>
                  <div className="flex flex-col items-center gap-1">
                    <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                      <PlusSquare className="w-4 h-4 text-emerald-400" />
                    </span>
                    <span>2. Ana Ekrana Ekle</span>
                  </div>
                  <span className="text-slate-500">→</span>
                  <div className="flex flex-col items-center gap-1">
                    <span className="w-9 h-9 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center">
                      <Bell className="w-4 h-4" />
                    </span>
                    <span>3. Bildirimi Aç</span>
                  </div>
                </div>

                {/* 6 Adımlı iPhone Rehberi */}
                <div className="mt-4 space-y-2.5">
                  {IPHONE_STEPS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.step}
                        className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3"
                      >
                        <div
                          className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${item.accent}`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-extrabold text-xs sm:text-sm text-slate-900">
                            {item.step}. {item.title}
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{item.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            <button
              type="button"
              onClick={closeModal}
              className="mt-5 w-full rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-3.5 text-sm transition"
            >
              Anladım, Kapat
            </button>
          </div>
        </div>
      )}
    </>
  );
}

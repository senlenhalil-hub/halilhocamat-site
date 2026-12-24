import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Download,
  ExternalLink,
  MoreVertical,
  PlusSquare,
  QrCode,
  Share,
  Share2,
  Smartphone,
  ToggleRight,
} from 'lucide-react';
import { detectDeviceAndPwaState } from '../../lib/pwaClient';
import InstallQrCode, { INSTALL_CANONICAL_URL } from './InstallQrCode';

const IPHONE_STEPS = [
  {
    step: 1,
    title: 'Siteyi Safari tarayıcısında aç',
    desc: 'iPhone’da uygulama kurulumu yalnızca Safari tarayıcısı üzerinden yapılır. WhatsApp veya Instagram içindeysen bağlantıyı Safari’de aç.',
    badge: 'Safari',
    visual: 'safari-open',
  },
  {
    step: 2,
    title: 'Safari’deki Paylaş simgesine dokun',
    desc: 'Safari ekranının alt orta (veya bazı sürümlerde üst) çubuğundaki yukarı oklu Paylaş simgesine dokun.',
    badge: 'Paylaş',
    visual: 'safari-share',
  },
  {
    step: 3,
    title: 'Açılan menüde aşağı kaydır',
    desc: 'Alttan açılan paylaşım menüsünü parmağınla yukarı doğru kaydırarak alt seçenekleri gör.',
    badge: 'Kaydır',
    visual: 'safari-scroll',
  },
  {
    step: 4,
    title: '“Ana Ekrana Ekle” seçeneğine dokun',
    desc: 'Listede artı (+) simgeli “Ana Ekrana Ekle” satırını bul ve üzerine dokun.',
    badge: 'Ana Ekrana Ekle',
    visual: 'safari-add-home',
  },
  {
    step: 5,
    title: 'Uygulama adını kontrol et',
    desc: 'Açılan ekranda uygulama adının “Halil Hoca” veya “Halil Hoca Matematik” olarak göründüğünü kontrol et.',
    badge: 'Ad Kontrolü',
    visual: 'safari-name',
  },
  {
    step: 6,
    title: 'Varsa “Web Uygulaması Olarak Aç”ı etkinleştir',
    desc: 'iOS sürümünde “Web Uygulaması Olarak Aç” anahtarı görünüyorsa yeşil (açık) konumda olduğundan emin ol.',
    badge: 'Web Uygulaması',
    visual: 'safari-webapp-toggle',
  },
  {
    step: 7,
    title: '“Ekle” butonuna bas',
    desc: 'Sağ üst köşedeki mavi “Ekle” butonuna dokunarak uygulamayı telefonunun ana ekranına kaydet.',
    badge: 'Ekle',
    visual: 'safari-confirm',
  },
  {
    step: 8,
    title: 'Ana ekrandan Halil Hoca Matematik simgesini aç',
    desc: 'Telefonunun ana ekranına gelen Halil Hoca Matematik simgesine dokunarak uygulamayı tam ekran açabilirsin.',
    badge: 'Hazır!',
    visual: 'safari-launch',
  },
];

const ANDROID_STEPS = [
  {
    step: 1,
    title: 'Siteyi Google Chrome’da aç',
    desc: 'WhatsApp veya Instagram içindeysen önce sağ üstteki menüden “Chrome’da Aç” seçeneğine dokun.',
    badge: 'Chrome',
    visual: 'android-chrome',
  },
  {
    step: 2,
    title: 'Sağ üstteki üç nokta (⋮) menüsüne dokun',
    desc: 'Chrome adres çubuğunun sağ üst köşesindeki dikey üç nokta simgesine dokun.',
    badge: 'Menü (⋮)',
    visual: 'android-menu',
  },
  {
    step: 3,
    title: '“Uygulamayı yükle” veya “Ana ekrana ekle”yi seç',
    desc: 'Açılan listede “Uygulamayı yükle” (bazı telefonlarda “Ana ekrana ekle”) seçeneğine dokun.',
    badge: 'Seçenek',
    visual: 'android-install-option',
  },
  {
    step: 4,
    title: '“Yükle” butonuna bas',
    desc: 'Ekrana gelen onay kutusunda “Yükle” (veya “Ekle”) butonuna basarak kurulumu başlat.',
    badge: 'Onayla',
    visual: 'android-confirm',
  },
  {
    step: 5,
    title: 'Uygulamayı ana ekrandan aç',
    desc: 'Kurulum birkaç saniyede biter. Ana ekrandaki Halil Hoca Matematik simgesine dokunup giriş yapabilirsin.',
    badge: 'Hazır!',
    visual: 'android-launch',
  },
];

function PhoneMockup({ platform, badge, children }) {
  const isIos = platform === 'ios';
  return (
    <div className="mx-auto w-full max-w-[290px] rounded-[2rem] border-[5px] border-slate-800 bg-slate-950 text-white shadow-2xl overflow-hidden">
      {/* Üst durum çubuğu / Dynamic Island */}
      <div className="flex items-center justify-between px-4 pt-2.5 pb-1.5 text-[10px] font-bold text-slate-300 bg-slate-950">
        <span>09:41</span>
        {isIos ? (
          <div className="w-16 h-4 rounded-full bg-black border border-slate-800" />
        ) : (
          <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
        )}
        <span className="rounded-full bg-indigo-500/25 border border-indigo-400/30 px-2 py-0.5 text-[9px] text-sky-300">
          {badge}
        </span>
      </div>
      <div className="px-3.5 pb-3.5 pt-2">{children}</div>
    </div>
  );
}

function StepPhoneVisual({ visual }) {
  switch (visual) {
    case 'safari-open':
      return (
        <PhoneMockup platform="ios" badge="Safari">
          <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-2.5">
            <div className="flex items-center gap-2 rounded-xl bg-blue-500/20 border-2 border-blue-400 px-2.5 py-2">
              <Compass className="w-5 h-5 text-sky-300 shrink-0" />
              <div className="text-left min-w-0">
                <div className="text-[11px] font-extrabold text-white truncate">
                  halilhocamat-web.vercel.app
                </div>
                <div className="text-[9px] text-sky-200">Safari ile açıldı ✓</div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-amber-300">
              <ArrowUp className="w-3.5 h-3.5 animate-bounce" />
              <span>Adres çubuğu Safari’de olmalı</span>
            </div>
            <div className="rounded-xl bg-white/5 p-2.5 text-center">
              <div className="text-xs font-black text-white">Halil Hoca Matematik</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Dijital Eğitim Merkezi</div>
            </div>
          </div>
        </PhoneMockup>
      );

    case 'safari-share':
      return (
        <PhoneMockup platform="ios" badge="Paylaş">
          <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-3">
            <div className="h-14 rounded-xl bg-gradient-to-br from-indigo-900/60 to-violet-900/60 border border-white/10 flex items-center justify-center text-[11px] font-bold text-slate-200">
              Halil Hoca Matematik
            </div>
            <div className="flex flex-col items-center gap-1 text-emerald-300">
              <span className="text-[10px] font-extrabold">Buraya dokun</span>
              <ArrowDown className="w-4 h-4 animate-bounce" />
            </div>
            <div className="rounded-xl bg-slate-800/90 border border-white/10 px-3 py-2 flex items-center justify-around text-slate-400">
              <span className="text-xs">‹</span>
              <span className="text-xs">›</span>
              <div className="w-9 h-9 rounded-xl bg-blue-500 text-white flex items-center justify-center ring-4 ring-emerald-400/60 shadow-lg">
                <Share className="w-4 h-4" />
              </div>
              <span className="text-xs">📖</span>
              <span className="text-xs">❐</span>
            </div>
          </div>
        </PhoneMockup>
      );

    case 'safari-scroll':
      return (
        <PhoneMockup platform="ios" badge="Menü">
          <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-2">
            <div className="w-10 h-1 rounded-full bg-slate-600 mx-auto" />
            <div className="rounded-xl bg-white/5 px-2.5 py-2 text-[10px] text-slate-400 flex justify-between">
              <span>Kopyala</span>
              <span>📋</span>
            </div>
            <div className="rounded-xl bg-white/5 px-2.5 py-2 text-[10px] text-slate-400 flex justify-between">
              <span>Okuma Listesine Ekle</span>
              <span>👓</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px] font-extrabold">
              <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
              <span>Menüyü aşağı kaydır</span>
            </div>
          </div>
        </PhoneMockup>
      );

    case 'safari-add-home':
      return (
        <PhoneMockup platform="ios" badge="Seç">
          <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-2">
            <div className="rounded-xl bg-white/5 px-2.5 py-1.5 text-[10px] text-slate-400">
              Yer İşareti Ekle
            </div>
            <div className="flex items-center gap-1.5 text-emerald-300 text-[10px] font-extrabold justify-end">
              <span>Buna dokun</span>
              <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
            </div>
            <div className="rounded-xl bg-emerald-500/20 border-2 border-emerald-400 px-3 py-2.5 flex items-center justify-between text-xs font-extrabold text-white shadow-lg">
              <span>Ana Ekrana Ekle</span>
              <PlusSquare className="w-4 h-4 text-emerald-300" />
            </div>
            <div className="rounded-xl bg-white/5 px-2.5 py-1.5 text-[10px] text-slate-500">
              İşaretle
            </div>
          </div>
        </PhoneMockup>
      );

    case 'safari-name':
      return (
        <PhoneMockup platform="ios" badge="Adı">
          <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-2.5">
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>Vazgeç</span>
              <span className="font-bold text-white">Ana Ekrana Ekle</span>
              <span className="text-sky-400 font-bold">Ekle</span>
            </div>
            <div className="rounded-xl bg-white/10 border-2 border-sky-400 p-2.5 flex items-center gap-2.5">
              <img
                src="/apple-touch-icon.png"
                alt="Halil Hoca Matematik"
                className="w-10 h-10 rounded-xl shrink-0"
              />
              <div className="text-left min-w-0">
                <div className="text-xs font-extrabold text-white truncate">Halil Hoca</div>
                <div className="text-[9px] text-slate-300 truncate">
                  halilhocamat-web.vercel.app
                </div>
              </div>
            </div>
            <div className="text-[10px] text-sky-300 font-bold text-center">
              İstersen adını “Halil Hoca Matematik” bırakabilirsin
            </div>
          </div>
        </PhoneMockup>
      );

    case 'safari-webapp-toggle':
      return (
        <PhoneMockup platform="ios" badge="Ayar">
          <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-2.5">
            <div className="rounded-xl bg-white/5 p-2 flex items-center gap-2">
              <img
                src="/apple-touch-icon.png"
                alt="Halil Hoca"
                className="w-8 h-8 rounded-lg shrink-0"
              />
              <span className="text-[11px] font-bold text-slate-200">Halil Hoca Matematik</span>
            </div>
            <div className="rounded-xl bg-emerald-500/20 border-2 border-emerald-400 px-3 py-2.5 flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-extrabold text-white text-left">
                Web Uygulaması Olarak Aç
              </span>
              <ToggleRight className="w-6 h-6 text-emerald-400 shrink-0" />
            </div>
            <div className="text-[10px] text-emerald-200 text-center">
              Yeşil (Açık) olmalı — bazı iOS sürümlerinde bu satır görünmez, normaldir.
            </div>
          </div>
        </PhoneMockup>
      );

    case 'safari-confirm':
      return (
        <PhoneMockup platform="ios" badge="Onay">
          <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-3">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Vazgeç</span>
              <span className="font-bold text-white">Ana Ekrana Ekle</span>
              <span className="rounded-lg bg-blue-500 px-2.5 py-1 font-extrabold text-white ring-4 ring-emerald-400/70">
                Ekle
              </span>
            </div>
            <div className="flex items-center justify-end gap-1 text-emerald-300 text-[10px] font-extrabold pr-1">
              <span>Sağ üstteki Ekle’ye bas</span>
              <ArrowUp className="w-3.5 h-3.5 animate-bounce" />
            </div>
            <div className="rounded-xl bg-white/5 p-2.5 flex items-center gap-2.5">
              <img
                src="/apple-touch-icon.png"
                alt="Halil Hoca"
                className="w-9 h-9 rounded-xl"
              />
              <div className="text-left text-[10px] text-slate-300">
                Ana ekrana kısayol değil, tam ekran uygulama eklenir.
              </div>
            </div>
          </div>
        </PhoneMockup>
      );

    case 'safari-launch':
    case 'android-launch':
      return (
        <PhoneMockup platform={visual === 'safari-launch' ? 'ios' : 'android'} badge="Ana Ekran">
          <div className="rounded-2xl bg-gradient-to-br from-indigo-950 via-slate-900 to-violet-950 border border-white/15 p-3.5 space-y-3">
            <div className="grid grid-cols-3 gap-3 items-center justify-items-center">
              <div className="w-11 h-11 rounded-2xl bg-white/10" />
              <div className="flex flex-col items-center gap-1">
                <div className="relative">
                  <img
                    src="/apple-touch-icon.png"
                    alt="Halil Hoca Matematik"
                    className="w-12 h-12 rounded-2xl ring-4 ring-emerald-400 shadow-lg"
                  />
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center text-[10px] font-black">
                    ✓
                  </span>
                </div>
                <span className="text-[9.5px] font-extrabold text-white whitespace-nowrap">
                  Halil Hoca
                </span>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-white/10" />
            </div>
            <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-2 text-[10px] font-bold text-emerald-200 text-center">
              Simgeye dokunup uygulamayı aç ve giriş yap!
            </div>
          </div>
        </PhoneMockup>
      );

    case 'android-chrome':
      return (
        <PhoneMockup platform="android" badge="Chrome">
          <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-2.5">
            <div className="flex items-center gap-2 rounded-xl bg-emerald-500/20 border-2 border-emerald-400 px-2.5 py-2">
              <Compass className="w-5 h-5 text-emerald-300 shrink-0" />
              <div className="text-left min-w-0">
                <div className="text-[11px] font-extrabold text-white truncate">
                  halilhocamat-web.vercel.app
                </div>
                <div className="text-[9px] text-emerald-200">Google Chrome ile açık ✓</div>
              </div>
            </div>
            <div className="rounded-xl bg-white/5 p-2.5 text-[10px] text-slate-300 text-center">
              Samsung / Xiaomi kullanıyorsan Chrome tarayıcısı önerilir.
            </div>
          </div>
        </PhoneMockup>
      );

    case 'android-menu':
      return (
        <PhoneMockup platform="android" badge="Menü">
          <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-2.5">
            <div className="flex items-center justify-between rounded-xl bg-slate-800 px-2.5 py-2">
              <span className="text-[10px] text-slate-300 truncate">
                halilhocamat-web.vercel.app
              </span>
              <div className="w-8 h-8 rounded-lg bg-emerald-500 text-slate-950 flex items-center justify-center ring-4 ring-emerald-400/50 shrink-0">
                <MoreVertical className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-center justify-end gap-1 text-emerald-300 text-[10px] font-extrabold">
              <span>Sağ üstteki üç noktaya dokun</span>
              <ArrowUp className="w-3.5 h-3.5 animate-bounce" />
            </div>
          </div>
        </PhoneMockup>
      );

    case 'android-install-option':
      return (
        <PhoneMockup platform="android" badge="Yükle">
          <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-2">
            <div className="rounded-lg bg-white/5 px-2.5 py-1.5 text-[10px] text-slate-400 text-left">
              Yeni sekme
            </div>
            <div className="rounded-xl bg-emerald-500/20 border-2 border-emerald-400 px-3 py-2.5 flex items-center justify-between text-xs font-extrabold text-white">
              <span>Uygulamayı yükle</span>
              <Download className="w-4 h-4 text-emerald-300" />
            </div>
            <div className="text-[10px] text-slate-400 text-center">
              (Bazı cihazlarda “Ana ekrana ekle” yazar)
            </div>
          </div>
        </PhoneMockup>
      );

    case 'android-confirm':
      return (
        <PhoneMockup platform="android" badge="Onayla">
          <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/apple-touch-icon.png"
                alt="Halil Hoca Matematik"
                className="w-10 h-10 rounded-xl"
              />
              <div className="text-left">
                <div className="text-xs font-extrabold text-white">Halil Hoca Matematik</div>
                <div className="text-[9px] text-slate-400">halilhocamat-web.vercel.app</div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <span className="text-[11px] text-slate-400 px-2 py-1">İptal</span>
              <span className="rounded-xl bg-emerald-500 text-slate-950 font-extrabold px-4 py-1.5 text-xs ring-4 ring-emerald-400/50">
                Yükle
              </span>
            </div>
          </div>
        </PhoneMockup>
      );

    default:
      return null;
  }
}

export default function InstallGuideExperience({
  initialTab = null,
  deferredPrompt = null,
  onTriggerNativeInstall = null,
  onCompleted = null,
  onOpenPortal = null,
  onCopyToast = null,
  compact = false,
}) {
  const [device, setDevice] = useState(() => detectDeviceAndPwaState());
  const [activeTab, setActiveTab] = useState(() => {
    if (initialTab === 'ios' || initialTab === 'android' || initialTab === 'qr') {
      return initialTab;
    }
    const d = detectDeviceAndPwaState();
    if (d.isIOS) return 'ios';
    if (d.isAndroid) return 'android';
    return 'qr';
  });
  const [iosStepIdx, setIosStepIdx] = useState(0);
  const [androidStepIdx, setAndroidStepIdx] = useState(0);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    setDevice(detectDeviceAndPwaState());
  }, []);

  useEffect(() => {
    if (initialTab === 'ios' || initialTab === 'android' || initialTab === 'qr') {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const currentUrl =
    typeof window !== 'undefined' && window.location.origin.includes('vercel.app')
      ? `${window.location.origin}/kurulum`
      : INSTALL_CANONICAL_URL;

  const copyInstallUrl = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopiedUrl(true);
      onCopyToast?.('Kurulum bağlantısı kopyalandı.');
      setTimeout(() => setCopiedUrl(false), 2200);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = currentUrl;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setCopiedUrl(true);
        onCopyToast?.('Kurulum bağlantısı kopyalandı.');
        setTimeout(() => setCopiedUrl(false), 2200);
      } catch {
        // ignore
      }
      document.body.removeChild(ta);
    }
  };

  const shareInstallUrl = async () => {
    const shareText =
      'Halil Hoca Matematik uygulamasını telefonunuza kolayca yüklemek için kurulum rehberi:';
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Halil Hoca Matematik — Kurulum Rehberi',
          text: shareText,
          url: currentUrl,
        });
        return;
      } catch {
        return;
      }
    }
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${currentUrl}`)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  // Android WhatsApp/in-app tarayıcıdan gerçek Chrome intent bağlantısı
  const androidChromeIntentUrl = (() => {
    try {
      const parsed = new URL(currentUrl);
      return `intent://${parsed.host}${parsed.pathname}${parsed.search}#Intent;scheme=https;package=com.android.chrome;end`;
    } catch {
      return '';
    }
  })();

  // Kurulu uygulama (standalone) tespit edildiğinde tekrar kurulum önerisi gösterme
  if (device.isStandalone) {
    return (
      <div className="rounded-3xl bg-gradient-to-br from-[#0b1230] via-indigo-950 to-violet-900 text-white p-6 sm:p-8 text-center space-y-4 shadow-xl">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9 text-emerald-300" />
        </div>
        <h2 className="text-xl sm:text-2xl font-black">
          Halil Hoca Matematik Uygulamasındasınız!
        </h2>
        <p className="text-xs sm:text-sm text-blue-100/90 max-w-md mx-auto">
          Uygulama telefonunuzda bağımsız uygulama modunda çalışıyor. Doğrudan Öğrenci ve Veli
          giriş ekranına geçebilirsiniz.
        </p>
        {onOpenPortal && (
          <button
            type="button"
            onClick={onOpenPortal}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-6 py-3.5 text-sm shadow-lg transition"
          >
            <span>Öğrenci / Veli Giriş Ekranına Git</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  }

  const steps = activeTab === 'ios' ? IPHONE_STEPS : ANDROID_STEPS;
  const stepIdx = activeTab === 'ios' ? iosStepIdx : androidStepIdx;
  const setStepIdx = activeTab === 'ios' ? setIosStepIdx : setAndroidStepIdx;
  const currentStep = steps[stepIdx] || steps[0];
  const progressPercent = Math.round(((stepIdx + 1) / steps.length) * 100);

  return (
    <div className="space-y-4">
      {/* WHATSAPP / INSTAGRAM UYGULAMA İÇİ TARAYICI UYARISI */}
      {device.isInAppBrowser && (
        <div className="rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-300 p-4 sm:p-5 space-y-3 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-200/70 text-amber-900 px-2.5 py-0.5 text-[10px] font-extrabold">
                {device.inAppName || 'Uygulama İçi'} Tarayıcısı Algılandı
              </div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 mt-1">
                Uygulamayı Yüklemek İçin Tarayıcıda Aç
              </h3>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                {device.isIOS ? (
                  <>
                    Şu an <strong>{device.inAppName || 'uygulama içi'}</strong> ekranındasınız.
                    iPhone’da “Ana Ekrana Ekle” seçeneği yalnızca <strong>Safari</strong>’de
                    görünür. Ekranın sağ alt veya sağ üst köşesindeki{' '}
                    <strong>Safari (pusula)</strong> simgesine dokunarak açın ya da bağlantıyı
                    kopyalayıp Safari’ye yapıştırın.
                  </>
                ) : (
                  <>
                    Şu an <strong>{device.inAppName || 'uygulama içi'}</strong> ekranındasınız.
                    Android’de uygulamayı yüklemek için sayfayı <strong>Google Chrome</strong>’da
                    açmanız gerekir. Aşağıdaki butona dokunun veya sağ üstteki <strong>(⋮)</strong>{' '}
                    menüsünden <strong>“Chrome’da aç”</strong> seçeneğini seçin.
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {device.isAndroid && androidChromeIntentUrl && (
              <a
                href={androidChromeIntentUrl}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-4 py-2.5 text-xs shadow transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Chrome’da Aç</span>
              </a>
            )}
            <button
              type="button"
              onClick={copyInstallUrl}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold px-4 py-2.5 text-xs shadow transition"
            >
              {copiedUrl ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedUrl ? 'Bağlantı Kopyalandı!' : 'Bağlantıyı Kopyala'}</span>
            </button>
          </div>
        </div>
      )}

      {/* CİHAZ SEÇİM SEKMELERİ */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 p-1.5 border border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('ios')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-2 text-xs font-extrabold transition ${
            activeTab === 'ios'
              ? 'bg-gradient-to-r from-[#0b1230] to-indigo-900 text-white shadow-sm'
              : 'text-slate-700 hover:text-slate-900'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5 shrink-0" />
          <span>iPhone</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('android')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-2 text-xs font-extrabold transition ${
            activeTab === 'android'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-700 hover:text-slate-900'
          }`}
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>Android</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('qr')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-2 text-xs font-extrabold transition ${
            activeTab === 'qr'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-700 hover:text-slate-900'
          }`}
        >
          <QrCode className="w-3.5 h-3.5 shrink-0" />
          <span>QR Kod</span>
        </button>
      </div>

      {/* QR KOD SEKMESİ */}
      {activeTab === 'qr' ? (
        <InstallQrCode url={currentUrl} compact={compact} onCopySuccess={() => onCopyToast?.('Kurulum bağlantısı kopyalandı.')} />
      ) : (
        <div className="rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-6 shadow-sm space-y-4">
          {/* Başlık + Adım Sayacı */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 text-indigo-700 px-2.5 py-0.5 text-[11px] font-extrabold">
                {activeTab === 'ios'
                  ? 'iPhone & iPad (Safari)'
                  : 'Android Telefon & Tablet (Chrome)'}
              </span>
              <h3 className="text-base sm:text-xl font-black text-slate-900 mt-1">
                {activeTab === 'ios'
                  ? 'iPhone’a Uygulamayı Yükle'
                  : 'Android’e Uygulamayı Yükle'}
              </h3>
            </div>
            <span className="rounded-2xl bg-slate-900 text-white px-3.5 py-1.5 text-xs font-black">
              Adım {stepIdx + 1} / {steps.length}
            </span>
          </div>

          {/* Android gerçek tarayıcı yükleme butonu (yalnızca beforeinstallprompt varsa) */}
          {activeTab === 'android' && deferredPrompt && typeof onTriggerNativeInstall === 'function' && (
            <button
              type="button"
              onClick={onTriggerNativeInstall}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold py-3.5 px-4 text-sm shadow-lg transition"
            >
              <Download className="w-5 h-5" />
              <span>Tek Dokunuşla Halil Hoca Matematik’i Yükle</span>
            </button>
          )}

          {/* İlerleme Çubuğu */}
          <div className="space-y-1.5">
            <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  activeTab === 'ios'
                    ? 'bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-500'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-500'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-center gap-1.5 pt-0.5">
              {steps.map((st, idx) => (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => setStepIdx(idx)}
                  aria-label={`Adım ${st.step}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === stepIdx
                      ? activeTab === 'ios'
                        ? 'w-6 bg-indigo-600'
                        : 'w-6 bg-emerald-600'
                      : idx < stepIdx
                        ? 'w-2 bg-emerald-400'
                        : 'w-2 bg-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Aktif Adım Kartı */}
          <div className="grid md:grid-cols-12 gap-4 items-center pt-1">
            <div className="md:col-span-6 order-2 md:order-1 space-y-3">
              <div className="flex items-start gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black shrink-0 shadow-md ${
                    activeTab === 'ios'
                      ? 'bg-gradient-to-br from-[#0b1230] to-indigo-700 text-white'
                      : 'bg-gradient-to-br from-emerald-600 to-teal-600 text-white'
                  }`}
                >
                  {currentStep.step}
                </div>
                <div className="min-w-0">
                  <h4 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                    {currentStep.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                    {currentStep.desc}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-[11px] text-slate-600 leading-relaxed">
                {activeTab === 'ios' ? (
                  <>
                    <strong>Not:</strong> Menü isimleri ve Paylaş simgesinin yeri iOS sürümüne
                    göre küçük farklılıklar gösterebilir.
                  </>
                ) : (
                  <>
                    <strong>Not:</strong> Samsung Internet, Xiaomi (MIUI) veya diğer Android
                    telefonlarda menü adları “Ana ekrana ekle” veya “Uygulamayı yükle” şeklinde
                    değişebilir.
                  </>
                )}
              </div>
            </div>

            <div className="md:col-span-6 order-1 md:order-2">
              <StepPhoneVisual visual={currentStep.visual} />
            </div>
          </div>

          {/* İleri / Geri / Kurulumu Tamamladım Butonları */}
          <div className="flex items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 font-extrabold px-4 py-3 text-xs sm:text-sm transition"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Geri</span>
            </button>

            {stepIdx < steps.length - 1 ? (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-2xl text-white font-extrabold px-6 py-3 text-xs sm:text-sm shadow-md transition ${
                  activeTab === 'ios'
                    ? 'bg-gradient-to-r from-[#0b1230] via-indigo-700 to-violet-700'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                <span>Sonraki Adım</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onCompleted?.();
                  onOpenPortal?.();
                }}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-5 py-3 text-xs sm:text-sm shadow-lg transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Kurulumu Tamamladım</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* PAYLAŞIM VE KOPYALAMA ÇUBUĞU */}
      <div className="rounded-2xl bg-slate-900 text-white p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2.5">
        <div className="text-xs text-slate-300 font-semibold">
          Bu kurulum rehberini velilere veya öğrencilere gönder:
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={copyInstallUrl}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3 py-2 text-xs font-extrabold transition"
          >
            {copiedUrl ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copiedUrl ? 'Kopyalandı' : 'Bağlantıyı Kopyala'}</span>
          </button>
          <button
            type="button"
            onClick={shareInstallUrl}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-2 text-xs font-extrabold transition"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Bağlantıyı Paylaş</span>
          </button>
        </div>
      </div>
    </div>
  );
}

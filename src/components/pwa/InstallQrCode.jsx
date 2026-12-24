import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, QrCode, Share2, Smartphone } from 'lucide-react';

export const INSTALL_CANONICAL_URL = 'https://halilhocamat-web.vercel.app/kurulum';

export default function InstallQrCode({
  url = INSTALL_CANONICAL_URL,
  compact = false,
  onCopySuccess,
}) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(url, {
      width: compact ? 180 : 240,
      margin: 2,
      color: {
        dark: '#0b1230',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    })
      .then((dataUrl) => {
        if (alive) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (alive) setQrDataUrl('');
      });

    return () => {
      alive = false;
    };
  }, [url, compact]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      onCopySuccess?.();
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        onCopySuccess?.();
        setTimeout(() => setCopied(false), 2200);
      } catch {
        // ignore
      }
      document.body.removeChild(ta);
    }
  };

  const handleShare = async () => {
    const shareText =
      'Halil Hoca Matematik uygulamasını telefonunuza kolayca yüklemek için kurulum rehberi:';
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Halil Hoca Matematik — Kurulum Rehberi',
          text: shareText,
          url,
        });
        return;
      } catch {
        // Kullanıcı iptal ettiyse sessizce çık
        return;
      }
    }
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${url}`)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="rounded-3xl border border-indigo-200/80 bg-gradient-to-br from-white via-indigo-50/40 to-sky-50/50 p-5 sm:p-6 text-center space-y-4 shadow-sm">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 text-indigo-800 px-3 py-1 text-xs font-extrabold">
        <QrCode className="w-3.5 h-3.5" />
        <span>QR Kod ile Hızlı Mobil Kurulum</span>
      </div>

      <div className="space-y-1">
        <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
          Telefon Kamerası ile Okutun
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
          Telefonunuzun kamerasını aşağıdaki QR koda tutun. Açılan{' '}
          <strong className="text-indigo-700">/kurulum</strong> sayfası cihazınızı otomatik tanıyıp
          adım adım kurulumu gösterecektir.
        </p>
      </div>

      <div className="flex justify-center">
        <div className="rounded-3xl bg-white p-3.5 shadow-lg border-2 border-indigo-200/80 inline-flex flex-col items-center gap-2">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt="Halil Hoca Matematik Kurulum QR Kodu"
              className={compact ? 'w-40 h-40 rounded-xl' : 'w-52 h-52 sm:w-56 sm:h-56 rounded-xl'}
            />
          ) : (
            <div className="w-48 h-48 rounded-xl bg-slate-100 animate-pulse flex items-center justify-center text-xs text-slate-400">
              QR oluşturuluyor...
            </div>
          )}
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-slate-700">
            <Smartphone className="w-3.5 h-3.5 text-indigo-600" />
            <span>Halil Hoca Matematik</span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-slate-900/5 border border-slate-200 px-3.5 py-2.5 text-xs font-mono text-slate-700 break-all select-text">
        {url}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold px-4 py-2.5 text-xs sm:text-sm shadow transition"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Bağlantı Kopyalandı' : 'Bağlantıyı Kopyala'}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-4 py-2.5 text-xs sm:text-sm shadow transition"
        >
          <Share2 className="w-4 h-4" />
          <span>Bağlantıyı Paylaş</span>
        </button>
      </div>
    </div>
  );
}

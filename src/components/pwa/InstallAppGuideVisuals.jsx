import React from 'react';
import { Share, PlusSquare, MoreVertical, Download, CheckCircle2 } from 'lucide-react';

function PhoneFrame({ title, badge, children }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-950 text-white p-3.5 shadow-inner space-y-2.5">
      <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
        <span className="font-bold text-slate-200">{title}</span>
        <span className="rounded-full bg-white/10 px-2 py-0.5 text-emerald-300 font-bold">
          {badge}
        </span>
      </div>
      {children}
    </div>
  );
}

export function IosInstallVisualSteps() {
  return (
    <div className="grid sm:grid-cols-3 gap-3">
      <PhoneFrame title="1. Adım" badge="Safari">
        <div className="rounded-xl bg-slate-900 border border-white/10 p-3 space-y-2 text-center">
          <div className="text-[11px] text-slate-300">Alt çubukta Paylaş simgesine dokun</div>
          <div className="mx-auto w-10 h-10 rounded-xl bg-blue-600/25 border border-blue-400/40 flex items-center justify-center text-blue-300">
            <Share className="w-5 h-5" />
          </div>
          <div className="text-[10px] text-slate-400">Safari dışındaysa önce Safari’de aç</div>
        </div>
      </PhoneFrame>

      <PhoneFrame title="2. Adım" badge="Menü">
        <div className="rounded-xl bg-slate-900 border border-white/10 p-3 space-y-2">
          <div className="flex items-center justify-between rounded-lg bg-white/10 px-2.5 py-2 text-[11px] font-bold">
            <span>Ana Ekrana Ekle</span>
            <PlusSquare className="w-4 h-4 text-emerald-300" />
          </div>
          <div className="text-[10px] text-slate-400 text-center">
            Listeyi aşağı kaydırıp seç
          </div>
        </div>
      </PhoneFrame>

      <PhoneFrame title="3. Adım" badge="Tamam">
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 p-3 space-y-1.5 text-center">
          <CheckCircle2 className="w-6 h-6 text-emerald-300 mx-auto" />
          <div className="text-[11px] font-extrabold text-white">Ekle’ye Bas</div>
          <div className="text-[10px] text-emerald-200">
            Halilhocamat ikonu ana ekranda
          </div>
        </div>
      </PhoneFrame>
    </div>
  );
}

export function AndroidInstallVisualSteps() {
  return (
    <div className="grid sm:grid-cols-3 gap-3">
      <PhoneFrame title="1. Adım" badge="Chrome">
        <div className="rounded-xl bg-slate-900 border border-white/10 p-3 space-y-2 text-center">
          <div className="text-[11px] text-slate-300">Sağ üstteki menüye dokun</div>
          <div className="mx-auto w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-white">
            <MoreVertical className="w-5 h-5" />
          </div>
          <div className="text-[10px] text-slate-400">veya sayfadaki Yükle butonunu kullan</div>
        </div>
      </PhoneFrame>

      <PhoneFrame title="2. Adım" badge="Kur">
        <div className="rounded-xl bg-slate-900 border border-white/10 p-3 space-y-2">
          <div className="flex items-center justify-between rounded-lg bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-2 text-[11px] font-bold text-emerald-200">
            <span>Uygulamayı Yükle</span>
            <Download className="w-4 h-4" />
          </div>
          <div className="text-[10px] text-slate-400 text-center">
            Onay penceresinde Yükle de
          </div>
        </div>
      </PhoneFrame>

      <PhoneFrame title="3. Adım" badge="Hazır">
        <div className="rounded-xl bg-blue-500/15 border border-blue-400/30 p-3 space-y-1.5 text-center">
          <CheckCircle2 className="w-6 h-6 text-blue-300 mx-auto" />
          <div className="text-[11px] font-extrabold text-white">Uygulama Açıldı</div>
          <div className="text-[10px] text-blue-200">
            Bildirimleri tek dokunuşla aç
          </div>
        </div>
      </PhoneFrame>
    </div>
  );
}

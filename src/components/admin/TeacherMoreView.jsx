import React, { useState } from 'react';
import {
  Bell,
  BookMarked,
  ChevronLeft,
  CreditCard,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Film,
  Pencil,
  Printer,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react';
import AdminNotificationCenter from '../pwa/AdminNotificationCenter';
import TeacherPaymentTracker from './TeacherPaymentTracker';
import TeacherTemplatesModal from './TeacherTemplatesModal';

const RESOURCE_GRADES = ['5. Sınıf', '6. Sınıf', '7. Sınıf', '8. Sınıf (LGS)', '9. Sınıf', '10. Sınıf', '11. Sınıf', '12. Sınıf (YKS)'];
const RESOURCE_CATEGORIES = ['Konu Özeti', 'Çalışma Kağıdı', 'Yazılıya Hazırlık', 'Deneme Sınavı'];

function extractResourceGradeOrder(gradeStr) {
  const m = String(gradeStr || '').match(/(\d{1,2})/);
  return m ? Number(m[1]) : 99;
}

export default function TeacherMoreView({
  subSection,
  setSubSection,
  adminSession,
  onAdminSessionEstablished,
  adminServerError,
  students,
  payments,
  needsMigration,
  onSavePayments,
  onScheduleUndo,
  templates = [],
  onSaveTemplates,
  onOpenTemplates,
  onOpenWorksheetGenerator,
  onOpenAiGenerator,
  resources,
  onAddResource,
  onDeleteResource,
  videos,
  onAddVideo,
  onDeleteVideo,
  reviews,
  onApproveReview,
  onDeleteReview,
  settings,
  setSettings,
  onPersistSettings,
  onNotify,
}) {
  const [showPin, setShowPin] = useState(false);
  const [newResource, setNewResource] = useState({
    grade: RESOURCE_GRADES[3],
    category: RESOURCE_CATEGORIES[0],
    title: '',
    url: '',
    description: '',
  });
  const [sendAnnouncement, setSendAnnouncement] = useState(false);

  const [newVideo, setNewVideo] = useState({
    title: '',
    duration: '',
    topic: '',
    instagramUrl: '',
  });

  if (subSection === 'menu') {
    const cards = [
      {
        id: 'pdf',
        title: 'Soru Üret & PDF',
        desc: 'AI soru üretimi, A4 yazılı çıktısı ve ücretsiz PDF kaynaklar',
        icon: Printer,
      },
      {
        id: 'bildirimler',
        title: 'Bildirim Merkezi',
        desc: 'Veli ve öğrencilere toplu veya tekil Web Push duyurusu',
        icon: Bell,
      },
      {
        id: 'odemeler',
        title: 'Ders ve Ödeme Takibi',
        desc: 'Paketler, yapılan ders sayısı, ödendi/bekliyor (yalnızca öğretmen)',
        icon: CreditCard,
      },
      {
        id: 'sablonlar',
        title: 'Ödev & Yorum Şablonlarım',
        desc: 'Dersi Bitir ekranında tek dokunuşla kullanacağınız şablonlar',
        icon: BookMarked,
        action: onOpenTemplates,
      },
      {
        id: 'icerik',
        title: 'Reels & Veli Yorumları',
        desc: 'Ana sayfa videoları ve bekleyen veli yorum onayları',
        icon: Film,
        badge: (reviews || []).filter((r) => r.status === 'pending').length,
      },
      {
        id: 'ayarlar',
        title: 'Ayarlar',
        desc: 'Profil, WhatsApp, Instagram, PIN kodu ve hakkımda metinleri',
        icon: Settings,
      },
    ];

    return (
      <div className="grid sm:grid-cols-2 gap-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => (c.action ? c.action() : setSubSection(c.id))}
              className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-indigo-300 dark:hover:border-indigo-700 transition flex items-start gap-3.5"
            >
              <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {c.title}
                  </span>
                  {c.badge > 0 && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      {c.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {c.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => setSubSection('menu')}
        className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-extrabold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Daha Menüsüne Dön</span>
      </button>

      {subSection === 'bildirimler' && (
        <AdminNotificationCenter
          adminSession={adminSession}
          onAdminSessionEstablished={onAdminSessionEstablished}
          adminServerError={adminServerError}
          students={students}
          onNotifyToast={onNotify}
        />
      )}

      {subSection === 'odemeler' && (
        <TeacherPaymentTracker
          students={students}
          payments={payments}
          needsMigration={needsMigration}
          onSavePayments={onSavePayments}
          onScheduleUndo={onScheduleUndo}
          onNotify={onNotify}
        />
      )}

      {subSection === 'sablonlar' && (
        <TeacherTemplatesModal
          inline
          open
          templates={templates}
          onSaveTemplates={onSaveTemplates}
          onNotify={onNotify}
        />
      )}

      {subSection === 'pdf' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                AI Soru Üret & A4 PDF Çalışma Kağıdı
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Görsel diyagramlı yeni nesil sorular üretip doğrudan PDF çıktısı alın.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenAiGenerator}
                className="min-h-[44px] px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>AI Soru Üret</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenWorksheetGenerator(null)}
                className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-800 dark:text-white inline-flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>PDF Üretici</span>
              </button>
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newResource.title.trim() || !newResource.url.trim()) {
                onNotify?.('Başlık ve PDF bağlantısı zorunludur.', 'error');
                return;
              }
              await onAddResource(newResource, sendAnnouncement);
              setNewResource((p) => ({ ...p, title: '', url: '', description: '' }));
            }}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span>Ücretsiz PDF Kaynağı Ekle</span>
              </span>
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendAnnouncement}
                  onChange={(e) => setSendAnnouncement(e.target.checked)}
                />
                <span>Bildirim gönder</span>
              </label>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              <select
                value={newResource.grade}
                onChange={(e) => setNewResource((p) => ({ ...p, grade: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-bold text-slate-900 dark:text-white"
              >
                {RESOURCE_GRADES.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
              <select
                value={newResource.category}
                onChange={(e) => setNewResource((p) => ({ ...p, category: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-bold text-slate-900 dark:text-white"
              >
                {RESOURCE_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              <input
                value={newResource.title}
                onChange={(e) => setNewResource((p) => ({ ...p, title: e.target.value }))}
                placeholder="PDF Başlığı"
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
              />
              <input
                value={newResource.url}
                onChange={(e) => setNewResource((p) => ({ ...p, url: e.target.value }))}
                placeholder="PDF URL (https://...)"
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
            >
              Kaynağı Ekle
            </button>
          </form>

          {(resources || []).length > 0 && (
            <div className="space-y-2">
              {[...resources]
                .sort((a, b) => extractResourceGradeOrder(a.grade) - extractResourceGradeOrder(b.grade))
                .map((res) => (
                  <div
                    key={res.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-extrabold text-slate-900 dark:text-white truncate">{res.title}</div>
                      <div className="text-slate-500 dark:text-slate-400">{res.grade} • {res.category}</div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {res.url && (
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noreferrer"
                          className="min-w-[40px] min-h-[40px] rounded-xl text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 flex items-center justify-center"
                          title="PDF Önizle"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setNewResource({
                            grade: res.grade || RESOURCE_GRADES[3],
                            category: res.category || RESOURCE_CATEGORIES[0],
                            title: res.title || '',
                            url: res.url || '',
                            description: res.description || '',
                          });
                          onDeleteResource(res.id);
                          onNotify?.('Kaynak düzenlemek için yukarıdaki forma aktarıldı.');
                        }}
                        className="min-w-[40px] min-h-[40px] rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
                        title="Düzenle"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteResource(res.id)}
                        className="min-w-[40px] min-h-[40px] rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center"
                        title="Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {subSection === 'icerik' && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newVideo.title.trim()) return;
              await onAddVideo(newVideo);
              setNewVideo({ title: '', duration: '', topic: '', instagramUrl: '' });
            }}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
          >
            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
              Yeni Reels / Ders Kesiti Ekle
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              <input
                value={newVideo.title}
                onChange={(e) => setNewVideo((p) => ({ ...p, title: e.target.value }))}
                placeholder="Video Başlığı"
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
              />
              <input
                value={newVideo.topic}
                onChange={(e) => setNewVideo((p) => ({ ...p, topic: e.target.value }))}
                placeholder="Konu (Örn: LGS Taktik)"
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
              />
              <input
                value={newVideo.duration}
                onChange={(e) => setNewVideo((p) => ({ ...p, duration: e.target.value }))}
                placeholder="Süre (Örn: 00:58)"
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
              />
              <input
                value={newVideo.instagramUrl}
                onChange={(e) => setNewVideo((p) => ({ ...p, instagramUrl: e.target.value }))}
                placeholder="Instagram Linki"
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
            >
              Video Ekle
            </button>
          </form>

          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
              Yayınlanan Videolar ({(videos || []).length})
            </div>
            {(videos || []).map((v) => (
              <div
                key={v.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 flex items-center justify-between text-xs"
              >
                <span className="font-bold text-slate-900 dark:text-white truncate">{v.title}</span>
                <button
                  type="button"
                  onClick={() => onDeleteVideo(v.id)}
                  className="min-w-[40px] min-h-[40px] rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
              Veli & Öğrenci Yorumları ({(reviews || []).length})
            </div>
            {(reviews || []).map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-extrabold text-slate-900 dark:text-white">
                    {rev.author} ({rev.status === 'pending' ? 'Onay Bekliyor' : 'Yayında'})
                  </div>
                  <div className="text-slate-600 dark:text-slate-300">“{rev.text}”</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {rev.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => onApproveReview(rev)}
                      className="min-h-[38px] px-3 rounded-lg bg-emerald-600 text-white font-bold"
                    >
                      Onayla
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteReview(rev)}
                    className="min-w-[38px] min-h-[38px] rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subSection === 'ayarlar' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-3">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                  Ana Sayfa Dinamik Duyuru / Kamp Banner&apos;ı
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300">
                  Açıkken ana sayfanın üstünde duyuru banner&apos;ı görünür; kapattığınızda tamamen gizlenir.
                </div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(settings.examCampEnabled)}
                onChange={(e) =>
                  setSettings((p) => ({ ...p, examCampEnabled: e.target.checked }))
                }
                className="h-5 w-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 shrink-0"
              />
            </label>
            {Boolean(settings.examCampEnabled) && (
              <div className="space-y-2.5 pt-1">
                <div className="grid sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10.5px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                      Tarih / Etiket
                    </label>
                    <input
                      value={settings.examCampBadge || ''}
                      onChange={(e) => setSettings((p) => ({ ...p, examCampBadge: e.target.value }))}
                      placeholder="Örn: Ücretsiz Canlı Kamp"
                      className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-bold text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10.5px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                      Duyuru Başlığı
                    </label>
                    <input
                      value={settings.examCampTitle || ''}
                      onChange={(e) => setSettings((p) => ({ ...p, examCampTitle: e.target.value }))}
                      placeholder="Örn: Ücretsiz Yazılıya Hazırlık Dersleri"
                      className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-bold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                    Açıklama Metni
                  </label>
                  <input
                    value={settings.examCampSubtitle || ''}
                    onChange={(e) => setSettings((p) => ({ ...p, examCampSubtitle: e.target.value }))}
                    placeholder="Örn: 5, 6 ve 7. sınıflar için canlı yazılı kampına ücretsiz kayıt oluşturun."
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs">
                  <span className="font-mono text-[11px] text-indigo-700 dark:text-indigo-300 truncate">
                    {typeof window !== 'undefined' ? `${window.location.origin}/kayit` : '/kayit'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const url = `${window.location.origin}/kayit`;
                      navigator.clipboard?.writeText(url);
                      onNotify?.('Direkt kayıt linki (/kayit) kopyalandı!');
                    }}
                    className="min-h-[34px] px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold shrink-0"
                  >
                    Linki Kopyala
                  </button>
                </div>
              </div>
            )}
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Ad Soyad / Marka</label>
            <input
              value={settings.teacherName}
              onChange={(e) => setSettings((p) => ({ ...p, teacherName: e.target.value }))}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Alt Başlık</label>
            <input
              value={settings.brandSubtitle}
              onChange={(e) => setSettings((p) => ({ ...p, brandSubtitle: e.target.value }))}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">WhatsApp (905XX...)</label>
            <input
              value={settings.whatsappNumber}
              onChange={(e) => setSettings((p) => ({ ...p, whatsappNumber: e.target.value }))}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Instagram Kullanıcı Adı</label>
            <input
              value={settings.instagramHandle || ''}
              onChange={(e) => {
                const handle = e.target.value.replace('@', '').trim();
                setSettings((p) => ({
                  ...p,
                  instagramHandle: handle,
                  instagramUrl: `https://instagram.com/${handle}`,
                }));
              }}
              placeholder="halilhocamat_01"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Yönetici PIN Kodu</label>
            <div className="relative flex items-center">
              <input
                type={showPin ? 'text' : 'password'}
                value={settings.adminPin}
                onChange={(e) => setSettings((p) => ({ ...p, adminPin: e.target.value }))}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 pl-3 pr-11 text-sm font-bold text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                className="absolute right-1 min-w-[38px] min-h-[38px] rounded-lg text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center"
                aria-label={showPin ? 'PIN gizle' : 'PIN göster'}
              >
                {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Hakkımda Metni</label>
            <textarea
              rows={3}
              value={settings.aboutText}
              onChange={(e) => setSettings((p) => ({ ...p, aboutText: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="button"
              onClick={() => onPersistSettings(settings)}
              className="min-h-[48px] px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-extrabold"
            >
              Ayarları Kaydet
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

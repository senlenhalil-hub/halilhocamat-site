import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Bell,
  BellOff,
  BookOpen,
  Calendar,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MailOpen,
  RefreshCw,
  Smartphone,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  checkCurrentPushSubscriptionStatus,
  disablePushNotificationsForUser,
  enablePushNotificationsForUser,
  fetchUserNotifications,
  formatTrDateTime,
  setUserNotificationRead,
} from '../../lib/pwaClient';

const TYPE_META = {
  general_announcement: {
    label: 'Genel Duyuru',
    badgeClass: 'bg-blue-100 text-blue-800',
    icon: Sparkles,
  },
  new_homework: {
    label: 'Yeni Ödev',
    badgeClass: 'bg-emerald-100 text-emerald-800',
    icon: CheckCircle2,
  },
  lesson_reminder: {
    label: 'Ders Hatırlatması',
    badgeClass: 'bg-amber-100 text-amber-800',
    icon: Clock,
  },
  new_topic: {
    label: 'Yeni Konu',
    badgeClass: 'bg-indigo-100 text-indigo-800',
    icon: BookOpen,
  },
  exam_result: {
    label: 'Deneme Sınavı',
    badgeClass: 'bg-purple-100 text-purple-800',
    icon: TrendingUp,
  },
  private_lesson_info: {
    label: 'Ders Programı',
    badgeClass: 'bg-cyan-100 text-cyan-800',
    icon: Calendar,
  },
  other: {
    label: 'Bilgilendirme',
    badgeClass: 'bg-slate-100 text-slate-700',
    icon: Bell,
  },
};

export default function NotificationSettingsAndInbox({
  portalSession,
  onOpenInstallGuide,
  onNavigateActionUrl,
  refreshSignal = 0,
  onUnreadCountChange,
}) {
  const token = portalSession?.token || null;
  const userRole = portalSession?.user?.role || 'parent';
  const isPreview = Boolean(portalSession?.preview || portalSession?.user?.preview);

  const [pushState, setPushState] = useState(null);
  const [pushBusy, setPushBusy] = useState(false);
  const [pushMessage, setPushMessage] = useState(null);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [inboxLoading, setInboxLoading] = useState(false);
  const [inboxError, setInboxError] = useState('');
  const [inboxFilter, setInboxFilter] = useState('all');

  useEffect(() => {
    if (typeof onUnreadCountChange === 'function') {
      onUnreadCountChange(unreadCount);
    }
  }, [unreadCount, onUnreadCountChange]);

  const refreshAll = useCallback(async () => {
    if (!token) {
      setInboxLoading(false);
      setNotifications([]);
      return;
    }
    setInboxLoading(true);
    setInboxError('');
    checkCurrentPushSubscriptionStatus(token, { autoResync: !isPreview })
      .then((statusRes) => {
        if (statusRes) setPushState(statusRes);
      })
      .catch(() => {});

    try {
      const inboxRes = await Promise.race([
        fetchUserNotifications(token),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Bildirimler zaman aşımına uğradı.')), 8000)
        ),
      ]);
      setNotifications(inboxRes?.items || []);
      setUnreadCount(inboxRes?.unreadCount || 0);
    } catch (err) {
      setInboxError(err?.message || 'Bildirimler şu an alınamadı.');
      setNotifications([]);
    } finally {
      setInboxLoading(false);
    }
  }, [token, isPreview]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll, refreshSignal]);

  if (!portalSession) return null;

  const handleEnablePush = async () => {
    if (isPreview) {
      setPushMessage({
        tone: 'info',
        text: 'Öğretmen önizleme modundasınız: Bu cihaz veli/öğrenci hesabı için onaylı cihaz olarak kaydedilmez.',
      });
      return;
    }
    setPushBusy(true);
    setPushMessage(null);
    try {
      const res = await enablePushNotificationsForUser(token);
      setPushMessage({
        tone: 'success',
        text:
          res.message ||
          'Bildirimler başarıyla açıldı! Artık uygulama kapalıyken de telefonunuza anlık bildirim gelecek.',
      });
      await refreshAll();
    } catch (err) {
      if (err?.code === 'IOS_REQUIRES_STANDALONE' && typeof onOpenInstallGuide === 'function') {
        onOpenInstallGuide();
      }
      setPushMessage({
        tone: 'error',
        text: err?.message || 'Bildirimler etkinleştirilirken bir sorun oluştu.',
      });
      const updated = await checkCurrentPushSubscriptionStatus(token);
      setPushState(updated);
    } finally {
      setPushBusy(false);
    }
  };

  const handleDisablePush = async () => {
    if (isPreview) {
      setPushMessage({
        tone: 'info',
        text: 'Önizleme modunda cihaz bildirim ayarları değiştirilmez.',
      });
      return;
    }
    setPushBusy(true);
    setPushMessage(null);
    try {
      await disablePushNotificationsForUser(token);
      setPushMessage({
        tone: 'info',
        text: 'Bu cihaz için bildirim aboneliği güvenli şekilde kapatıldı.',
      });
      await refreshAll();
    } catch (err) {
      setPushMessage({
        tone: 'error',
        text: err?.message || 'Bildirim kapatılırken bir sorun oluştu.',
      });
    } finally {
      setPushBusy(false);
    }
  };

  const handleToggleRead = async (item, nextRead) => {
    if (isPreview) return;
    try {
      await setUserNotificationRead(token, {
        action: nextRead ? 'mark_read' : 'mark_unread',
        recipientId: item.recipientId,
        notificationId: item.notificationId,
      });
      setNotifications((prev) => {
        const updated = prev.map((n) =>
          n.recipientId === item.recipientId ? { ...n, isRead: nextRead } : n
        );
        setUnreadCount(updated.filter((n) => !n.isRead).length);
        return updated;
      });
    } catch {
      // ignore transient error
    }
  };

  const handleMarkAllRead = async () => {
    if (isPreview) return;
    try {
      await setUserNotificationRead(token, { action: 'mark_all_read' });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  const handleNotificationClick = async (item) => {
    if (!item.isRead && !isPreview) {
      await handleToggleRead(item, true);
    }
    if (item.actionUrl && typeof onNavigateActionUrl === 'function') {
      onNavigateActionUrl(item.actionUrl);
    }
  };

  const isSubscribed = !isPreview && Boolean(pushState?.isSubscribedOnServer || pushState?.hasBrowserSubscription);
  const isIOSNonStandalone = Boolean(pushState?.device?.isIOS && !pushState?.device?.isStandalone);
  const isPermissionDenied = pushState?.device?.permission === 'denied';

  const visibleNotifications =
    inboxFilter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;

  return (
    <div className="space-y-6">
      {isPreview && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs font-bold text-indigo-800">
          Öğretmen Önizleme Modu aktif: Bu cihaz bu hesaba onaylı cihaz olarak kaydedilmez ve okunmamış bildirimler değiştirilmez.
          {typeof pushState?.subscriptionsCount === 'number' && (
            <span className="block mt-1 text-[11px] font-semibold text-indigo-700">
              Gerçek veli/öğrenci onaylı cihaz sayısı: <strong>{pushState.subscriptionsCount}</strong>
            </span>
          )}
        </div>
      )}
      {/* =====================================================================
          BÖLÜM 1: BİLDİRİM AYARLARI VE CİHAZ ABONELİĞİ
      ===================================================================== */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                isSubscribed
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {isSubscribed ? <Bell className="w-6 h-6" /> : <BellOff className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900">
                  {isSubscribed ? 'Bildirim Ayarları' : 'Bildirimleri Etkinleştir'}
                </h3>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                    isSubscribed
                      ? 'bg-emerald-100 text-emerald-800'
                      : isPermissionDenied
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {isSubscribed
                    ? 'Aktif • Bu Cihaz Bildirim Alıyor'
                    : isPermissionDenied
                      ? 'İzin Kapalı'
                      : 'Henüz Etkinleştirilmedi'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Yeni ödevlerden, ders hatırlatmalarından ve duyurulardan haberdar ol.
              </p>
            </div>
          </div>

          {/* Ana Aksiyon Butonları (Dokunmaya Uygun Büyük Butonlar) */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!isSubscribed ? (
              <button
                type="button"
                disabled={pushBusy}
                onClick={handleEnablePush}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-extrabold px-5 py-3.5 text-sm shadow-md transition"
              >
                <Bell className="w-4 h-4" />
                <span>{pushBusy ? 'Etkinleştiriliyor...' : 'Bildirimleri Aç'}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={pushBusy}
                onClick={handleDisablePush}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 border border-slate-200 text-slate-700 font-bold px-5 py-3 text-xs sm:text-sm transition"
              >
                <BellOff className="w-4 h-4" />
                <span>{pushBusy ? 'İşleniyor...' : 'Bildirimleri Kapat'}</span>
              </button>
            )}
          </div>
        </div>

        {/* iPhone Safari (Henüz Ana Ekrana Eklenmemiş) Bilgilendirme Kartı */}
        {isIOSNonStandalone && (
          <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Smartphone className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div className="text-xs text-blue-950 leading-relaxed">
                <strong>iPhone Bildirim Kurulumu:</strong> Apple kuralları gereği iPhone kilit ekranı bildirimlerini açmak için önce uygulamayı Safari’den <strong>“Ana Ekrana Ekle”</strong> ile telefonunuza eklemeli ve ana ekrandaki <strong>Halil Hoca Matematik</strong> simgesinden açmalısınız.
              </div>
            </div>
            {typeof onOpenInstallGuide === 'function' && (
              <button
                type="button"
                onClick={onOpenInstallGuide}
                className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 text-xs shrink-0 transition"
              >
                Kurulum Adımlarını Gör
              </button>
            )}
          </div>
        )}

        {/* Tarayıcı İzni Reddedilmişse Nazik Yönlendirme (Tekrar İzin Penceresi Zorlamaz) */}
        {isPermissionDenied && !isIOSNonStandalone && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-xs text-rose-900 leading-relaxed">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <strong>Bildirim İzni Kapalı:</strong> Bu cihazda bildirim izni engellenmiş. Tekrar açmak için telefonunuzun <strong>Ayarlar → Bildirimler → Halilhocamat</strong> (veya tarayıcı adres çubuğu site izinleri) ekranından bildirimlere izin verip sayfayı yenileyin.
            </div>
          </div>
        )}

        {/* Kullanıcı İşlem Geri Bildirimi */}
        {pushMessage && (
          <div
            className={`rounded-2xl p-3.5 text-xs font-semibold border ${
              pushMessage.tone === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : pushMessage.tone === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : 'bg-slate-100 border-slate-200 text-slate-800'
            }`}
          >
            {pushMessage.text}
          </div>
        )}

        {/* Çoklu Cihaz Bilgisi */}
        {pushState?.subscriptionsCount > 0 && (
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
              <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
              Bu hesaba bağlı aktif cihaz sayısı: <strong>{pushState.subscriptionsCount}</strong>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(pushState.devices || []).map((d) => (
                <span
                  key={d.id}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                    d.isCurrent
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {d.deviceLabel} {d.isCurrent ? '(Bu Cihaz)' : ''}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* =====================================================================
          BÖLÜM 2: UYGULAMA İÇİ BİLDİRİM GEÇMİŞİ
      ===================================================================== */}
      <div id="bildirim-gecmisi" className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h3 className="font-extrabold text-base sm:text-lg text-slate-900 flex items-center gap-2">
              <Bell className="w-5 h-5 text-blue-600" />
              Bildirim Geçmişim
            </h3>
            {unreadCount > 0 && (
              <span className="rounded-full bg-blue-600 text-white text-xs font-extrabold px-2.5 py-0.5">
                {unreadCount} Yeni
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setInboxFilter('all')}
                className={`rounded-lg px-3 py-1.5 transition ${
                  inboxFilter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Tümü ({notifications.length})
              </button>
              <button
                type="button"
                onClick={() => setInboxFilter('unread')}
                className={`rounded-lg px-3 py-1.5 transition ${
                  inboxFilter === 'unread' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Okunmamış ({unreadCount})
              </button>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold px-3 py-2 text-xs transition"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Tümünü Okundu Yap
              </button>
            )}

            <button
              type="button"
              onClick={refreshAll}
              title="Yenile"
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
            >
              <RefreshCw className={`w-4 h-4 ${inboxLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {inboxLoading && notifications.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">Bildirimler yükleniyor...</div>
        ) : inboxError && notifications.length === 0 ? (
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-6 text-center space-y-2">
            <div className="font-bold text-xs text-amber-800 dark:text-amber-200">{inboxError}</div>
            <button
              type="button"
              onClick={refreshAll}
              className="rounded-xl bg-indigo-600 text-white px-3.5 py-2 text-xs font-bold"
            >
              Tekrar Dene
            </button>
          </div>
        ) : visibleNotifications.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 p-8 text-center space-y-2">
            <Bell className="w-7 h-7 text-slate-400 mx-auto" />
            <div className="font-bold text-sm text-slate-700 dark:text-slate-200">
              {inboxFilter === 'unread'
                ? 'Okunmamış bildiriminiz bulunmuyor.'
                : 'Henüz gelen bir bildirim yok.'}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Öğretmeniniz yeni ödev eklediğinde, ders planladığında veya duyuru paylaştığında burada listelenecektir.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleNotifications.map((item) => {
              const meta = TYPE_META[item.type] || TYPE_META.other;
              const Icon = meta.icon;
              return (
                <div
                  key={item.recipientId}
                  className={`rounded-2xl border p-4 transition ${
                    item.isRead
                      ? 'bg-slate-50/70 border-slate-200'
                      : 'bg-blue-50/50 border-blue-300 shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleNotificationClick(item)}
                      className="flex items-start gap-3 text-left flex-1 min-w-0"
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${meta.badgeClass}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${meta.badgeClass}`}>
                            {meta.label}
                          </span>
                          <span className="text-[11px] font-medium text-slate-400">
                            {formatTrDateTime(item.createdAt)}
                          </span>
                          {!item.isRead && (
                            <span className="w-2 h-2 rounded-full bg-blue-600 inline-block" />
                          )}
                        </div>
                        <div className="font-extrabold text-sm text-slate-900 mt-1">
                          {item.title}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 mt-0.5 leading-relaxed">
                          {item.body}
                        </p>
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="mt-2.5 rounded-xl max-h-44 object-cover border border-slate-200"
                          />
                        )}
                        {item.actionUrl && item.actionUrl !== '/veli' && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 mt-2">
                            İlgili Sayfayı Aç <ExternalLink className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleRead(item, !item.isRead)}
                      title={item.isRead ? 'Okunmadı olarak işaretle' : 'Okundu olarak işaretle'}
                      className={`shrink-0 inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-[11px] font-bold border transition ${
                        item.isRead
                          ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                          : 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      {item.isRead ? (
                        <>
                          <Mail className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Okunmadı Yap</span>
                        </>
                      ) : (
                        <>
                          <MailOpen className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Okundu</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

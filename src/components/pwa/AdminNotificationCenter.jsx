import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BellRing,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  Eye,
  Image as ImageIcon,
  Lock,
  Pencil,
  RefreshCw,
  Send,
  ShieldAlert,
  Smartphone,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  checkCurrentPushSubscriptionStatus,
  clearAllNotificationsFromAdmin,
  deleteNotificationFromAdmin,
  deleteNotificationsBulkFromAdmin,
  disablePushNotificationsForUser,
  enablePushNotificationsForUser,
  fetchAdminNotificationCenterData,
  fetchBackendDiagnostics,
  formatTrDateTime,
  loginAdminOnServer,
  saveAdminSession,
  sendManualNotificationFromAdmin,
  updateNotificationFromAdmin,
} from '../../lib/pwaClient';
import migrationSqlText from '../../../supabase/migrations/20261217_pwa_push_notifications.sql?raw';

const NOTIFICATION_TYPES = [
  { value: 'general_announcement', label: 'Genel duyuru' },
  { value: 'new_homework', label: 'Yeni ödev' },
  { value: 'lesson_reminder', label: 'Ders hatırlatması' },
  { value: 'new_topic', label: 'Yeni konu' },
  { value: 'exam_result', label: 'Deneme sınavı' },
  { value: 'private_lesson_info', label: 'Özel ders bilgilendirmesi' },
  { value: 'other', label: 'Diğer' },
];

const AUDIENCE_OPTIONS = [
  { value: 'all', label: 'Tüm öğrenciler ve veliler' },
  { value: 'students', label: 'Sadece öğrenciler' },
  { value: 'parents', label: 'Sadece veliler' },
  { value: 'student_and_parent', label: 'Belirli bir öğrenci ve velisi' },
  { value: 'admin', label: 'Sadece benim cihazım (Öğretmen Testi)' },
];

const AUDIENCE_LABELS = {
  all: 'Tüm öğrenciler ve veliler',
  students: 'Sadece öğrenciler',
  parents: 'Sadece veliler',
  student_specific: 'Öğrenciye Özel',
  parent_specific: 'Veliye Özel',
  student_and_parent: 'Öğrenci & Veli Özel',
  admin: 'Yönetici (Öğretmen Testi)',
};

const TYPE_LABELS = Object.fromEntries(NOTIFICATION_TYPES.map((t) => [t.value, t.label]));
TYPE_LABELS.lesson_request = 'Özel Ders Talebi';

export default function AdminNotificationCenter({
  adminSession,
  onAdminSessionEstablished,
  adminServerError = '',
  students = [],
  onNotifyToast,
}) {
  const token = adminSession?.token || null;

  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [subscriberStats, setSubscriberStats] = useState({
    totalActiveDevices: 0,
    studentDevices: 0,
    parentDevices: 0,
    adminDevices: 0,
    subscribedUsersCount: 0,
  });
  const [scheduledReminders, setScheduledReminders] = useState([]);
  const [backendStatus, setBackendStatus] = useState(adminSession?.backendStatus || null);

  // Canlı sunucu tanılama ve satır içi PIN ile oturum kurtarma
  const [diagLoading, setDiagLoading] = useState(false);
  const [diagnostic, setDiagnostic] = useState(null);
  const [inlinePin, setInlinePin] = useState('');
  const [inlineAuthBusy, setInlineAuthBusy] = useState(false);
  const [inlineAuthError, setInlineAuthError] = useState(adminServerError || '');
  const [sqlCopied, setSqlCopied] = useState(false);
  const [showSqlPreview, setShowSqlPreview] = useState(false);

  // Yönetici kendi cihazı için bildirim durumu (Yeni ders taleplerini telefona almak için)
  const [adminDeviceSub, setAdminDeviceSub] = useState(null);
  const [adminDeviceBusy, setAdminDeviceBusy] = useState(false);
  const [selfTestBusy, setSelfTestBusy] = useState(false);

  // Bildirim gönderme formu
  const [form, setForm] = useState({
    title: '',
    body: '',
    imageUrl: '',
    type: 'general_announcement',
    targetAudience: 'all',
    targetStudentCode: students[0]?.code || '',
    actionUrl: '/veli',
  });

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [sending, setSending] = useState(false);
  const [lastSendReport, setLastSendReport] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Gönderilen bildirimleri düzenleme & silme durumları
  const [editingModal, setEditingModal] = useState(null);
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [confirmBulkMode, setConfirmBulkMode] = useState(null); // 'selected' | 'all' | null
  const [deleteBusyId, setDeleteBusyId] = useState(null);

  const runDiagnostics = useCallback(async () => {
    setDiagLoading(true);
    try {
      const res = await fetchBackendDiagnostics();
      setBackendStatus(res.backendStatus || null);
      setDiagnostic(res.diagnostic || null);
      if (res.diagnostic && !res.diagnostic.ready && res.diagnostic.messageTr) {
        setInlineAuthError(res.diagnostic.messageTr);
      } else if (res.diagnostic?.ready) {
        setInlineAuthError('');
      }
    } catch (err) {
      setInlineAuthError(err?.message || 'Sunucu durumu kontrol edilemedi.');
    } finally {
      setDiagLoading(false);
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const [centerData, myPush] = await Promise.all([
        fetchAdminNotificationCenterData(token),
        checkCurrentPushSubscriptionStatus(token, { autoResync: true, isAdmin: true }),
      ]);
      setHistory(centerData.history || []);
      setSubscriberStats(centerData.subscriberStats || {});
      setScheduledReminders(centerData.scheduledReminders || []);
      setBackendStatus(centerData.backendStatus || null);
      setAdminDeviceSub(myPush);
    } catch (err) {
      if (err?.status === 401) {
        saveAdminSession(null);
        onAdminSessionEstablished?.(null);
        setInlineAuthError('Yönetici oturum süreniz dolmuş veya güvenlik anahtarı yenilenmiş. Lütfen aşağıdan PIN kodunuzu girin.');
        return;
      }
      setErrorMsg(err?.message || 'Bildirim Merkezi verileri yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, [token, onAdminSessionEstablished]);

  useEffect(() => {
    if (token) {
      loadDashboard();
    } else {
      runDiagnostics();
    }
  }, [token, loadDashboard, runDiagnostics]);

  useEffect(() => {
    if (students.length > 0 && !form.targetStudentCode) {
      setForm((p) => ({ ...p, targetStudentCode: students[0].code }));
    }
  }, [students, form.targetStudentCode]);

  const handleCopySqlMigration = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(migrationSqlText);
      } else {
        const ta = document.createElement('textarea');
        ta.value = migrationSqlText;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setSqlCopied(true);
      onNotifyToast?.('SQL kurulum kodu kopyalandı! Supabase SQL Editor ekranına yapıştırıp RUN tuşuna basın.');
      setTimeout(() => setSqlCopied(false), 4000);
    } catch {
      setShowSqlPreview(true);
    }
  };

  const handleInlineAdminLogin = async (e) => {
    e.preventDefault();
    const cleanPin = inlinePin.trim();
    if (!cleanPin) {
      setInlineAuthError('Lütfen yönetici PIN kodunuzu girin.');
      return;
    }
    setInlineAuthBusy(true);
    setInlineAuthError('');
    try {
      const sess = await loginAdminOnServer({
        pin: cleanPin,
        studentsHint: students,
      });
      setInlinePin('');
      onAdminSessionEstablished?.(sess);
      onNotifyToast?.('Bildirim Merkezi sunucu oturumu aktif edildi!');
    } catch (err) {
      if (err?.diagnostic) {
        setDiagnostic(err.diagnostic);
      }
      setInlineAuthError(err?.message || 'Sunucu oturumu açılamadı.');
    } finally {
      setInlineAuthBusy(false);
    }
  };

  const handleToggleAdminOwnPush = async () => {
    if (!token) return;
    setAdminDeviceBusy(true);
    try {
      const isSub = Boolean(
        adminDeviceSub?.isSubscribedOnServer ||
          adminDeviceSub?.hasBrowserSubscription ||
          (adminDeviceSub?.subscriptionsCount > 0 && adminDeviceSub?.device?.permission === 'granted')
      );
      if (isSub) {
        await disablePushNotificationsForUser(token, { isAdmin: true });
        onNotifyToast?.('Yönetici cihaz bildirimi kapatıldı.');
      } else {
        await enablePushNotificationsForUser(token, { isAdmin: true });
        onNotifyToast?.('Harika! Bildirim onayınız kalıcı olarak kaydedildi; tüm bildirimler bu cihaza düşecek.');
      }
      await loadDashboard();
    } catch (err) {
      onNotifyToast?.(err?.message || 'Yönetici cihaz bildirimi ayarlanamadı.', 'error');
    } finally {
      setAdminDeviceBusy(false);
    }
  };

  const handleSendAdminSelfTest = async () => {
    if (!token) return;
    setSelfTestBusy(true);
    setErrorMsg('');
    try {
      const isSub = Boolean(
        adminDeviceSub?.isSubscribedOnServer && adminDeviceSub?.hasBrowserSubscription
      );
      if (!isSub) {
        await enablePushNotificationsForUser(token, { isAdmin: true });
      }

      onNotifyToast?.(
        'Şimdi iPhone ekranınızı kilitleyin! 5 saniye içinde kilit ekranınıza gerçek bildirim düşecek...'
      );

      const res = await sendManualNotificationFromAdmin(token, {
        title: 'Halilhocamat Kilit Ekranı Testi',
        body: 'Tebrikler Hocam! Gerçek iPhone Web Push bildirim sisteminiz kusursuz çalışıyor.',
        type: 'general_announcement',
        targetAudience: 'admin',
        actionUrl: '/yonetim',
        delaySeconds: 5,
        clientHints: { students },
      });

      setLastSendReport({
        title: 'Halilhocamat Kilit Ekranı Testi',
        targetAudience: 'admin',
        stats: res.stats,
        sentAt: new Date().toISOString(),
      });
      await loadDashboard();
    } catch (err) {
      setErrorMsg(err?.message || 'Test bildirimi gönderilemedi.');
      onNotifyToast?.(err?.message || 'Test bildirimi gönderilemedi.', 'error');
    } finally {
      setSelfTestBusy(false);
    }
  };

  const handlePrepareSend = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) {
      setErrorMsg('Lütfen bildirim başlığı ve mesajını doldurun.');
      return;
    }
    if (form.targetAudience === 'student_and_parent' && !form.targetStudentCode) {
      setErrorMsg('Lütfen bildirim gönderilecek öğrenciyi seçin.');
      return;
    }
    setErrorMsg('');
    setShowConfirmModal(true);
  };

  const handleConfirmedSend = async () => {
    setShowConfirmModal(false);
    setSending(true);
    setErrorMsg('');
    try {
      const res = await sendManualNotificationFromAdmin(token, {
        title: form.title.trim(),
        body: form.body.trim(),
        imageUrl: form.imageUrl.trim() || null,
        type: form.type,
        targetAudience: form.targetAudience,
        targetStudentCode:
          form.targetAudience === 'student_and_parent' ? form.targetStudentCode : null,
        actionUrl: form.actionUrl || '/veli',
        clientHints: { students },
      });

      setLastSendReport({
        title: form.title.trim(),
        targetAudience: form.targetAudience,
        stats: res.stats,
        sentAt: new Date().toISOString(),
      });

      setForm((p) => ({
        ...p,
        title: '',
        body: '',
        imageUrl: '',
      }));

      onNotifyToast?.('Bildirim gönderimi tamamlandı!');
      await loadDashboard();
    } catch (err) {
      setErrorMsg(err?.message || 'Bildirim gönderilirken bir sorun oluştu.');
    } finally {
      setSending(false);
    }
  };

  const handleOpenEditModal = (item) => {
    setEditError('');
    setConfirmDeleteId(null);
    setEditingModal({
      id: item.id,
      title: item.title || '',
      body: item.body || '',
      type: item.type || 'general_announcement',
      imageUrl: item.image_url || '',
      actionUrl: item.action_url || '/veli',
      resendPush: false,
    });
  };

  const handleSaveEditedNotification = async (e) => {
    e.preventDefault();
    if (!editingModal || !token) return;
    if (!editingModal.title.trim() || !editingModal.body.trim()) {
      setEditError('Lütfen bildirim başlığı ve mesajını boş bırakmayın.');
      return;
    }

    setEditBusy(true);
    setEditError('');
    try {
      const res = await updateNotificationFromAdmin(token, {
        notificationId: editingModal.id,
        title: editingModal.title.trim(),
        body: editingModal.body.trim(),
        type: editingModal.type,
        imageUrl: editingModal.imageUrl.trim() || null,
        actionUrl: editingModal.actionUrl || '/veli',
        resendPush: Boolean(editingModal.resendPush),
        clientHints: { students },
      });

      if (res.resentPush && res.stats) {
        setLastSendReport({
          title: `${editingModal.title.trim()} (Güncellendi)`,
          targetAudience: res.notification?.target_audience || 'all',
          stats: res.stats,
          sentAt: new Date().toISOString(),
        });
        onNotifyToast?.('Bildirim güncellendi ve telefonlara tekrar gönderildi!');
      } else {
        onNotifyToast?.('Bildirim başarıyla güncellendi!');
      }

      setEditingModal(null);
      await loadDashboard();
    } catch (err) {
      setEditError(err?.message || 'Bildirim güncellenemedi.');
    } finally {
      setEditBusy(false);
    }
  };

  const handleDeleteNotification = async (notificationId) => {
    if (!token || !notificationId) return;
    setDeleteBusyId(notificationId);
    try {
      await deleteNotificationFromAdmin(token, notificationId);
      setHistory((prev) => prev.filter((n) => n.id !== notificationId));
      setSelectedIds((prev) => prev.filter((id) => id !== notificationId));
      setConfirmDeleteId(null);
      onNotifyToast?.('Bildirim geçmişten ve öğrenci/veli ekranlarından silindi.');
    } catch (err) {
      onNotifyToast?.(err?.message || 'Bildirim silinemedi.', 'error');
    } finally {
      setDeleteBusyId(null);
    }
  };

  const toggleSelectNotification = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllNotifications = () => {
    if (selectedIds.length === history.length && history.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(history.map((n) => n.id));
    }
  };

  const handleBulkDeleteSelected = async () => {
    if (!token || selectedIds.length === 0) return;
    setBulkBusy(true);
    try {
      const res = await deleteNotificationsBulkFromAdmin(token, selectedIds);
      const removedSet = new Set(selectedIds);
      setHistory((prev) => prev.filter((n) => !removedSet.has(n.id)));
      setSelectedIds([]);
      setConfirmBulkMode(null);
      onNotifyToast?.(`${res?.deletedCount ?? removedSet.size} bildirim kalıcı olarak silindi.`);
    } catch (err) {
      onNotifyToast?.(err?.message || 'Seçili bildirimler silinemedi.', 'error');
    } finally {
      setBulkBusy(false);
    }
  };

  const handleClearAllNotifications = async () => {
    if (!token) return;
    setBulkBusy(true);
    try {
      const res = await clearAllNotificationsFromAdmin(token);
      setHistory([]);
      setSelectedIds([]);
      setConfirmBulkMode(null);
      onNotifyToast?.(`Tüm bildirim geçmişi temizlendi (${res?.deletedCount ?? 0} kayıt).`);
    } catch (err) {
      onNotifyToast?.(err?.message || 'Bildirimler temizlenemedi.', 'error');
    } finally {
      setBulkBusy(false);
    }
  };

  if (!token) {
    const needsSqlSetup =
      diagnostic?.issueCode === 'MIGRATION_MISSING' ||
      diagnostic?.issueCode === 'SUPABASE_PERMISSION_DENIED';
    const isServerReady = diagnostic?.ready === true;

    return (
      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              {isServerReady ? (
                <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : needsSqlSetup ? (
                <Database className="w-4 h-4 text-blue-600 shrink-0" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
              )}
              {isServerReady
                ? 'Bildirim Merkezi Sunucu Doğrulaması'
                : needsSqlSetup
                  ? 'Son Adım: Supabase Tablo Erişim İzni (GRANT)'
                  : 'Bildirim Merkezi Sunucu Bağlantı Kontrolü'}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {diagLoading
                ? 'Sunucu ve Supabase veritabanı bağlantısı kontrol ediliyor...'
                : isServerReady
                  ? 'Sunucu ve veritabanı tamamen hazır! Kilitle butonuna basmanıza gerek kalmadan aşağıdan yönetici PIN kodunuzu girerek Bildirim Merkezini hemen açabilirsiniz.'
                  : inlineAuthError ||
                    diagnostic?.messageTr ||
                    'Bildirim Merkezi güvenlik gereği sunucu doğrulamalı oturumla çalışır.'}
            </p>
          </div>

          <button
            type="button"
            onClick={runDiagnostics}
            disabled={diagLoading}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 px-3 py-2 text-[11px] font-bold text-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${diagLoading ? 'animate-spin' : ''}`} />
            Kontrol Et
          </button>
        </div>

        {/* Supabase Tabloları veya 42501 GRANT İzni Eksikse iPhone İçin Tek Dokunuşla SQL Kopyalama */}
        {needsSqlSetup && (
          <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4 space-y-3">
            <div className="text-xs text-blue-950 leading-relaxed space-y-1">
              <div className="font-extrabold text-blue-900">
                iPhone’dan 30 Saniyede Tablo Kurulumu:
              </div>
              <ol className="list-decimal list-inside space-y-1 text-[11px]">
                <li>Aşağıdaki <strong>SQL Kurulum Kodunu Kopyala</strong> butonuna dokunun.</li>
                <li>Supabase panelinizde <strong>SQL Editor → New Query</strong> ekranını açıp yapıştırın ve <strong>RUN</strong> tuşuna basın.</li>
                <li>Buraya dönüp PIN kodunuzla giriş yapın (mevcut öğrenci ve site verilerinize hiçbir zarar vermez).</li>
              </ol>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopySqlMigration}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-xs font-extrabold shadow-sm"
              >
                {sqlCopied ? (
                  <>
                    <Check className="w-4 h-4" />
                    SQL Kodu Kopyalandı!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    SQL Kurulum Kodunu Kopyala
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowSqlPreview((v) => !v)}
                className="inline-flex items-center justify-center rounded-xl bg-white border border-blue-200 px-3 py-2.5 text-xs font-bold text-blue-800"
              >
                {showSqlPreview ? 'SQL Kodunu Gizle' : 'SQL Kodunu Göster'}
              </button>
            </div>

            {showSqlPreview && (
              <textarea
                readOnly
                value={migrationSqlText}
                rows={8}
                onFocus={(e) => e.target.select()}
                className="w-full rounded-xl border border-blue-200 bg-white p-2.5 font-mono text-[10px] text-slate-800"
              />
            )}
          </div>
        )}

        {/* Satır İçi Yönetici PIN Doğrulama Formu (Kilitle Döngüsünü Ortadan Kaldırır) */}
        <form onSubmit={handleInlineAdminLogin} className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <input
            type="password"
            inputMode="numeric"
            value={inlinePin}
            onChange={(e) => setInlinePin(e.target.value)}
            placeholder="Yönetici PIN kodunuz"
            className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          <button
            type="submit"
            disabled={inlineAuthBusy}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white px-5 py-2.5 text-xs font-extrabold"
          >
            {inlineAuthBusy ? 'Doğrulanıyor...' : 'Bildirim Merkezini Aç'}
          </button>
        </form>

        {inlineAuthError && isServerReady && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {inlineAuthError}
          </div>
        )}
      </div>
    );
  }

  const adminIsSubscribed = Boolean(
    adminDeviceSub?.isSubscribedOnServer ||
      adminDeviceSub?.hasBrowserSubscription ||
      (adminDeviceSub?.subscriptionsCount > 0 && adminDeviceSub?.device?.permission === 'granted')
  );

  const selectedAudienceLabel =
    form.targetAudience === 'student_and_parent'
      ? `Seçili Öğrenci & Velisi (${form.targetStudentCode})`
      : AUDIENCE_LABELS[form.targetAudience] || 'Tüm öğrenciler ve veliler';

  return (
    <div className="space-y-6">
      {/* Sunucu Ortam Değişkeni Durum Uyarısı (Eksik varsa gizlemez, net gösterir) */}
      {backendStatus && (!backendStatus.hasVapid || backendStatus.mode === 'unconfigured') && (
        <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 text-xs text-amber-950 space-y-1.5">
          <div className="font-extrabold flex items-center gap-2 text-amber-900">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Canlı Push Sunucu Yapılandırma Bilgilendirmesi
          </div>
          <p className="leading-relaxed">
            Gerçek iPhone bildirimlerinin canlı Vercel ortamında çalışması için şu ortam değişkenlerinin Vercel paneline eklenmiş olması gerekir:{' '}
            <strong>{(backendStatus.missingEnvVars || []).join(', ') || 'VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, SUPABASE_SERVICE_ROLE_KEY'}</strong>.
          </p>
        </div>
      )}

      {/* Abone Özeti & Öğretmen Cihaz Bildirimi */}
      <div className="grid sm:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-slate-900 text-white p-4">
          <div className="text-[11px] text-slate-300 font-semibold">Toplam Aktif Cihaz</div>
          <div className="text-2xl font-extrabold mt-1 flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-emerald-400" />
            {subscriberStats.totalActiveDevices || 0}
          </div>
        </div>
        <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4">
          <div className="text-[11px] text-blue-700 font-bold">Öğrenci Cihazları</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {subscriberStats.studentDevices || 0}
          </div>
        </div>
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
          <div className="text-[11px] text-emerald-700 font-bold">Veli Cihazları</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {subscriberStats.parentDevices || 0}
          </div>
        </div>
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-col justify-between gap-2">
          <div className="text-[11px] text-slate-600 font-bold">
            Öğretmen Bildirimi (
            {loading && !adminDeviceSub
              ? 'Kontrol ediliyor...'
              : adminIsSubscribed
                ? 'Açık ✓'
                : 'Kapalı'}
            )
          </div>
          <div className="space-y-1.5">
            <button
              type="button"
              disabled={selfTestBusy || adminDeviceBusy || (loading && !adminDeviceSub)}
              onClick={handleSendAdminSelfTest}
              className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-3 py-2 text-xs font-extrabold transition shadow-sm"
            >
              {selfTestBusy
                ? '5 sn içinde geliyor (Ekranı Kilitleyin!)'
                : '📲 Kilit Ekranı Testi (5 sn)'}
            </button>
            <button
              type="button"
              disabled={adminDeviceBusy || selfTestBusy || (loading && !adminDeviceSub)}
              onClick={handleToggleAdminOwnPush}
              className={`w-full rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
                adminIsSubscribed
                  ? 'bg-slate-200 text-slate-700 hover:bg-rose-100 hover:text-rose-700'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {adminDeviceBusy || (loading && !adminDeviceSub)
                ? 'Kontrol ediliyor...'
                : adminIsSubscribed
                  ? 'Bu Cihazda Kapat'
                  : 'Talepleri Cihazıma Gönder'}
            </button>
          </div>
        </div>
      </div>

      {/* Son Gönderim Sonuç Raporu */}
      {lastSendReport && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="font-extrabold text-sm text-emerald-950 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              Gönderim Raporu: “{lastSendReport.title}”
            </div>
            <button
              type="button"
              onClick={() => setLastSendReport(null)}
              className="text-emerald-700 hover:text-emerald-950"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            <div className="rounded-xl bg-white p-3 border border-emerald-200">
              <div className="text-[11px] font-bold text-slate-500">Başarılı Gönderim</div>
              <div className="text-xl font-extrabold text-emerald-600">
                {lastSendReport.stats?.sentCount ?? 0}
              </div>
            </div>
            <div className="rounded-xl bg-white p-3 border border-emerald-200">
              <div className="text-[11px] font-bold text-slate-500">Başarısız Gönderim</div>
              <div className="text-xl font-extrabold text-rose-600">
                {lastSendReport.stats?.failedCount ?? 0}
              </div>
            </div>
            <div className="rounded-xl bg-white p-3 border border-emerald-200">
              <div className="text-[11px] font-bold text-slate-500">Aboneliği Olmayan</div>
              <div className="text-xl font-extrabold text-amber-600">
                {lastSendReport.stats?.unsubscribedUsersCount ?? 0}
              </div>
            </div>
            <div className="rounded-xl bg-white p-3 border border-emerald-200">
              <div className="text-[11px] font-bold text-slate-500">Temizlenen Geçersiz</div>
              <div className="text-xl font-extrabold text-slate-700">
                {lastSendReport.stats?.invalidCleanedCount ?? 0}
              </div>
            </div>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs font-bold text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* =====================================================================
          BİLDİRİM MERKEZİ GÖNDERİM FORMU + CANLI iPHONE ÖNİZLEMESİ
      ===================================================================== */}
      <div className="grid lg:grid-cols-12 gap-5">
        <form
          onSubmit={handlePrepareSend}
          className="lg:col-span-7 bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-2">
              <BellRing className="w-4 h-4 text-blue-600" />
              BİLDİRİM MERKEZİ — Yeni Bildirim Oluştur
            </h4>
          </div>

          {/* A) Bildirim Başlığı */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              A) Bildirim Başlığı *
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Örn: Hafta Sonu LGS Deneme Sınavı Duyurusu!"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* B) Bildirim Mesajı */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              B) Bildirim Mesajı *
            </label>
            <textarea
              required
              rows={3}
              maxLength={600}
              value={form.body}
              onChange={(e) => setForm((p) => ({ ...p, body: e.target.value }))}
              placeholder="Öğrenci ve velilerin telefon kilit ekranında görünecek açıklama..."
              className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {/* C) Bildirim Görseli (İsteğe Bağlı) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <ImageIcon className="w-3.5 h-3.5 text-slate-500" />
                C) Bildirim Görseli (İsteğe Bağlı)
              </label>
              <input
                type="url"
                value={form.imageUrl}
                onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                placeholder="https://..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>

            {/* Tıklayınca Açılacak Sayfa */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Bildirime Dokununca Açılacak Sayfa
              </label>
              <select
                value={form.actionUrl}
                onChange={(e) => setForm((p) => ({ ...p, actionUrl: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
              >
                <option value="/veli">Veli & Öğrenci Paneli (/veli)</option>
                <option value="/">Ana Sayfa (/)</option>
                <option value="/link">Instagram Bio (/link)</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {/* D) Bildirim Türü */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                D) Bildirim Türü
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {NOTIFICATION_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {/* E) Gönderim Hedefi */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                E) Gönderim Hedefi
              </label>
              <select
                value={form.targetAudience}
                onChange={(e) => setForm((p) => ({ ...p, targetAudience: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {AUDIENCE_OPTIONS.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {form.targetAudience === 'student_and_parent' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Hedef Öğrenci Seçin
              </label>
              <select
                value={form.targetStudentCode}
                onChange={(e) => setForm((p) => ({ ...p, targetStudentCode: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs sm:text-sm font-bold"
              >
                {students.length === 0 ? (
                  <option value="">Kayıtlı öğrenci bulunmuyor</option>
                ) : (
                  students.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.name} ({s.code})
                    </option>
                  ))
                )}
              </select>
            </div>
          )}

          {/* F) GÖNDER Butonu */}
          <button
            type="submit"
            disabled={sending}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-extrabold py-3.5 text-sm shadow-lg transition"
          >
            <Send className="w-4 h-4" />
            <span>{sending ? 'GÖNDERİLİYOR...' : 'GÖNDER'}</span>
          </button>
        </form>

        {/* Canlı iPhone Kilit Ekranı Önizlemesi */}
        <div className="lg:col-span-5 rounded-2xl bg-gradient-to-b from-slate-950 via-slate-900 to-blue-950 text-white p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs text-blue-200 font-bold mb-4">
              <span className="inline-flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" />
                Canlı iPhone Kilit Ekranı Önizlemesi
              </span>
              <span className="text-[11px] text-slate-400">iOS 16.4+</span>
            </div>

            <div className="text-center py-2 mb-3">
              <div className="text-3xl font-light tracking-tight text-white/90">
                {new Intl.DateTimeFormat('tr-TR', {
                  timeZone: 'Europe/Istanbul',
                  hour: '2-digit',
                  minute: '2-digit',
                }).format(new Date())}
              </div>
              <div className="text-[11px] text-slate-300">Halilhocamat Bildirim Önizlemesi</div>
            </div>

            {/* iOS Notification Card */}
            <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 p-3.5 shadow-xl space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <img
                    src="/apple-touch-icon.png"
                    alt="Halilhocamat"
                    className="w-6 h-6 rounded-md"
                  />
                  <span className="text-[11px] font-bold uppercase tracking-wide text-white/90">
                    HALİLHOCAMAT
                  </span>
                </div>
                <span className="text-[10px] text-slate-300">şimdi</span>
              </div>
              <div>
                <div className="font-extrabold text-sm text-white leading-snug break-words">
                  {form.title.trim() || 'Bildirim başlığı burada görünecek'}
                </div>
                <div className="text-xs text-slate-100/90 mt-0.5 leading-relaxed break-words">
                  {form.body.trim() ||
                    'Öğrenci ve velilerin telefonlarına gidecek bildirim mesajı önizlemesi.'}
                </div>
              </div>
              {form.imageUrl.trim() && (
                <img
                  src={form.imageUrl.trim()}
                  alt="Önizleme"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="rounded-xl w-full max-h-32 object-cover border border-white/15"
                />
              )}
            </div>
          </div>

          <div className="rounded-xl bg-white/10 border border-white/10 p-3 text-[11px] text-slate-200 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Tür:</span>
              <span className="font-bold">{TYPE_LABELS[form.type] || 'Genel duyuru'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Hedef Kitle:</span>
              <span className="font-bold text-emerald-300">{selectedAudienceLabel}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Planlanmış 30 Dk Ders Hatırlatmaları (Varsa) */}
      {scheduledReminders.length > 0 && (
        <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5 bg-amber-50/40">
          <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-600" />
            Zamanlanmış 30 Dk Ders Hatırlatmaları (Türkiye Saati - Europe/Istanbul)
          </h4>
          <div className="space-y-1.5">
            {scheduledReminders.slice(0, 6).map((rem) => (
              <div
                key={rem.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs"
              >
                <div>
                  <span className="font-extrabold text-slate-900">
                    {rem.student_name || rem.student_code}
                  </span>{' '}
                  — <span className="text-slate-700">{rem.lesson_title}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">
                    Ders: <strong>{formatTrDateTime(rem.lesson_start_at)}</strong>
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      rem.status === 'triggered'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {rem.status === 'triggered' ? 'Hatırlatma Gönderildi' : '30 Dk Kala Bekliyor'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          YÖNETİCİ BİLDİRİM GEÇMİŞİ
      ===================================================================== */}
      <div className="space-y-3 pt-2 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <h4 className="font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-2">
            <Bell className="w-4 h-4 text-slate-700" />
            Gönderilen Bildirim Geçmişi ({history.length})
          </h4>
          <div className="flex flex-wrap items-center gap-2">
            {history.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={toggleSelectAllNotifications}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {selectedIds.length === history.length && history.length > 0
                      ? 'Seçimi Kaldır'
                      : 'Tümünü Seç'}
                  </span>
                </button>
                {selectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setConfirmBulkMode('selected')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 text-xs font-extrabold shadow-sm"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Seçilenleri Sil ({selectedIds.length})</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setConfirmBulkMode('all')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 px-3 py-1.5 text-xs font-extrabold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Tümünü Temizle</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={loadDashboard}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Yenile
            </button>
          </div>
        </div>

        {/* TOPLU SİLME / TÜMÜNÜ TEMİZLE ONAY ÇUBUĞU */}
        {confirmBulkMode && (
          <div className="rounded-2xl bg-rose-50 border-2 border-rose-300 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs font-bold text-rose-900">
              {confirmBulkMode === 'all'
                ? `Tüm bildirim geçmişi (${history.length} kayıt) hem yönetici panelinden hem de öğrenci/veli kutularından kalıcı olarak silinsin mi?`
                : `Seçili ${selectedIds.length} bildirim kalıcı olarak silinsin mi?`}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={bulkBusy}
                onClick={
                  confirmBulkMode === 'all'
                    ? handleClearAllNotifications
                    : handleBulkDeleteSelected
                }
                className="rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white px-4 py-2 text-xs font-extrabold"
              >
                {bulkBusy ? 'Siliniyor...' : 'Evet, Kalıcı Olarak Sil'}
              </button>
              <button
                type="button"
                disabled={bulkBusy}
                onClick={() => setConfirmBulkMode(null)}
                className="rounded-xl bg-white border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700"
              >
                Vazgeç
              </button>
            </div>
          </div>
        )}

        {history.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 text-center text-xs text-slate-500">
            Henüz gönderilmiş bir bildirim kaydı bulunmuyor.
          </div>
        ) : (
          <div className="space-y-2.5">
            {history.map((item) => {
              const st = item.stats || {};
              const audienceText = item.target_student_code
                ? `${AUDIENCE_LABELS[item.target_audience] || item.target_audience} (${item.target_student_code})`
                : AUDIENCE_LABELS[item.target_audience] || item.target_audience;
              const isConfirmingDelete = confirmDeleteId === item.id;
              const isDeleting = deleteBusyId === item.id;
              const isSelected = selectedIds.includes(item.id);

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 flex flex-col gap-3 transition ${
                    isSelected
                      ? 'border-indigo-400 bg-indigo-50/40'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectNotification(item.id)}
                        aria-label="Bildirimi seç"
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 cursor-pointer shrink-0"
                      />
                      <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-blue-50 text-blue-700 px-2.5 py-0.5 text-[10px] font-extrabold">
                          {TYPE_LABELS[item.type] || item.type}
                        </span>
                        <span className="rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-[10px] font-bold inline-flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {audienceText}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {formatTrDateTime(item.created_at)}
                        </span>
                        {st.editedAt && (
                          <span className="rounded-full bg-indigo-50 text-indigo-700 px-2 py-0.5 text-[10px] font-extrabold">
                            Düzenlendi
                          </span>
                        )}
                      </div>
                      <div className="font-extrabold text-sm text-slate-900">{item.title}</div>
                      <div className="text-xs text-slate-600 whitespace-pre-line break-words">
                        {item.body}
                      </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-1.5 shrink-0 sm:text-right">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          item.status === 'sent'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.status === 'partial'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {item.status === 'sent'
                          ? 'Tamamlandı'
                          : item.status === 'partial'
                            ? 'Kısmi Gönderim'
                            : 'Hata / İletilemedi'}
                      </span>
                      <div className="text-[11px] font-bold text-slate-600">
                        <span className="text-emerald-700">Başarılı: {st.sentCount ?? 0}</span>
                        {' • '}
                        <span className="text-rose-600">Hatalı: {st.failedCount ?? 0}</span>
                        {' • '}
                        <span className="text-slate-500">
                          Abonesiz: {st.unsubscribedUsersCount ?? 0}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Alt Aksiyon Çubuğu: Düzenle & Sil */}
                  <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2">
                    {isConfirmingDelete ? (
                      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs">
                        <span className="font-bold text-rose-800">
                          Bu bildirim tüm öğrenci/veli kutularından da silinsin mi?
                        </span>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleDeleteNotification(item.id)}
                          className="rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white px-2.5 py-1 text-[11px] font-extrabold transition"
                        >
                          {isDeleting ? 'Siliniyor...' : 'Evet, Sil'}
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 px-2.5 py-1 text-[11px] font-bold transition"
                        >
                          Vazgeç
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(item)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 px-3 py-1.5 text-xs font-extrabold transition"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Düzenle</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 px-3 py-1.5 text-xs font-extrabold transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Sil</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* =====================================================================
          GÖNDERİLEN BİLDİRİMİ DÜZENLEME PENCERESİ (EDIT MODAL)
      ===================================================================== */}
      {editingModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveEditedNotification}
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                  <Pencil className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-extrabold text-base text-slate-900">
                    Gönderilen Bildirimi Düzenle
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Değişiklikler öğrenci ve velilerin uygulama içi bildirim geçmişinde anında güncellenir.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingModal(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Bildirim Başlığı *
                </label>
                <input
                  type="text"
                  maxLength={140}
                  value={editingModal.title}
                  onChange={(e) =>
                    setEditingModal((p) => ({ ...p, title: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Bildirim Mesajı *
                </label>
                <textarea
                  rows={4}
                  maxLength={1000}
                  value={editingModal.body}
                  onChange={(e) =>
                    setEditingModal((p) => ({ ...p, body: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Bildirim Türü
                  </label>
                  <select
                    value={editingModal.type}
                    onChange={(e) =>
                      setEditingModal((p) => ({ ...p, type: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-bold bg-white"
                  >
                    {NOTIFICATION_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tıklanınca Açılacak Sayfa
                  </label>
                  <select
                    value={editingModal.actionUrl}
                    onChange={(e) =>
                      setEditingModal((p) => ({ ...p, actionUrl: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-bold bg-white"
                  >
                    <option value="/veli">Öğrenci & Veli Takip Paneli (/veli)</option>
                    <option value="/">Ana Sayfa (/)</option>
                    <option value="/#kaynaklar">Ücretsiz PDF Kaynaklar (/#kaynaklar)</option>
                    <option value="/#takvim">Müsait Saatler Takvimi (/#takvim)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Görsel Bağlantısı (İsteğe Bağlı, https://)
                </label>
                <input
                  type="url"
                  value={editingModal.imageUrl}
                  onChange={(e) =>
                    setEditingModal((p) => ({ ...p, imageUrl: e.target.value }))
                  }
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              {/* İsteğe Bağlı Cihazlara Tekrar Push Gönderme Seçeneği */}
              <label className="flex items-start gap-2.5 rounded-2xl bg-blue-50/70 border border-blue-200 p-3.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={editingModal.resendPush}
                  onChange={(e) =>
                    setEditingModal((p) => ({ ...p, resendPush: e.target.checked }))
                  }
                  className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <div className="text-xs leading-relaxed">
                  <span className="font-extrabold text-blue-950 block">
                    Düzeltilmiş bildirimi telefonlara tekrar Push olarak ilet
                  </span>
                  <span className="text-blue-800 text-[11px]">
                    İşaretlenirse alıcıların kilit ekranındaki aynı bildirim kartı yeni metinle güncellenir. İşaretlenmezse telefonlar tekrar çalmaz, yalnızca uygulama içi bildirim geçmişi sessizce güncellenir.
                  </span>
                </div>
              </label>
            </div>

            {editError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-bold text-rose-700">
                {editError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                disabled={editBusy}
                onClick={() => setEditingModal(null)}
                className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 text-xs sm:text-sm transition"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={editBusy}
                className="rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-extrabold py-3 text-xs sm:text-sm transition"
              >
                {editBusy
                  ? 'Kaydediliyor...'
                  : editingModal.resendPush
                    ? 'Kaydet ve Tekrar Gönder'
                    : 'Değişiklikleri Kaydet'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* =====================================================================
          TOPLU GÖNDERİM ONAY PENCERESİ (CONFIRMATION MODAL)
      ===================================================================== */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-base text-slate-900">
                  Bildirim Gönderimini Onaylayın
                </h4>
                <p className="text-xs text-slate-500">
                  Bu işlem seçili hedef kitlenin telefonlarına anlık bildirim gönderecektir.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1.5 text-xs">
              <div>
                <span className="font-bold text-slate-500">Hedef Kitle:</span>{' '}
                <strong className="text-blue-700">{selectedAudienceLabel}</strong>
              </div>
              <div>
                <span className="font-bold text-slate-500">Tür:</span>{' '}
                <strong>{TYPE_LABELS[form.type]}</strong>
              </div>
              <div>
                <span className="font-bold text-slate-500">Başlık:</span>{' '}
                <strong>{form.title}</strong>
              </div>
              <div>
                <span className="font-bold text-slate-500">Mesaj:</span>{' '}
                <span className="text-slate-700">{form.body}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 text-xs sm:text-sm transition"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={handleConfirmedSend}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 text-xs sm:text-sm transition"
              >
                Onayla ve Gönder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

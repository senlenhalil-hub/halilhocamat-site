/**
 * Halilhocamat İstemci PWA, Web Push, Oturum ve Bildirim Servisi
 * iOS 16.4+ Safari Standalone, Android Chrome ve Masaüstü tarayıcılarla tam uyumludur.
 */

const PORTAL_SESSION_KEY = 'halilhocamat_portal_session_v1';
const ADMIN_SESSION_KEY = 'halilhocamat_admin_session_v1';
const ADMIN_PUSH_OPT_IN_KEY = 'halilhocamat_admin_push_opt_in_v1';
const ADMIN_PUSH_OPT_OUT_KEY = 'halilhocamat_admin_push_opt_out_v1';
const INSTALL_DISMISSED_KEY = 'halilhocamat_install_dismissed_at_v1';

export function isAdminPushOptedIn() {
  try {
    if (localStorage.getItem(ADMIN_PUSH_OPT_OUT_KEY) === '1') return false;
    return (
      localStorage.getItem(ADMIN_PUSH_OPT_IN_KEY) === '1' ||
      (typeof window !== 'undefined' &&
        'Notification' in window &&
        window.Notification.permission === 'granted')
    );
  } catch {
    return false;
  }
}

export function isAdminPushOptedOut() {
  try {
    return localStorage.getItem(ADMIN_PUSH_OPT_OUT_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAdminPushOptIn(enabled) {
  try {
    if (enabled) {
      localStorage.setItem(ADMIN_PUSH_OPT_IN_KEY, '1');
      localStorage.removeItem(ADMIN_PUSH_OPT_OUT_KEY);
    } else {
      localStorage.removeItem(ADMIN_PUSH_OPT_IN_KEY);
      localStorage.setItem(ADMIN_PUSH_OPT_OUT_KEY, '1');
    }
  } catch {
    // ignore
  }
}

let swRegistrationPromise = null;

export function registerPwaServiceWorker({
  onPushReceived,
  onNotificationClick,
  onUpdateAvailable,
} = {}) {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return Promise.resolve(null);
  }

  navigator.serviceWorker.addEventListener('message', (event) => {
    const data = event.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'HALILHOCAMAT_PUSH_RECEIVED' && typeof onPushReceived === 'function') {
      onPushReceived(data.payload);
    }
    if (
      data.type === 'HALILHOCAMAT_NOTIFICATION_CLICK' &&
      typeof onNotificationClick === 'function'
    ) {
      onNotificationClick(data);
    }
    if (data.type === 'HALILHOCAMAT_SW_UPDATED' && typeof onUpdateAvailable === 'function') {
      onUpdateAvailable(data);
    }
  });

  if (!swRegistrationPromise) {
    swRegistrationPromise = navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .then((reg) => {
        if (reg && typeof onUpdateAvailable === 'function') {
          reg.addEventListener('updatefound', () => {
            const installing = reg.installing;
            if (!installing) return;
            installing.addEventListener('statechange', () => {
              if (installing.state === 'installed' && navigator.serviceWorker.controller) {
                onUpdateAvailable({ version: 'new' });
              }
            });
          });
        }
        return reg;
      })
      .catch((err) => {
        console.warn('Service Worker kaydı yapılamadı:', err);
        return null;
      });
  }

  return swRegistrationPromise;
}

export async function getServiceWorkerRegistration() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    if (swRegistrationPromise) {
      const reg = await swRegistrationPromise;
      if (reg && reg.active) return reg;
    }
    const existing = await navigator.serviceWorker.getRegistration('/');
    if (existing && existing.active) return existing;
    // Soğuk başlatmada (özellikle iOS Standalone PWA) SW active olana kadar kısa süre bekle
    const readyReg = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((resolve) => setTimeout(() => resolve(existing || null), 2500)),
    ]);
    if (readyReg) return readyReg;
    return await registerPwaServiceWorker();
  } catch {
    return null;
  }
}

export function detectDeviceAndPwaState() {
  if (typeof window === 'undefined') {
    return {
      isStandalone: false,
      isIOS: false,
      iosMajorMinor: null,
      isAndroid: false,
      isDesktop: true,
      isSafari: false,
      isChrome: false,
      isWhatsAppBrowser: false,
      isInAppBrowser: false,
      inAppName: '',
      pushSupported: false,
      permission: 'default',
      deviceLabel: 'Bilinmeyen Cihaz',
    };
  }

  const ua = window.navigator.userAgent || '';
  const platform = window.navigator.platform || '';
  const maxTouch = window.navigator.maxTouchPoints || 0;

  const isIOS =
    /iPad|iPhone|iPod/i.test(ua) || (platform === 'MacIntel' && maxTouch > 1);
  const isAndroid = /Android/i.test(ua);
  const isDesktop = !isIOS && !isAndroid;
  const isStandalone =
    Boolean(window.matchMedia?.('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;

  // WhatsApp, Instagram, Facebook vb. uygulama içi tarayıcı tespiti
  const isWhatsAppBrowser = /WhatsApp/i.test(ua);
  let inAppName = '';
  if (isWhatsAppBrowser) inAppName = 'WhatsApp';
  else if (/Instagram/i.test(ua)) inAppName = 'Instagram';
  else if (/FBAN|FBAV/i.test(ua)) inAppName = 'Facebook';
  else if (/TikTok/i.test(ua)) inAppName = 'TikTok';
  else if (/Line\//i.test(ua)) inAppName = 'Line';
  const isInAppBrowser = Boolean(inAppName);

  const isCriOS = /CriOS/i.test(ua);
  const isChrome = /Chrome|CriOS/i.test(ua) && !/Edg|OPR|SamsungBrowser/i.test(ua);
  const isSafari =
    /Safari/i.test(ua) && !/Chrome|CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua) && !isInAppBrowser;

  let iosMajorMinor = null;
  const iosMatch = ua.match(/OS (\d+)[_.](\d+)/);
  if (iosMatch) {
    iosMajorMinor = Number(`${iosMatch[1]}.${iosMatch[2]}`);
  }

  const pushSupported =
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window;

  const permission =
    'Notification' in window ? window.Notification.permission : 'unsupported';

  let deviceLabel = 'Masaüstü Tarayıcı';
  if (isIOS) {
    deviceLabel = /iPad/i.test(ua) || (platform === 'MacIntel' && maxTouch > 1)
      ? 'iPad (iOS PWA)'
      : 'iPhone (iOS PWA)';
  } else if (isAndroid) {
    deviceLabel = 'Android Telefon / Tablet';
  }

  return {
    isStandalone,
    isIOS,
    iosMajorMinor,
    isAndroid,
    isDesktop,
    isCriOS,
    isSafari,
    isChrome,
    isWhatsAppBrowser,
    isInAppBrowser,
    inAppName,
    pushSupported,
    permission,
    deviceLabel,
    userAgentShort: ua.slice(0, 130),
  };
}

export function shouldShowInstallBanner() {
  const state = detectDeviceAndPwaState();
  if (state.isStandalone) return false;
  try {
    const raw = localStorage.getItem(INSTALL_DISMISSED_KEY);
    if (!raw) return true;
    const dismissedAt = Number(raw);
    // Kullanıcı kapattıysa 3 gün boyunca otomatik banner gösterme
    return Date.now() - dismissedAt > 3 * 24 * 60 * 60 * 1000;
  } catch {
    return true;
  }
}

export function dismissInstallBanner() {
  try {
    localStorage.setItem(INSTALL_DISMISSED_KEY, String(Date.now()));
  } catch {
    // ignore
  }
}

export function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

/* ============================================================================
 * OTURUM YÖNETİMİ (ÖĞRENCİ, VELİ VE YÖNETİCİ)
 * ============================================================================ */
export function getSavedPortalSession() {
  try {
    const raw = localStorage.getItem(PORTAL_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.user?.studentCode) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function savePortalSession(sessionObj) {
  try {
    localStorage.setItem(PORTAL_SESSION_KEY, JSON.stringify(sessionObj));
  } catch {
    // ignore
  }
}

function isTokenStillValid(token) {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  try {
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(window.atob(b64));
    if (payload?.exp && payload.exp * 1000 < Date.now()) {
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

export function getSavedAdminSession() {
  try {
    const raw =
      localStorage.getItem(ADMIN_SESSION_KEY) || sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !isTokenStillValid(parsed.token)) {
      localStorage.removeItem(ADMIN_SESSION_KEY);
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveAdminSession(sessionObj) {
  try {
    if (!sessionObj) {
      localStorage.removeItem(ADMIN_SESSION_KEY);
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } else {
      const serialized = JSON.stringify(sessionObj);
      localStorage.setItem(ADMIN_SESSION_KEY, serialized);
      sessionStorage.setItem(ADMIN_SESSION_KEY, serialized);
    }
  } catch {
    // ignore
  }
}

async function apiJson(url, { method = 'GET', token = null, body = null } = {}) {
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== null) headers['Content-Type'] = 'application/json';

  const res = await fetch(url, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });

  let data = {};
  try {
    data = await res.json();
  } catch {
    data = { ok: false, error: 'Sunucudan geçersiz yanıt alındı.' };
  }

  if (!res.ok || data.ok === false) {
    const err = new Error(data.error || 'İşlem sırasında bir sorun oluştu.');
    err.status = res.status;
    err.code = data.code || 'API_ERROR';
    err.diagnostic = data.diagnostic || null;
    throw err;
  }

  return data;
}

export async function fetchBackendDiagnostics() {
  return apiJson('/api/auth?diagnose=1');
}

export async function loginPortalOnServer({ role, studentCode, studentsHint = [], previewMode = false }) {
  const isPreview = Boolean(previewMode || /\.+$/.test(String(studentCode || '').trim()));
  const res = await apiJson('/api/auth', {
    method: 'POST',
    body: {
      action: 'portal_login',
      role: role === 'student' ? 'student' : 'parent',
      studentCode,
      previewMode: isPreview,
      clientHints: { students: studentsHint },
    },
  });
  const sessionObj = {
    token: res.token,
    user: res.user,
    preview: Boolean(res.preview || isPreview),
    loggedInAt: new Date().toISOString(),
  };
  if (!sessionObj.preview) {
    savePortalSession(sessionObj);
  }
  return sessionObj;
}

export async function loginAdminOnServer({ pin, studentsHint = [] }) {
  const res = await apiJson('/api/auth', {
    method: 'POST',
    body: {
      action: 'admin_login',
      pin,
      clientHints: { students: studentsHint },
    },
  });
  const sessionObj = {
    token: res.token,
    user: res.user,
    backendStatus: res.backendStatus,
    loggedInAt: new Date().toISOString(),
  };
  saveAdminSession(sessionObj);
  return sessionObj;
}

export async function logoutPortalSessionSafely(currentSession = null) {
  if (currentSession?.preview || currentSession?.user?.preview) {
    return;
  }
  const existing = getSavedPortalSession();
  const savedAdmin = getSavedAdminSession();
  const keepAdminPush = isAdminPushOptedIn() && Boolean(savedAdmin?.token);

  try {
    const reg = await getServiceWorkerRegistration();
    const browserSub = await reg?.pushManager?.getSubscription();
    if (browserSub?.endpoint) {
      if (keepAdminPush) {
        // Bu cihazda öğretmen bildirimi açık: aboneliği silmek yerine öğretmene bağlı tut
        await syncPushSubscriptionSilently(savedAdmin.token, { isAdmin: true }).catch(
          () => undefined
        );
      } else {
        await fetch('/api/push', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(existing?.token ? { Authorization: `Bearer ${existing.token}` } : {}),
          },
          body: JSON.stringify({
            action: 'detach_on_logout',
            endpoint: browserSub.endpoint,
          }),
        }).catch(() => undefined);
      }
    }
  } catch {
    // ignore
  }
  try {
    localStorage.removeItem(PORTAL_SESSION_KEY);
  } catch {
    // ignore
  }
}

/* ============================================================================
 * WEB PUSH İZİN VE CİHAZ ABONELİĞİ YÖNETİMİ
 * ÖNEMLİ: enablePushNotifications YALNIZCA KULLANICI BUTON TIKLAMASI İLE ÇAĞRILIR!
 * ============================================================================ */

/**
 * Kullanıcı daha önce bildirim izni verdiyse (`Notification.permission === 'granted'`),
 * uygulama soğuk başlatıldığında, SW güncellendiğinde veya iOS endpoint yenilediğinde
 * tarayıcı aboneliğini sessizce kontrol edip sunucuyla eşitler (izin penceresi açmaz).
 */
export async function syncPushSubscriptionSilently(token, { isAdmin = false } = {}) {
  if (!token || typeof window === 'undefined') return { synced: false };
  const device = detectDeviceAndPwaState();
  if (!device.pushSupported) return { synced: false };
  if (device.isIOS && !device.isStandalone) return { synced: false };
  if (!('Notification' in window) || window.Notification.permission !== 'granted') {
    return { synced: false };
  }

  try {
    const reg = (await getServiceWorkerRegistration()) || (await registerPwaServiceWorker());
    if (!reg || !reg.pushManager) return { synced: false };

    let subscription = await reg.pushManager.getSubscription();
    if (!subscription) {
      const statusRes = await apiJson('/api/push', { token });
      const vapidPublicKey = (
        statusRes.vapidPublicKey ||
        import.meta.env.VITE_VAPID_PUBLIC_KEY ||
        ''
      ).trim();
      if (!vapidPublicKey) return { synced: false };
      subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      });
    }

    const subJson = subscription.toJSON();
    if (!subJson?.endpoint || !subJson?.keys?.p256dh || !subJson?.keys?.auth) {
      return { synced: false };
    }

    const saveRes = await apiJson('/api/push', {
      method: 'POST',
      token,
      body: {
        action: 'subscribe',
        subscription: subJson,
        deviceInfo: {
          platform: window.navigator.platform || '',
          label: device.deviceLabel,
          isIOS: device.isIOS,
          isStandalone: device.isStandalone,
          userAgentShort: device.userAgentShort,
        },
      },
    });

    if (isAdmin || getSavedAdminSession()?.token === token) {
      setAdminPushOptIn(true);
    }

    return {
      synced: true,
      endpoint: subJson.endpoint,
      subscriptionsCount: saveRes?.subscriptionsCount || 1,
    };
  } catch {
    return { synced: false };
  }
}

export async function checkCurrentPushSubscriptionStatus(
  token,
  { autoResync = false, isAdmin = false } = {}
) {
  const device = detectDeviceAndPwaState();
  let browserSubscription = null;

  if (device.pushSupported) {
    try {
      const reg = await getServiceWorkerRegistration();
      browserSubscription = (await reg?.pushManager?.getSubscription()) || null;
    } catch {
      browserSubscription = null;
    }
  }

  let serverInfo = {
    vapidPublicKey: import.meta.env.VITE_VAPID_PUBLIC_KEY || null,
    vapidConfigured: Boolean(import.meta.env.VITE_VAPID_PUBLIC_KEY),
    subscriptionsCount: 0,
    currentEndpointSubscribed: false,
    devices: [],
  };

  const fetchServerStatus = async (ep) => {
    const endpointParam = ep ? `?endpoint=${encodeURIComponent(ep)}` : '';
    const res = await apiJson(`/api/push${endpointParam}`, { token });
    return {
      vapidPublicKey: res.vapidPublicKey || serverInfo.vapidPublicKey,
      vapidConfigured: Boolean(res.vapidConfigured),
      subscriptionsCount: res.subscriptionsCount || 0,
      currentEndpointSubscribed: Boolean(res.currentEndpointSubscribed),
      devices: res.devices || [],
    };
  };

  if (token) {
    try {
      serverInfo = await fetchServerStatus(browserSubscription?.endpoint || null);
    } catch {
      // Sunucu erişilemezse yerel durumla devam et
    }
  }

  // Kullanıcı daha önce izin verdiyse (permission === 'granted') ve bilerek kapatmadıysa,
  // cihazda ya da sunucuda kopukluk varsa sessizce yeniden senkronize et!
  const shouldAutoResync =
    autoResync &&
    token &&
    device.pushSupported &&
    device.permission === 'granted' &&
    (!device.isIOS || device.isStandalone) &&
    !(isAdmin && isAdminPushOptedOut()) &&
    (!browserSubscription || !serverInfo.currentEndpointSubscribed);

  if (shouldAutoResync) {
    const resynced = await syncPushSubscriptionSilently(token, { isAdmin });
    if (resynced?.synced) {
      try {
        const reg = await getServiceWorkerRegistration();
        browserSubscription = (await reg?.pushManager?.getSubscription()) || browserSubscription;
        serverInfo = await fetchServerStatus(resynced.endpoint || browserSubscription?.endpoint);
      } catch {
        // ignore
      }
    }
  }

  return {
    device,
    hasBrowserSubscription: Boolean(browserSubscription),
    browserEndpoint: browserSubscription?.endpoint || null,
    isSubscribedOnServer:
      Boolean(browserSubscription) && serverInfo.currentEndpointSubscribed,
    ...serverInfo,
  };
}

export async function enablePushNotificationsForUser(token, { isAdmin = false } = {}) {
  if (!token) {
    throw new Error('Bildirimleri etkinleştirmek için önce giriş yapmalısınız.');
  }

  const device = detectDeviceAndPwaState();

  // iPhone Safari'de Ana Ekrana Ekle yapılmadan Push API çalışmaz
  if (device.isIOS && !device.isStandalone) {
    const err = new Error(
      'iPhone’da bildirim alabilmek için önce siteyi Safari’den "Ana Ekrana Ekle" ile telefonunuza kurup ana ekrandaki Halilhocamat simgesinden açmalısınız.'
    );
    err.code = 'IOS_REQUIRES_STANDALONE';
    throw err;
  }

  if (!device.pushSupported) {
    throw new Error(
      device.isIOS && device.iosMajorMinor && device.iosMajorMinor < 16.4
        ? 'iPhone bildirimleri için iOS 16.4 veya üzeri sürüm gereklidir.'
        : 'Bu tarayıcı Web Push bildirimlerini desteklemiyor.'
    );
  }

  // Daha önce engellenmişse tekrar pencere açmaya zorlama
  if (window.Notification.permission === 'denied') {
    const err = new Error(
      'Bildirim izni bu cihazda kapatılmış görünüyor. Telefonunuzun Ayarlar > Bildirimler > Halilhocamat bölümünden bildirimlere izin verebilirsiniz.'
    );
    err.code = 'PERMISSION_DENIED';
    throw err;
  }

  // Kullanıcı etkileşimi (onClick) içinde izin iste
  if (window.Notification.permission === 'default') {
    const permissionResult = await window.Notification.requestPermission();
    if (permissionResult !== 'granted') {
      const err = new Error(
        'Bildirim izni onaylanmadı. Dilediğiniz zaman "Bildirimleri Etkinleştir" butonundan tekrar açabilirsiniz.'
      );
      err.code = 'PERMISSION_NOT_GRANTED';
      throw err;
    }
  }

  const reg = (await getServiceWorkerRegistration()) || (await registerPwaServiceWorker());
  if (!reg || !reg.pushManager) {
    throw new Error('Bildirim servisi hazırlanamadı. Lütfen sayfayı yenileyip tekrar deneyin.');
  }

  // Sunucudan güncel VAPID açık anahtarını al
  const statusRes = await apiJson('/api/push', { token });
  const vapidPublicKey = (
    statusRes.vapidPublicKey ||
    import.meta.env.VITE_VAPID_PUBLIC_KEY ||
    ''
  ).trim();

  if (!vapidPublicKey) {
    throw new Error(
      'Sunucu bildirim anahtarı (VAPID_PUBLIC_KEY) henüz tanımlanmamış. Yönetici panelinden kurulum durumunu kontrol edin.'
    );
  }

  let subscription = await reg.pushManager.getSubscription();
  if (!subscription) {
    subscription = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
    });
  }

  const subJson = subscription.toJSON();
  const saveRes = await apiJson('/api/push', {
    method: 'POST',
    token,
    body: {
      action: 'subscribe',
      subscription: subJson,
      deviceInfo: {
        platform: window.navigator.platform || '',
        label: device.deviceLabel,
        isIOS: device.isIOS,
        isStandalone: device.isStandalone,
        userAgentShort: device.userAgentShort,
      },
    },
  });

  if (isAdmin || getSavedAdminSession()?.token === token) {
    setAdminPushOptIn(true);
  }

  return saveRes;
}

export async function disablePushNotificationsForUser(token, { isAdmin = false } = {}) {
  if (isAdmin || getSavedAdminSession()?.token === token) {
    setAdminPushOptIn(false);
  }

  const reg = await getServiceWorkerRegistration();
  const existingSub = await reg?.pushManager?.getSubscription();
  const endpoint = existingSub?.endpoint || null;

  if (existingSub) {
    try {
      await existingSub.unsubscribe();
    } catch {
      // ignore
    }
  }

  if (token) {
    await apiJson('/api/push', {
      method: 'POST',
      token,
      body: {
        action: 'unsubscribe',
        endpoint,
      },
    });
  }

  return { ok: true };
}

/* ============================================================================
 * BİLDİRİM GEÇMİŞİ VE GÖNDERİM İSTEKLERİ
 * ============================================================================ */
export async function fetchUserNotifications(token) {
  return apiJson('/api/notifications?scope=my', { token });
}

export async function setUserNotificationRead(
  token,
  { action = 'mark_read', recipientId = null, notificationId = null }
) {
  return apiJson('/api/notifications', {
    method: 'POST',
    token,
    body: { action, recipientId, notificationId },
  });
}

export async function fetchAdminNotificationCenterData(token) {
  return apiJson('/api/notifications?scope=admin', { token });
}

export async function sendManualNotificationFromAdmin(token, payload) {
  return apiJson('/api/notifications', {
    method: 'POST',
    token,
    body: {
      action: 'send_manual',
      ...payload,
    },
  });
}

export async function updateNotificationFromAdmin(token, payload) {
  return apiJson('/api/notifications', {
    method: 'POST',
    token,
    body: {
      action: 'update_notification',
      ...payload,
    },
  });
}

export async function deleteNotificationFromAdmin(token, notificationId) {
  return apiJson('/api/notifications', {
    method: 'POST',
    token,
    body: {
      action: 'delete_notification',
      notificationId,
    },
  });
}

export async function deleteNotificationsBulkFromAdmin(token, notificationIds) {
  return apiJson('/api/notifications', {
    method: 'POST',
    token,
    body: {
      action: 'delete_notifications_bulk',
      notificationIds,
    },
  });
}

export async function clearAllNotificationsFromAdmin(token) {
  return apiJson('/api/notifications', {
    method: 'POST',
    token,
    body: {
      action: 'clear_all_notifications',
    },
  });
}

export async function triggerAutomaticNotificationFromAdmin(token, payload) {
  if (!token) return { ok: false, skipped: true };
  try {
    return await apiJson('/api/notifications', {
      method: 'POST',
      token,
      body: {
        action: 'trigger_auto',
        ...payload,
      },
    });
  } catch (err) {
    console.warn('Otomatik bildirim gönderilemedi:', err?.message);
    return { ok: false, error: err?.message };
  }
}

export async function notifyAdminNewLessonRequest(payload) {
  try {
    const res = await fetch('/api/notifications', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      keepalive: true,
      body: JSON.stringify({
        action: 'notify_lesson_request',
        ...payload,
      }),
    });
    return await res.json().catch(() => ({ ok: res.ok }));
  } catch {
    return { ok: false };
  }
}

export async function submitHomeworkCompletionToTeacher(token, payload) {
  return apiJson('/api/notifications', {
    method: 'POST',
    token,
    body: {
      action: 'student_submit_homework',
      ...payload,
    },
  });
}

export async function submitStudentQuestionFromPortal(token, payload) {
  return apiJson('/api/notifications', {
    method: 'POST',
    token,
    body: {
      action: 'student_ask_question',
      ...payload,
    },
  });
}

export async function deleteStudentQuestionFromPortal(token, payload) {
  return apiJson('/api/notifications', {
    method: 'POST',
    token,
    body: {
      action: 'student_delete_question',
      ...payload,
    },
  });
}

export async function answerStudentQuestionFromAdmin(token, payload) {
  return apiJson('/api/notifications', {
    method: 'POST',
    token,
    body: {
      action: 'admin_answer_question',
      ...payload,
    },
  });
}

export function formatTrDateTime(isoStr) {
  if (!isoStr) return '';
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      timeZone: 'Europe/Istanbul',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoStr));
  } catch {
    return String(isoStr);
  }
}

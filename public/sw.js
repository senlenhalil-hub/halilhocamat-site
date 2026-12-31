/* ============================================================================
 * HALİLHOCAMAT — PWA & WEB PUSH SERVICE WORKER (iOS 16.4+, Android, Desktop)
 * Güvenlik İlkesi:
 * - Yalnızca güvenli, aynı kaynaklı (same-origin) statik uygulama kabuğu ve
 *   statik medya/ikon/JS/CSS dosyaları önbelleğe alınır.
 * - /api/* istekleri, Supabase sorguları, oturum jetonları (Authorization) ve
 *   öğrenci/veli kişisel verileri KESİNLİKLE cache içine kaydedilmez.
 * ============================================================================ */

const STATIC_CACHE = 'halilhocamat-static-v68';
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/apple-touch-icon.png',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/badge-96x96.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_ASSETS).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => {
        const hadOlderCache = keys.some((k) => k.startsWith('halilhocamat-') && k !== STATIC_CACHE);
        return Promise.all(
          keys
            .filter((key) => key.startsWith('halilhocamat-') && key !== STATIC_CACHE)
            .map((key) => caches.delete(key))
        ).then(() => hadOlderCache);
      })
      .then(async (hadOlderCache) => {
        await self.clients.claim();
        if (hadOlderCache) {
          const windowClients = await self.clients.matchAll({
            type: 'window',
            includeUncontrolled: true,
          });
          for (const client of windowClients) {
            client.postMessage({ type: 'HALILHOCAMAT_SW_UPDATED', version: STATIC_CACHE });
          }
        }
      })
  );
});

function isSafeStaticRequest(request) {
  if (request.method !== 'GET') return false;
  if (request.headers.has('Authorization')) return false;

  const url = new URL(request.url);

  // Yalnızca kendi origin'imizdeki statik varlıkları önbelleğe al
  if (url.origin !== self.location.origin) return false;

  // API, Supabase, auth veya dinamik uç noktaları ASLA cache'leme
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.includes('supabase') ||
    url.searchParams.has('token')
  ) {
    return false;
  }

  // Güvenli statik uzantılar
  return (
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/data/') ||
    /\.(?:js|css|svg|png|jpg|jpeg|webp|woff2?|ico|webmanifest)$/i.test(url.pathname)
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) {
    return;
  }

  // Sayfa gezintileri (SPA navigasyon: /, /link, /veli, /yonetim):
  // request.redirect === 'manual' kaynaklı tarayıcı navigasyon hatalarını önlemek için url üzerinden redirect:'follow' ile çek
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request.url, { credentials: 'same-origin', redirect: 'follow' })
        .then((response) => {
          if (response && response.ok && (response.type === 'basic' || response.type === 'default')) {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(async () => {
          const cached =
            (await caches.match('/index.html')) || (await caches.match('/'));
          if (cached) return cached;
          return new Response(
            '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Halil Hoca Matematik — Çevrimdışı</title><style>body{font-family:system-ui,-apple-system,sans-serif;background:#0b1230;color:#fff;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center}.card{max-width:380px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);border-radius:24px;padding:28px}button{margin-top:16px;background:#10b981;color:#020617;border:0;border-radius:14px;padding:12px 20px;font-weight:800;cursor:pointer}</style></head><body><div class="card"><h2>İnternet Bağlantısı Yok</h2><p>Halil Hoca Matematik verilerinize ulaşmak için lütfen internet bağlantınızı kontrol edip tekrar deneyin.</p><button onclick="location.reload()">Tekrar Dene</button></div></body></html>',
            { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          );
        })
    );
    return;
  }

  // Statik dosyalar: Stale-While-Revalidate (yalnızca güvenli statik dosyalar)
  if (isSafeStaticRequest(request)) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkFetch = fetch(request)
          .then((response) => {
            if (
              response &&
              response.ok &&
              response.type === 'basic' &&
              !response.headers.get('Cache-Control')?.includes('no-store')
            ) {
              cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    );
  }
});

/* ============================================================================
 * GERÇEK WEB PUSH BİLDİRİM ALICISI (iOS 16.4+ Safari Standalone, Android, Masaüstü)
 * ============================================================================ */
self.addEventListener('push', (event) => {
  let payload = {
    title: 'Halilhocamat',
    body: 'Yeni bir bildiriminiz var.',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-96x96.png',
    url: '/veli',
    tag: 'halilhocamat-general',
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch {
      const rawText = event.data.text();
      if (rawText) payload.body = rawText;
    }
  }

  const targetUrl = payload.url || payload.actionUrl || '/veli';
  const notificationOptions = {
    body: payload.body || 'Detayları görüntülemek için dokunun.',
    icon: payload.icon || '/icons/icon-192x192.png',
    badge: payload.badge || '/icons/badge-96x96.png',
    tag: payload.tag || (payload.notificationId ? `notif-${payload.notificationId}` : `halilhocamat-${Date.now()}`),
    renotify: Boolean(payload.renotify ?? true),
    data: {
      url: targetUrl,
      notificationId: payload.notificationId || null,
      type: payload.type || 'general_announcement',
      sentAt: payload.sentAt || new Date().toISOString(),
    },
  };

  if (payload.image) {
    notificationOptions.image = payload.image;
  }

  event.waitUntil(
    (async () => {
      await self.registration.showNotification(payload.title || 'Halilhocamat', notificationOptions);

      if (self.navigator && typeof self.navigator.setAppBadge === 'function') {
        try {
          await self.navigator.setAppBadge();
        } catch {
          // App Badging desteklenmiyorsa yoksay
        }
      }

      // Açık uygulama sekmesi varsa anlık olarak bildirim listesini tazelet
      const windowClients = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      });
      for (const client of windowClients) {
        client.postMessage({
          type: 'HALILHOCAMAT_PUSH_RECEIVED',
          payload,
        });
      }
    })()
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const notifData = event.notification.data || {};
  const rawTarget = notifData.url || '/veli';
  const targetUrl = new URL(rawTarget, self.location.origin);

  if (notifData.notificationId) {
    targetUrl.searchParams.set('nid', notifData.notificationId);
  }

  event.waitUntil(
    (async () => {
      if (self.navigator && typeof self.navigator.clearAppBadge === 'function') {
        try {
          await self.navigator.clearAppBadge();
        } catch {
          // ignore
        }
      }

      const windowClients = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      });

      for (const client of windowClients) {
        const clientUrl = new URL(client.url);
        if (clientUrl.origin === self.location.origin) {
          await client.focus();
          client.postMessage({
            type: 'HALILHOCAMAT_NOTIFICATION_CLICK',
            url: targetUrl.pathname + targetUrl.search + targetUrl.hash,
            notificationId: notifData.notificationId || null,
          });
          if ('navigate' in client && clientUrl.pathname !== targetUrl.pathname) {
            try {
              await client.navigate(targetUrl.href);
            } catch {
              // postMessage yönlendirmesi devralır
            }
          }
          return;
        }
      }

      if (self.clients.openWindow) {
        await self.clients.openWindow(targetUrl.href);
      }
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Tarayıcı / iOS APNs push anahtarını arka planda yenilediğinde aboneliği otomatik yenile
self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const appServerKey = event.oldSubscription?.options?.applicationServerKey;
        if (appServerKey && self.registration?.pushManager) {
          await self.registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: appServerKey,
          });
        }
        const clientsList = await self.clients.matchAll({
          type: 'window',
          includeUncontrolled: true,
        });
        for (const client of clientsList) {
          client.postMessage({ type: 'HALILHOCAMAT_PUSH_SUBSCRIPTION_CHANGED' });
        }
      } catch {
        // İstemci bir sonraki açılışta sessizce yeniden senkronize eder
      }
    })()
  );
});


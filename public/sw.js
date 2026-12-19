/* MineShop service worker: offline app shell + runtime cache + напоминания о корзине. */
const CACHE_PREFIX = 'mineshop-';
const SHELL_CACHE = `${CACHE_PREFIX}shell-v3`;
const ASSET_CACHE = `${CACHE_PREFIX}assets-v2`;
const IMAGE_CACHE = `${CACHE_PREFIX}images-v2`;
const APP_SHELL = ['/', '/index.html', '/favicon.svg', '/manifest.webmanifest'];

const REMINDER_TAG = 'mineshop-cart-reminder';
const PUSH_API_BASE = new URL(self.location.href).searchParams.get('pushApi') || self.location.origin;
const pushApi = (pathname) => `${PUSH_API_BASE}${pathname}`;
const LATER_SNOOZE_MS = 10000;
const CONFIRM_SNOOZE_MS = 30000;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await cache.addAll(APP_SHELL);
    try {
      const manifestResponse = await fetch('/vite-manifest.json', { cache: 'no-store' });
      if (manifestResponse.ok) {
        const manifest = await manifestResponse.json();
        const files = new Set();
        for (const entry of Object.values(manifest)) {
          if (entry.file) files.add(`/${entry.file}`);
          for (const file of [...(entry.css || []), ...(entry.assets || [])]) files.add(`/${file}`);
        }
        const bundleCache = await caches.open(ASSET_CACHE);
        await bundleCache.addAll([...files]);
      }
    } catch (error) {
      console.warn('Не удалось предварительно закэшировать файлы сборки:', error);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith(CACHE_PREFIX)
          && ![SHELL_CACHE, ASSET_CACHE, IMAGE_CACHE].includes(key))
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(async () => (await caches.match('/index.html')) || Response.error()),
    );
    return;
  }
  if (url.pathname.startsWith('/images/')) {
    event.respondWith(cacheFirst(request, IMAGE_CACHE));
    return;
  }
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/')
    || url.pathname === '/manifest.webmanifest' || url.pathname === '/favicon.svg') {
    event.respondWith(cacheFirst(request, ASSET_CACHE));
  }
});

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone()).catch(() => {});
  return response;
}

/* ---------- Web Push: уведомление, когда приложение закрыто ---------- */

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data.json(); } catch { data = { body: event.data?.text() || '' }; }
  event.waitUntil(
    self.registration.showNotification(data.title || 'Не забудьте сделать заказ', {
      body: data.body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: data.tag || REMINDER_TAG,
      renotify: true,
      requireInteraction: true,
      vibrate: [90, 40, 90],
      actions: [
        { action: 'confirm', title: 'Конечно' },
        { action: 'later', title: 'Позже' },
      ],
      data: { url: data.url || '/cart', kind: 'cart-reminder' },
    }),
  );
});

// Подписка могла протухнуть — переподписываемся и сообщаем серверу.
self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil((async () => {
    try {
      const keyRes = await fetch(pushApi('/api/push/key'));
      const { publicKey } = await keyRes.json();
      const sub = await self.registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });
      await fetch(pushApi('/api/push/sync'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Backend keeps the last known cart/path/snooze snapshot for this endpoint.
        // A refresh event often happens after the app was backgrounded or closed.
        // A live page will promptly sync appVisible=true again when it resumes.
        body: JSON.stringify({ subscription: sub, appVisible: false }),
      });
    } catch { /* сервер недоступен */ }
  })());
});

/* ---------- Клики по системному уведомлению ---------- */

async function broadcast(message) {
  const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const client of all) client.postMessage(message);
}

async function serverSnooze(duration) {
  try {
    const sub = await self.registration.pushManager.getSubscription();
    if (!sub) return;
    await fetch(pushApi('/api/push/snooze'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endpoint: sub.endpoint, duration }),
    });
  } catch { /* сервер недоступен */ }
}

self.addEventListener('notificationclick', (event) => {
  const notification = event.notification;
  notification.close();
  if (notification.tag !== REMINDER_TAG) return;

  if (event.action === 'later') {
    event.waitUntil(Promise.all([
      broadcast({ type: 'mineshop:reminder-snooze', duration: LATER_SNOOZE_MS }),
      serverSnooze(LATER_SNOOZE_MS),
    ]));
    return;
  }

  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const target = all.find((client) => {
      try { return new URL(client.url).origin === self.location.origin; } catch { return false; }
    });
    if (target) {
      try { await target.focus(); } catch { /* окно недоступно */ }
      target.postMessage({ type: 'mineshop:navigate', url: '/cart' });
    } else if (self.clients.openWindow) {
      await self.clients.openWindow('/cart');
    }
    await Promise.all([
      broadcast({ type: 'mineshop:reminder-snooze', duration: CONFIRM_SNOOZE_MS }),
      serverSnooze(CONFIRM_SNOOZE_MS),
    ]);
  })());
});

self.addEventListener('notificationclose', (event) => {
  if (event.notification.tag !== REMINDER_TAG) return;
  event.waitUntil(Promise.all([
    broadcast({ type: 'mineshop:reminder-snooze', duration: LATER_SNOOZE_MS }),
    serverSnooze(LATER_SNOOZE_MS),
  ]));
});
/**
 * Клиентский мост к Web Push API.
 * В dev/preview запросы /api/push проксируются на push-server.js.
 * В production можно задать VITE_PUSH_API_URL, если API находится на другом origin.
 */
const API_BASE = (import.meta.env.VITE_PUSH_API_URL || '').replace(/\/$/, '');

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    keepalive: Boolean(options.keepalive),
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Push API ${response.status}: ${detail || response.statusText}`);
  }
  if (response.status === 204) return {};
  return response.json();
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const result = new Uint8Array(raw.length);
  for (let index = 0; index < raw.length; index += 1) {
    result[index] = raw.charCodeAt(index);
  }
  return result;
}

async function resolveServiceWorkerRegistration() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    const existing = await navigator.serviceWorker.getRegistration();
    if (existing) return existing;
    return await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((resolve) => window.setTimeout(() => resolve(null), 2500)),
    ]);
  } catch {
    return null;
  }
}

/**
 * Создаёт (при необходимости) PushSubscription и синхронизирует корзину с сервером.
 * Важно: разрешение Notification само по себе не создаёт Web Push-подписку.
 */
export async function syncPushSubscription(snapshot) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return null;
  if (!('PushManager' in window)) return null;

  const registration = await resolveServiceWorkerRegistration();
  if (!registration?.pushManager) return null;

  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    const { publicKey } = await apiRequest('/api/push/key');
    if (!publicKey) throw new Error('Push server did not return a VAPID public key');
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
  }

  await apiRequest('/api/push/sync', {
    method: 'POST',
    keepalive: true,
    body: JSON.stringify({
      subscription: subscription.toJSON ? subscription.toJSON() : subscription,
      cart: snapshot.cart,
      inCartFlow: Boolean(snapshot.inCartFlow),
      appVisible: Boolean(snapshot.appVisible),
      snoozedUntil: Number(snapshot.snoozedUntil) || 0,
    }),
  });

  return subscription;
}

export async function syncExistingSubscription(snapshot) {
  const registration = await resolveServiceWorkerRegistration();
  if (!registration?.pushManager) return null;
  const subscription = await registration.pushManager.getSubscription();
  if (!subscription) return null;

  await apiRequest('/api/push/sync', {
    method: 'POST',
    keepalive: true,
    body: JSON.stringify({
      subscription: subscription.toJSON ? subscription.toJSON() : subscription,
      cart: snapshot.cart,
      inCartFlow: Boolean(snapshot.inCartFlow),
      appVisible: Boolean(snapshot.appVisible),
      snoozedUntil: Number(snapshot.snoozedUntil) || 0,
    }),
  });
  return subscription;
}

export async function unsubscribePush() {
  const registration = await resolveServiceWorkerRegistration();
  const subscription = await registration?.pushManager?.getSubscription();
  if (!subscription) return;

  try {
    await apiRequest('/api/push/unsubscribe', {
      method: 'POST',
      body: JSON.stringify({ endpoint: subscription.endpoint }),
    });
  } finally {
    await subscription.unsubscribe().catch(() => {});
  }
}

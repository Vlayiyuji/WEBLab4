import { createEffect, createMemo, createSignal, onCleanup, onMount } from 'solid-js';
import { useLocation, useNavigate } from '@solidjs/router';
import { cartActions, cartStore } from '../store/cartStore.js';
import { syncPushSubscription, syncExistingSubscription, unsubscribePush } from '../services/pushClient.js';

const SNOOZE_KEY = 'mineshop-cart-reminder-snooze';
const CART_STORAGE_KEY = 'techshop-cart';
const NOTIFICATION_TAG = 'mineshop-cart-reminder';
const INITIAL_DELAY_MS = 5000;
const LATER_SNOOZE_MS = 10_000;
const CONFIRM_SNOOZE_MS = 30_000;
const SW_READY_TIMEOUT_MS = 2000;

export const REMINDER_TITLE = 'Не забудьте сделать заказ';

const IS_IOS = typeof navigator !== 'undefined' && (
  /iphone|ipad|ipod/i.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
);

export function pluralItems(value) {
  const mod10 = value % 10;
  const mod100 = value % 100;
  if (mod10 === 1 && mod100 !== 11) return 'товар';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'товара';
  return 'товаров';
}

function detectAppMode() {
  if (typeof window === 'undefined') return false;
  const modes = ['standalone', 'minimal-ui', 'window-controls-overlay', 'fullscreen'];
  const displayMode = modes.some((mode) => window.matchMedia?.(`(display-mode: ${mode})`)?.matches);
  return Boolean(displayMode || window.navigator.standalone === true);
}

function readPermission() {
  if (typeof Notification === 'undefined') return 'unsupported';
  return Notification.permission;
}

function readSnooze() {
  try {
    return Number(localStorage.getItem(SNOOZE_KEY)) || 0;
  } catch {
    return 0;
  }
}

function writeSnooze(value) {
  try {
    localStorage.setItem(SNOOZE_KEY, String(value));
  } catch {
    // Private browsing may disable LocalStorage.
  }
}

async function resolveRegistration({ wait = false } = {}) {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    const current = await navigator.serviceWorker.getRegistration();
    if (current || !wait) return current || null;
    return await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((resolve) => window.setTimeout(() => resolve(null), SW_READY_TIMEOUT_MS)),
    ]);
  } catch {
    return null;
  }
}

function cartSummary() {
  const items = cartStore.items;
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { items, count, total };
}

export async function showSystemReminder() {
  const { items, count, total } = cartSummary();
  if (count === 0) return;

  const body = `${count} ${pluralItems(count)} на ${total.toLocaleString('ru-RU')} ₽ ждут оформления в корзине.`;
  const options = {
    body,
    lang: 'ru',
    dir: 'ltr',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    image: items[0]?.image,
    tag: NOTIFICATION_TAG,
    renotify: true,
    requireInteraction: true,
    vibrate: [90, 40, 90],
    timestamp: Date.now(),
    actions: [
      { action: 'confirm', title: 'Конечно' },
      { action: 'later', title: 'Позже' },
    ],
    data: { url: '/cart', kind: 'cart-reminder' },
  };

  const registration = await resolveRegistration({ wait: true });
  if (registration?.showNotification) {
    try {
      await registration.showNotification(REMINDER_TITLE, options);
      return;
    } catch {
      // Fall back to the Notification constructor where supported.
    }
  }

  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      const notification = new Notification(REMINDER_TITLE, {
        body,
        icon: options.icon,
        tag: NOTIFICATION_TAG,
        renotify: true,
        data: options.data,
      });
      notification.onclick = () => {
        try { window.focus(); } catch { /* ignore */ }
        notification.close();
        window.location.assign('/cart');
      };
    }
  } catch {
    // Some mobile browsers only support notifications through a service worker.
  }
}

export async function closeSystemReminder() {
  const registration = await resolveRegistration();
  if (!registration || typeof registration.getNotifications !== 'function') return;
  try {
    const notifications = await registration.getNotifications({ tag: NOTIFICATION_TAG });
    notifications.forEach((notification) => notification.close());
  } catch {
    // Non-critical: getNotifications is not supported everywhere.
  }
}

export function useCartReminder() {
  const navigate = useNavigate();
  const location = useLocation();

  const items = createMemo(() => cartStore.items);
  const count = createMemo(() => items().reduce((sum, item) => sum + item.quantity, 0));
  const total = createMemo(() => items().reduce((sum, item) => sum + item.price * item.quantity, 0));
  const hasItems = createMemo(() => count() > 0);
  const inCartFlow = createMemo(() => location.pathname === '/cart' || location.pathname.startsWith('/checkout'));

  const [visible, setVisible] = createSignal(false);
  const [appMode, setAppMode] = createSignal(detectAppMode());
  const [permission, setPermission] = createSignal(readPermission());
  const [snoozedUntil, setSnoozedUntil] = createSignal(readSnooze());
  const [requesting, setRequesting] = createSignal(false);
  const [documentVisible, setDocumentVisible] = createSignal(
    typeof document === 'undefined' || document.visibilityState !== 'hidden',
  );

  let armedAt = 0;
  let wasInCartFlow = false;
  let previousHasItems = false;
  let syncSequence = 0;

  const applySnooze = (duration) => {
    const next = Math.max(snoozedUntil() || 0, Date.now() + duration);
    writeSnooze(next);
    setSnoozedUntil(next);
  };

  const fire = () => {
    if (!hasItems() || inCartFlow() || Date.now() < snoozedUntil()) return;
    const systemReady = appMode() && permission() === 'granted';
    const isDocumentHidden = document.visibilityState === 'hidden';
    const iosForeground = IS_IOS && !isDocumentHidden;

    // While the installed app is backgrounded, the server owns repeat pushes.
    // This prevents a second notification from the page timer.
    if (systemReady && isDocumentHidden) return;

    if (systemReady && !iosForeground) {
      void showSystemReminder();
      applySnooze(LATER_SNOOZE_MS);
    } else {
      setVisible(true);
    }
  };

  // Main self-renewing reminder timer.
  createEffect(() => {
    const has = hasItems();
    const inFlow = inCartFlow();
    const snooze = snoozedUntil();
    permission();
    appMode();

    if (!has) {
      armedAt = 0;
      wasInCartFlow = false;
      setVisible(false);
      void closeSystemReminder();
      if (snooze !== 0) {
        writeSnooze(0);
        setSnoozedUntil(0);
      }
      return;
    }

    if (!armedAt) armedAt = Date.now();

    if (inFlow) {
      setVisible(false);
      void closeSystemReminder();
      // Extend the snooze once when entering cart/checkout. A simple check on
      // every reactive pass would continuously move the deadline forward.
      if (!wasInCartFlow) {
        const next = Math.max(snooze, Date.now() + LATER_SNOOZE_MS);
        if (next !== snooze) {
          writeSnooze(next);
          setSnoozedUntil(next);
        }
      }
      wasInCartFlow = true;
      return;
    }

    wasInCartFlow = false;
    const due = Math.max(armedAt + INITIAL_DELAY_MS, snooze);
    const timer = window.setTimeout(fire, Math.max(due - Date.now(), 0));
    onCleanup(() => window.clearTimeout(timer));
  });

  // Sync Web Push subscription and current cart state to the server.
  // This is what allows reminders to arrive when the app is fully closed.
  createEffect(() => {
    const has = hasItems();
    const inFlow = inCartFlow();
    const currentSnooze = snoozedUntil();
    const currentCount = count();
    const currentTotal = total();
    const currentItems = items();
    const isVisible = documentVisible();
    const isStandalone = appMode();
    const sequence = ++syncSequence;

    if (permission() === 'denied') {
      void unsubscribePush().catch((error) => {
        console.warn('Не удалось отключить Web Push MineShop:', error);
      });
      return;
    }
    if (permission() !== 'granted') return;

    const snapshot = {
      cart: {
        hasItems: has,
        count: currentCount,
        total: currentTotal,
      },
      inCartFlow: inFlow,
      appVisible: isVisible,
      snoozedUntil: currentSnooze,
    };

    const timer = window.setTimeout(async () => {
      try {
        if (sequence !== syncSequence) return;
        // Subscribe only after there is an item in the cart. When an existing
        // subscription is present, also sync an empty cart to cancel server timers.
        // New subscriptions are created only from an installed PWA with a
        // non-empty cart. Existing subscriptions are synced in browser tabs too
        // so opening the shop can pause server reminders.
        if (isStandalone && has) {
          await syncPushSubscription(snapshot);
        } else {
          await syncExistingSubscription(snapshot);
        }
      } catch (error) {
        console.warn('Не удалось синхронизировать Web Push MineShop:', error);
      }
    }, isVisible ? 250 : 0);
    onCleanup(() => window.clearTimeout(timer));
    // Track product images too: the first image is attached to local notifications.
    currentItems.forEach((item) => item.image);
  });

  // Visibility changes: show a local system notification when a standalone PWA
  // is backgrounded; close it again when the user returns to the app.
  onMount(() => {
    const onVisibility = () => {
      const isVisible = document.visibilityState !== 'hidden';
      setDocumentVisible(isVisible);
      if (!isVisible) {
        if (
          appMode() && permission() === 'granted' && hasItems() && !inCartFlow()
          && Date.now() >= snoozedUntil()
        ) {
          setVisible(false);
          void showSystemReminder();
          applySnooze(LATER_SNOOZE_MS);
        }
      } else {
        void closeSystemReminder();
      }
    };

    const syncPermission = () => setPermission(readPermission());
    const onFocus = () => {
      syncPermission();
      setDocumentVisible(true);
      if (readPermission() !== 'granted') return;
      const currentItems = cartStore.items;
      const currentCount = currentItems.reduce((sum, item) => sum + item.quantity, 0);
      const currentTotal = currentItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const snapshot = {
        cart: { hasItems: currentCount > 0, count: currentCount, total: currentTotal },
        inCartFlow: location.pathname === '/cart' || location.pathname.startsWith('/checkout'),
        appVisible: true,
        snoozedUntil: snoozedUntil(),
      };
      const retry = appMode() && currentCount > 0
        ? syncPushSubscription(snapshot)
        : syncExistingSubscription(snapshot);
      void retry.catch((error) => {
        console.warn('Не удалось повторно синхронизировать Web Push MineShop:', error);
      });
    };
    const syncAppMode = () => setAppMode(detectAppMode());

    const onStorage = (event) => {
      if (event.key === CART_STORAGE_KEY) cartActions.rehydrate();
      if (event.key === SNOOZE_KEY) setSnoozedUntil(Number(event.newValue) || 0);
    };

    const onServiceWorkerMessage = (event) => {
      const data = event.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'mineshop:navigate' && typeof data.url === 'string') {
        navigate(data.url);
      }
      if (data.type === 'mineshop:reminder-snooze' && Number.isFinite(data.duration)) {
        applySnooze(data.duration);
        setVisible(false);
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', onFocus);
    window.addEventListener('storage', onStorage);
    navigator.serviceWorker?.addEventListener('message', onServiceWorkerMessage);

    const mediaQueries = [
      '(display-mode: standalone)',
      '(display-mode: minimal-ui)',
      '(display-mode: window-controls-overlay)',
      '(display-mode: fullscreen)',
    ].map((query) => window.matchMedia?.(query)).filter(Boolean);
    mediaQueries.forEach((media) => media.addEventListener?.('change', syncAppMode));

    let permissionStatus;
    try {
      navigator.permissions?.query({ name: 'notifications' }).then((status) => {
        permissionStatus = status;
        status.onchange = syncPermission;
      }).catch(() => {});
    } catch {
      // The Permissions API is optional.
    }

    onCleanup(() => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('storage', onStorage);
      navigator.serviceWorker?.removeEventListener('message', onServiceWorkerMessage);
      mediaQueries.forEach((media) => media.removeEventListener?.('change', syncAppMode));
      if (permissionStatus) permissionStatus.onchange = null;
    });
  });

  // Android / desktop standalone PWA: request permission on the first add action
  // after a user gesture. iOS keeps the explicit button inside the reminder card.
  createEffect(() => {
    const has = hasItems();
    const was = previousHasItems;
    previousHasItems = has;
    if (was || !has || !appMode() || permission() !== 'default' || IS_IOS) return;
    if (typeof Notification === 'undefined') return;
    const activated = navigator.userActivation ? navigator.userActivation.hasBeenActive : true;
    if (!activated) return;
    Notification.requestPermission().then(setPermission).catch(() => {});
  });

  // If the user grants permission while the in-page reminder is visible,
  // upgrade it to a system notification on supported non-iOS devices.
  createEffect(() => {
    if (visible() && appMode() && permission() === 'granted' && !IS_IOS) {
      setVisible(false);
      void showSystemReminder();
      applySnooze(LATER_SNOOZE_MS);
    }
  });

  const confirm = () => {
    applySnooze(CONFIRM_SNOOZE_MS);
    setVisible(false);
    void closeSystemReminder();
    navigate('/cart');
  };

  const later = () => {
    applySnooze(LATER_SNOOZE_MS);
    setVisible(false);
    void closeSystemReminder();
  };

  const enablePush = async () => {
    if (typeof Notification === 'undefined') return;
    setRequesting(true);
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        const summary = {
          cart: { hasItems: hasItems(), count: count(), total: total() },
          inCartFlow: inCartFlow(),
          appVisible: document.visibilityState !== 'hidden',
          snoozedUntil: snoozedUntil(),
        };
        if (appMode() && hasItems()) await syncPushSubscription(summary);
        await showSystemReminder();
        const keepCard = IS_IOS && document.visibilityState === 'visible';
        if (!keepCard) {
          setVisible(false);
          applySnooze(LATER_SNOOZE_MS);
        }
      }
    } catch (error) {
      console.warn('Не удалось включить push-уведомления:', error);
    } finally {
      setRequesting(false);
    }
  };

  return {
    visible,
    appMode,
    permission,
    requesting,
    items,
    count,
    total,
    confirm,
    later,
    enablePush,
  };
}

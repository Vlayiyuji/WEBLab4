import { onCleanup, onMount, createSignal } from 'solid-js';

export function useScrollPosition() {
  const [y, setY] = createSignal(0);
  onMount(() => {
    const onScroll = () => setY(window.scrollY || window.pageYOffset);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    onCleanup(() => window.removeEventListener('scroll', onScroll));
  });
  return y;
}

export const CATALOG_SCROLL_KEY = 'mineshop-catalog-scroll';

export function saveCatalogScroll() {
  try {
    sessionStorage.setItem(CATALOG_SCROLL_KEY, String(window.scrollY || 0));
  } catch {
    // Session storage can be disabled by the browser; navigation still works.
  }
}

export function restoreCatalogScroll() {
  try {
    const raw = sessionStorage.getItem(CATALOG_SCROLL_KEY);
    if (raw == null) return;
    const top = Number(raw);
    requestAnimationFrame(() => window.scrollTo(0, Number.isFinite(top) ? top : 0));
  } catch {
    // Ignore storage access errors.
  }
}

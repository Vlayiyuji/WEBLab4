import { createEffect, createSignal, onCleanup } from 'solid-js';

/** Debounce for reactive Solid accessors, used by search autocomplete. */
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = createSignal(value());

  createEffect(() => {
    const current = value();
    const timer = window.setTimeout(() => setDebounced(current), delay);
    onCleanup(() => window.clearTimeout(timer));
  });

  return debounced;
}

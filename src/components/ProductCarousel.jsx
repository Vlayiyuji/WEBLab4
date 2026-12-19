import { createSignal, For, Show } from 'solid-js';
import { ChevronLeft, ChevronRight } from 'lucide-solid';

/** Solid-native product gallery with pagination, arrows and pointer swipe support. */
export function ProductCarousel(props) {
  const compact = () => Boolean(props.compact);
  const images = () => props.images || [];
  const [active, setActive] = createSignal(0);
  let pointerStart = null;

  const goTo = (index) => {
    const count = images().length;
    if (!count) return;
    setActive((index + count) % count);
  };
  const onPointerDown = (event) => {
    pointerStart = event.clientX;
  };
  const onPointerUp = (event) => {
    if (pointerStart == null) return;
    const dx = event.clientX - pointerStart;
    pointerStart = null;
    if (Math.abs(dx) > 40) goTo(active() + (dx < 0 ? 1 : -1));
  };

  return (
    <div class={`product-gallery relative overflow-hidden bg-stone-950 ${compact() ? 'product-gallery--card' : ''}`}>
      <div
        class={`relative overflow-hidden ${compact() ? 'h-44 sm:h-48' : 'h-[360px]'}`}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { pointerStart = null; }}
      >
        <Show when={images().length > 0} fallback={<div class="grid h-full place-items-center text-sm text-stone-500">Нет изображений</div>}>
          <div class="flex h-full w-full transition-transform duration-300 ease-out" style={{ transform: `translateX(-${active() * 100}%)` }}>
            <For each={images()}>{(src, index) => (
              <div class="h-full w-full shrink-0">
                <img src={src} alt={`${props.title}, вид ${index() + 1}`} loading="lazy" draggable="false" class="h-full w-full select-none object-contain p-3" />
              </div>
            )}</For>
          </div>
        </Show>
        <Show when={!compact() && images().length > 1}>
          <button type="button" class="absolute left-2 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-stone-900/80 text-stone-100 hover:bg-stone-800" onClick={() => goTo(active() - 1)} aria-label="Предыдущее изображение"><ChevronLeft class="h-5 w-5" /></button>
          <button type="button" class="absolute right-2 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-stone-900/80 text-stone-100 hover:bg-stone-800" onClick={() => goTo(active() + 1)} aria-label="Следующее изображение"><ChevronRight class="h-5 w-5" /></button>
        </Show>
        <Show when={images().length > 1}>
          <div class="absolute inset-x-0 bottom-2 z-10 flex justify-center gap-2" aria-label="Выбор изображения">
            <For each={images()}>{(_, index) => (
              <button type="button" class={`h-2.5 w-2.5 rounded-full transition ${active() === index() ? 'bg-emerald-400' : 'bg-stone-400/70'}`} aria-label={`Изображение ${index() + 1}`} aria-current={active() === index() ? 'true' : undefined} onClick={(event) => { event.stopPropagation(); goTo(index()); }} />
            )}</For>
          </div>
        </Show>
      </div>
    </div>
  );
}

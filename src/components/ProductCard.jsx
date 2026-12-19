import { createMemo, Show } from 'solid-js';
import { Heart, ShoppingCart, Star, Trash2 } from 'lucide-solid';
import { cartActions, cartStore } from '../store/cartStore.js';
import { favoritesActions, favoritesStore } from '../store/favoritesStore.js';
import { ProductCarousel } from './ProductCarousel.jsx';
import { saveCatalogScroll } from '../hooks/useScrollPosition.js';

const productHref = (id) => `/product/${id}`;
const openProductPage = (id) => {
  saveCatalogScroll();
  window.open(productHref(id), '_blank', 'noopener,noreferrer');
};

export function ProductCard(props) {
  let pointer = { x: 0, y: 0 };
  const inCart = createMemo(() => cartStore.items.some((item) => item.id === props.product.id));
  const isFavorite = createMemo(() => favoritesStore.items.some((item) => item.id === props.product.id));
  const cardIndex = () => typeof props.index === 'function' ? props.index() : (props.index || 0);

  const handleCardClick = (event) => {
    if (event.target.closest('.product-card__actions, .product-gallery button')) return;
    const dx = Math.abs(event.clientX - pointer.x);
    const dy = Math.abs(event.clientY - pointer.y);
    if (dx > 10 || dy > 10) return;
    openProductPage(props.product.id);
  };

  return (
    <article
      class="product-card group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-stone-800 bg-stone-900 shadow-lg animate-fadeIn"
      style={{ 'animation-delay': `${(cardIndex() % 10) * 40}ms` }}
      onPointerDown={(event) => { pointer = { x: event.clientX, y: event.clientY }; }}
      onClick={handleCardClick}
    >
      <div class="product-card__media relative">
        <ProductCarousel compact images={props.product.images} title={props.product.title} />
        <button type="button" class={`absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full border border-stone-700/80 bg-stone-950/85 text-stone-200 shadow-lg backdrop-blur transition hover:scale-110 hover:border-pink-400 ${isFavorite() ? '!text-pink-400' : ''}`} aria-label={isFavorite() ? 'Убрать из избранного' : 'Добавить в избранное'} aria-pressed={isFavorite()} title={isFavorite() ? 'Убрать из избранного' : 'В избранное'} onClick={(event) => { event.stopPropagation(); favoritesActions.toggle(props.product); }}><Heart class={`h-5 w-5 ${isFavorite() ? 'fill-current' : ''}`} /></button>
        <p class="product-card__preview pointer-events-none absolute inset-x-0 bottom-1 z-10 hidden bg-stone-950/90 p-3 text-sm text-stone-200 opacity-0 transition group-hover:opacity-100 md:block">{props.product.description}</p>
      </div>
      <div class="product-card__body flex flex-1 flex-col gap-2 p-4">
        <p class="product-card__category text-xs uppercase tracking-wide text-emerald-400">{props.product.category}</p>
        <h3 class="product-card__title text-base font-semibold">
          <a href={productHref(props.product.id)} target="_blank" rel="noopener noreferrer" class="hover:text-emerald-300" onClick={(event) => event.stopPropagation()}>{props.product.title}</a>
        </h3>
        <div class="product-card__meta mt-auto flex items-center justify-between">
          <span class="product-card__price text-lg font-bold text-amber-300">{props.product.price} ₽</span>
          <span class="product-card__rating inline-flex items-center gap-1 text-sm text-stone-400"><Star class="h-4 w-4 fill-amber-400 text-amber-400" />{props.product.rating}</span>
        </div>
        <div class="product-card__actions flex flex-col gap-2">
          <button type="button" class="product-card__cart inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-3 py-2 text-sm font-semibold text-stone-950 transition hover:scale-105 hover:bg-emerald-400 active:scale-95" onClick={(event) => { event.stopPropagation(); cartActions.addItem(props.product); }}><ShoppingCart class="h-4 w-4" />В корзину</button>
          <Show when={inCart()}>
            <button type="button" class="product-card__remove inline-flex items-center justify-center gap-2 rounded-xl border border-red-800 px-3 py-2 text-sm font-semibold text-red-300 transition hover:scale-105 hover:bg-red-950 active:scale-95" onClick={(event) => { event.stopPropagation(); cartActions.removeItem(props.product.id); }}><Trash2 class="h-4 w-4" />Удалить из корзины</button>
          </Show>
        </div>
      </div>
    </article>
  );
}

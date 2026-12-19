import { A, useNavigate, useParams } from '@solidjs/router';
import { createMemo, Show } from 'solid-js';
import { ArrowLeft, Heart, ShoppingCart, Star, Trash2 } from 'lucide-solid';
import { getProductById } from '../data/mockProducts.js';
import { cartActions, cartStore } from '../store/cartStore.js';
import { favoritesActions, favoritesStore } from '../store/favoritesStore.js';
import { ProductCarousel } from '../components/ProductCarousel.jsx';

export function Product() {
  const params = useParams();
  const navigate = useNavigate();
  const product = createMemo(() => getProductById(params.id));
  const inCart = createMemo(() => product() ? cartStore.items.some((item) => item.id === product().id) : false);
  const isFavorite = createMemo(() => product() ? favoritesStore.items.some((item) => item.id === product().id) : false);
  const goBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate('/catalog');
  };

  return (
    <Show when={product()} fallback={
      <div class="mx-auto max-w-3xl px-4 py-16">
        <p>Товар не найден.</p>
        <A href="/catalog" class="mt-4 inline-block text-emerald-400">В каталог</A>
      </div>
    }>
      <article class="product-page mx-auto max-w-6xl px-4 py-8">
        <nav class="product-page__crumbs mb-4 text-sm text-stone-400" aria-label="Хлебные крошки">
          <A class="hover:text-emerald-300" href="/">Главная</A><span> &gt; </span>
          <A class="hover:text-emerald-300" href={`/catalog?category=${encodeURIComponent(product().category)}`}>{product().category}</A><span> &gt; </span>
          <span class="text-stone-200">{product().title}</span>
        </nav>
        <button type="button" class="product-page__back mb-6 inline-flex items-center gap-2 rounded-lg border border-stone-700 px-3 py-2 text-sm hover:border-emerald-400 hover:text-emerald-300 active:scale-95" onClick={goBack}><ArrowLeft class="h-4 w-4" />Назад</button>
        <div class="grid gap-8 lg:grid-cols-2">
          <div class="overflow-hidden rounded-2xl border border-stone-800 bg-stone-900"><ProductCarousel images={product().images} title={product().title} /></div>
          <div>
            <p class="text-sm uppercase tracking-wide text-emerald-400">{product().category}</p>
            <h1 class="mt-2 text-3xl font-bold">{product().title}</h1>
            <p class="mt-3 inline-flex items-center gap-1 text-stone-300"><Star class="h-4 w-4 fill-amber-400 text-amber-400" />{product().rating} · популярность {product().popularity}</p>
            <p class="mt-4 text-stone-300">{product().description}</p>
            <p class="mt-6 text-3xl font-bold text-amber-300">{product().price} ₽</p>
            <div class="mt-6 flex flex-wrap gap-3">
              <button type="button" class="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-stone-950 transition hover:scale-105 hover:bg-emerald-400 active:scale-95" onClick={() => cartActions.addItem(product())}><ShoppingCart class="h-5 w-5" />Добавить в корзину</button>
              <button type="button" class={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 font-semibold transition hover:scale-105 active:scale-95 ${isFavorite() ? 'border-pink-500 bg-pink-950/40 text-pink-300' : 'border-stone-700 text-stone-200 hover:border-pink-400 hover:text-pink-300'}`} aria-pressed={isFavorite()} onClick={() => favoritesActions.toggle(product())}><Heart class={`h-5 w-5 ${isFavorite() ? 'fill-current' : ''}`} />{isFavorite() ? 'В избранном' : 'В избранное'}</button>
              <Show when={inCart()}><button type="button" class="inline-flex items-center gap-2 rounded-xl border border-red-800 px-5 py-3 font-semibold text-red-300 transition hover:scale-105 hover:bg-red-950 active:scale-95" onClick={() => cartActions.removeItem(product().id)}><Trash2 class="h-5 w-5" />Удалить из корзины</button></Show>
            </div>
          </div>
        </div>
      </article>
    </Show>
  );
}

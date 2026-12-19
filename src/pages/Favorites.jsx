import { A } from '@solidjs/router';
import { For, Show } from 'solid-js';
import { Heart, ShoppingCart, Trash2 } from 'lucide-solid';
import { ProductCard } from '../components/ProductCard.jsx';
import { favoritesActions, favoritesStore } from '../store/favoritesStore.js';
import { cartActions } from '../store/cartStore.js';

export function Favorites() {
  const addAllToCart = () => cartActions.addItems(favoritesStore.items);

  return (
    <section class="favorites-page mx-auto max-w-7xl px-4 py-8">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="mb-2 inline-flex items-center gap-2 text-sm text-pink-300"><Heart class="h-4 w-4 fill-current" />Ваш список</p>
          <h1 class="text-2xl font-bold">Избранное</h1>
          <p class="mt-1 text-sm text-stone-400">{favoritesStore.items.length ? `Сохранено товаров: ${favoritesStore.items.length}` : 'Здесь будут товары, которые вы отметили сердечком.'}</p>
        </div>
        <Show when={favoritesStore.items.length > 0}>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-stone-950 transition hover:bg-emerald-400" onClick={addAllToCart}><ShoppingCart class="h-4 w-4" />Добавить всё в корзину</button>
            <button type="button" class="inline-flex items-center gap-2 rounded-xl border border-red-800 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-950" onClick={favoritesActions.clear}><Trash2 class="h-4 w-4" />Очистить</button>
          </div>
        </Show>
      </div>

      <Show when={favoritesStore.items.length > 0} fallback={
        <div class="rounded-2xl border border-dashed border-stone-700 bg-stone-900/50 px-6 py-14 text-center">
          <Heart class="mx-auto h-12 w-12 text-stone-600" />
          <h2 class="mt-4 text-lg font-semibold">Пока ничего не добавлено</h2>
          <p class="mx-auto mt-2 max-w-md text-sm text-stone-400">Нажмите на сердечко в карточке товара, чтобы сохранить его здесь. Список останется после перезагрузки страницы.</p>
          <A href="/catalog" class="mt-6 inline-flex rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-stone-950 transition hover:bg-emerald-400">Перейти в каталог</A>
        </div>
      }>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <For each={favoritesStore.items}>{(product, index) => <ProductCard product={product} index={index} />}</For>
        </div>
      </Show>
    </section>
  );
}

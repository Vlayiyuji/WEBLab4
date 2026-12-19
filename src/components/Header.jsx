import { A } from '@solidjs/router';
import { createMemo, Show } from 'solid-js';
import { Heart, ShoppingBag } from 'lucide-solid';
import { SearchBox } from './SearchBox.jsx';
import { cartStore } from '../store/cartStore.js';
import { favoritesStore } from '../store/favoritesStore.js';

export function Header() {
  const count = createMemo(() => cartStore.items.reduce((sum, item) => sum + item.quantity, 0));
  const favoriteCount = createMemo(() => favoritesStore.items.length);
  const navClass = 'rounded-lg px-3 py-2 text-sm font-medium transition text-stone-200 hover:bg-stone-800 hover:text-emerald-300';
  return (
    <header class="site-header sticky top-0 z-40 border-b border-stone-800 bg-stone-950/95 backdrop-blur">
      <div class="site-header__inner mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <A href="/" class="site-header__logo flex shrink-0 items-center gap-2 hover:opacity-90 active:scale-95">
          <span class="grid h-9 w-9 place-items-center rounded-lg bg-emerald-500 font-pixel text-[10px] text-stone-950">M</span>
          <span class="font-pixel text-[11px] leading-tight text-emerald-400">MineShop</span>
        </A>
        <nav class="site-header__nav hidden items-center gap-1 xl:flex" aria-label="Основное меню">
          <A href="/catalog" class={navClass} activeClass="!text-emerald-400">Каталог</A>
          <A href="/about" class={navClass} activeClass="!text-emerald-400">О нас</A>
        </nav>
        <div class="site-header__search min-w-0 flex-1"><SearchBox /></div>
        <div class="flex shrink-0 items-center gap-2">
          <A href="/favorites" class="relative grid h-10 w-10 place-items-center rounded-xl border border-stone-700 text-stone-200 transition hover:border-pink-400 hover:text-pink-300" aria-label="Избранное">
            <Heart class="h-5 w-5" />
            <Show when={favoriteCount() > 0}><span class="absolute -right-1 -top-1 min-w-5 rounded-full bg-pink-500 px-1 text-center text-xs font-bold text-white">{favoriteCount()}</span></Show>
          </A>
          <A href="/cart" class="site-header__cart relative grid h-10 w-10 place-items-center rounded-xl border border-stone-700 text-stone-200 transition hover:border-emerald-400 hover:text-emerald-300 active:scale-95" aria-label="Корзина">
            <ShoppingBag class="h-5 w-5" />
            <Show when={count() > 0}><span class="site-header__badge absolute -right-1 -top-1 min-w-5 rounded-full bg-emerald-500 px-1 text-center text-xs font-bold text-stone-950">{count()}</span></Show>
          </A>
        </div>
      </div>
    </header>
  );
}

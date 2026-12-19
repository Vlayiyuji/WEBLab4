import { A } from '@solidjs/router';
import { Heart, Home, Info, LayoutGrid, ShoppingBag } from 'lucide-solid';
import { Show } from 'solid-js';
import { cartStore } from '../store/cartStore.js';
import { favoritesStore } from '../store/favoritesStore.js';

export function BottomNav() {
  const itemClass = 'relative flex flex-1 flex-col items-center gap-1 py-2 text-[10px] text-stone-400';
  return (
    <nav class="bottom-nav fixed bottom-0 left-0 right-0 z-40 flex border-t border-stone-800 bg-stone-950 md:hidden" aria-label="Мобильная навигация">
      <A href="/" end class={itemClass} activeClass="!text-emerald-400"><Home class="h-5 w-5" />Главная</A>
      <A href="/catalog" class={itemClass} activeClass="!text-emerald-400"><LayoutGrid class="h-5 w-5" />Каталог</A>
      <A href="/favorites" class={itemClass} activeClass="!text-pink-300"><Heart class="h-5 w-5" /><Show when={favoritesStore.items.length > 0}><span class="absolute right-[calc(50%-15px)] top-1 h-2 w-2 rounded-full bg-pink-400" /></Show>Избранное</A>
      <A href="/cart" class={itemClass} activeClass="!text-emerald-400"><ShoppingBag class="h-5 w-5" /><Show when={cartStore.items.length > 0}><span class="absolute right-[calc(50%-15px)] top-1 h-2 w-2 rounded-full bg-emerald-400" /></Show>Корзина</A>
      <A href="/about" class={itemClass} activeClass="!text-emerald-400"><Info class="h-5 w-5" />О нас</A>
    </nav>
  );
}

import { A } from '@solidjs/router';
import { For } from 'solid-js';
import { ProductCard } from '../components/ProductCard.jsx';
import { mockProducts } from '../data/mockProducts.js';
import { useScrollPosition } from '../hooks/useScrollPosition.js';

export function Home() {
  const y = useScrollPosition();
  const featured = mockProducts.filter((item) => !item.id.includes('-v')).slice(0, 8);
  return (
    <div class="home">
      <section class="home-banner relative min-h-[52vh] overflow-hidden">
        <div class="home-banner__bg absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,#065f46,transparent_40%),radial-gradient(circle_at_80%_0%,#1e3a8a,transparent_35%),#0c0a09]" style={{ transform: `translateY(${y() * 0.35}px)` }} />
        <div class="home-banner__content relative z-10 mx-auto flex min-h-[52vh] max-w-7xl flex-col justify-center px-4 py-16">
          <p class="mb-3 text-sm uppercase tracking-[0.2em] text-emerald-400">Мы открыты 24/7</p>
          <h1 class="max-w-2xl font-pixel text-xl leading-relaxed text-white sm:text-3xl">MineShop</h1>
          <p class="mt-4 max-w-xl text-stone-300">Блоки, руда, броня и редкости Minecraft.</p>
          <A href="/catalog" class="mt-8 inline-flex w-fit rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-stone-950 transition hover:scale-105 hover:bg-emerald-400 active:scale-95">В каталог</A>
        </div>
      </section>
      <section class="mx-auto max-w-7xl px-4 py-12">
        <h2 class="mb-6 text-2xl font-bold">Популярное</h2>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <For each={featured}>{(product, index) => <ProductCard product={product} index={index} />}</For>
        </div>
      </section>
    </div>
  );
}

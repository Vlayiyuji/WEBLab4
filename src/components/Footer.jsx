import { A } from '@solidjs/router';
import { Mail, MapPin, Phone } from 'lucide-solid';

export function Footer() {
  return (
    <footer class="site-footer mt-auto border-t border-stone-800 bg-stone-950 pb-20 md:pb-0">
      <div class="site-footer__inner mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3">
        <section>
          <h2 class="font-pixel text-[10px] text-emerald-400">MineShop</h2>
          <p class="mt-3 text-sm text-stone-400">Магазин блоков и предметов Minecraft.</p>
          <p class="mt-2 text-sm text-stone-500">by Vladislav. 2026.</p>
        </section>
        <nav class="site-footer__nav flex flex-col gap-2 text-sm" aria-label="Подвал">
          <A class="hover:text-emerald-300" href="/catalog">Каталог</A>
          <A class="hover:text-emerald-300" href="/favorites">Избранное</A>
          <A class="hover:text-emerald-300" href="/cart">Корзина</A>
          <A class="hover:text-emerald-300" href="/about">О нас</A>
        </nav>
        <address class="site-footer__contacts not-italic text-sm text-stone-300">
          <p class="mb-2 flex items-center gap-2"><Phone class="h-4 w-4 text-emerald-400" />+7 (963) 217-09-54</p>
          <p class="mb-2 flex items-center gap-2"><Mail class="h-4 w-4 text-emerald-400" />shop@mineshop.ru</p>
          <p class="flex items-center gap-2"><MapPin class="h-4 w-4 text-emerald-400" />г. Москва, ул. Ленина д. 4</p>
        </address>
      </div>
    </footer>
  );
}

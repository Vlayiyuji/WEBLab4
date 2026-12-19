import { A, useNavigate } from '@solidjs/router';
import { createMemo, For, Show } from 'solid-js';
import { ArrowLeft, Minus, Plus, Trash2 } from 'lucide-solid';
import { cartActions, cartStore } from '../store/cartStore.js';

export function Cart() {
  const navigate = useNavigate();
  const total = createMemo(() => cartStore.items.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const goBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate('/catalog');
  };

  return (
    <Show when={cartStore.items.length > 0} fallback={
      <section class="cart cart--empty mx-auto max-w-xl px-4 py-16 text-center">
        <button type="button" class="mb-6 inline-flex items-center gap-2 rounded-lg border border-stone-700 px-3 py-2 text-sm hover:border-emerald-400 hover:text-emerald-300 active:scale-95" onClick={goBack}><ArrowLeft class="h-4 w-4" />Назад</button>
        <h1 class="text-2xl font-bold">Корзина пуста</h1>
        <p class="mt-3 text-stone-400">Самое время cделать покупки, загляните в каталог!</p>
        <A href="/catalog" class="mt-6 inline-flex rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-stone-950 transition hover:scale-105 hover:bg-emerald-400 active:scale-95">Перейти в каталог</A>
      </section>
    }>
      <section class="cart mx-auto max-w-4xl px-4 py-8">
        <button type="button" class="mb-6 inline-flex items-center gap-2 rounded-lg border border-stone-700 px-3 py-2 text-sm hover:border-emerald-400 hover:text-emerald-300 active:scale-95" onClick={goBack}><ArrowLeft class="h-4 w-4" />Назад</button>
        <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 class="text-2xl font-bold">Корзина</h1>
          <button type="button" class="inline-flex items-center gap-2 rounded-xl border border-red-800 px-4 py-2 text-sm font-semibold text-red-300 transition hover:scale-105 hover:bg-red-950 active:scale-95" onClick={cartActions.clearCart}><Trash2 class="h-4 w-4" />Очистить всю корзину</button>
        </div>
        <ul class="space-y-4">
          <For each={cartStore.items}>{(item) => (
            <li class="cart__item flex flex-col gap-3 rounded-2xl border border-stone-800 bg-stone-900 p-4 sm:flex-row sm:items-center">
              <img src={item.image} alt={item.title} class="h-20 w-20 rounded-xl bg-stone-950 object-contain p-1" />
              <div class="flex-1">
                <a href={`/product/${item.id}`} target="_blank" rel="noopener noreferrer" class="font-semibold hover:text-emerald-300">{item.title}</a>
                <p class="text-sm text-amber-300">{item.price} ₽</p>
              </div>
              <div class="flex items-center gap-2">
                <button type="button" class="grid h-8 w-8 place-items-center rounded-lg border border-stone-700 hover:border-emerald-400 active:scale-95" aria-label="Уменьшить количество" onClick={() => cartActions.changeQty(item.id, -1)}><Minus class="h-4 w-4" /></button>
                <span class="w-8 text-center">{item.quantity}</span>
                <button type="button" class="grid h-8 w-8 place-items-center rounded-lg border border-stone-700 hover:border-emerald-400 active:scale-95" aria-label="Увеличить количество" onClick={() => cartActions.changeQty(item.id, 1)}><Plus class="h-4 w-4" /></button>
                <button type="button" class="ml-2 grid h-8 w-8 place-items-center rounded-lg text-red-400 hover:bg-red-950 active:scale-95" aria-label="Удалить товар" onClick={() => cartActions.removeItem(item.id)}><Trash2 class="h-4 w-4" /></button>
              </div>
            </li>
          )}</For>
        </ul>
        <div class="cart__summary mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p class="text-xl font-bold">Итого: <span class="text-amber-300">{total()} ₽</span></p>
          <A href="/checkout" class="rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-stone-950 transition hover:scale-105 hover:bg-emerald-400 active:scale-95">Оформить заказ</A>
        </div>
      </section>
    </Show>
  );
}

import { createSignal, Show } from "solid-js";
import { A, Navigate } from "@solidjs/router";
import { cartActions, cartStore } from "../store/cartStore.js";

export function Checkout() {
  const [done, setDone] = createSignal(false);
  const [form, setForm] = createSignal({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const onChange = (event) =>
    setForm((prev) => ({
      ...prev,
      [event.currentTarget.name]: event.currentTarget.value,
    }));

  return (
    <Show
      when={done() || cartStore.items.length > 0}
      fallback={<Navigate href="/cart" />}
    >
      <Show
        when={done()}
        fallback={
          <section class="checkout mx-auto max-w-lg px-4 py-8">
            <h1 class="mb-6 text-2xl font-bold">Оформление заказа</h1>
            <form
              class="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                setDone(true); // Сначала говорим, что всё готово (условие done() || ... станет true)
                cartActions.clearCart(); // Потом чистим корзину (условие всё ещё true, потому что done() true)
              }}
            >
              <label class="block text-sm">
                Имя
                <input
                  required
                  name="name"
                  value={form().name}
                  onInput={onChange}
                  class="mt-1 w-full rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 outline-none focus:border-emerald-400"
                />
              </label>
              <label class="block text-sm">
                Email
                <input
                  required
                  type="email"
                  name="email"
                  value={form().email}
                  onInput={onChange}
                  class="mt-1 w-full rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 outline-none focus:border-emerald-400"
                />
              </label>
              <label class="block text-sm">
                Телефон
                <input
                  required
                  type="tel"
                  name="phone"
                  value={form().phone}
                  onInput={onChange}
                  class="mt-1 w-full rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 outline-none focus:border-emerald-400"
                />
              </label>
              <label class="block text-sm">
                Адрес
                <textarea
                  required
                  name="address"
                  value={form().address}
                  onInput={onChange}
                  rows="3"
                  class="mt-1 w-full rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 outline-none focus:border-emerald-400"
                />
              </label>
              <button
                type="submit"
                class="w-full rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-stone-950 transition hover:scale-105 hover:bg-emerald-400 active:scale-95"
              >
                Подтвердить заказ
              </button>
            </form>
          </section>
        }
      >
        <section class="checkout-success mx-auto max-w-lg px-4 py-16 text-center">
          <h1 class="text-2xl font-bold text-emerald-400">Заказ принят!</h1>
          <p class="mt-3 text-stone-300">
            Номер заказа придёт на {form().email}.
          </p>
          <A
            href="/catalog"
            class="mt-6 inline-flex rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-stone-950 transition hover:scale-105 hover:bg-emerald-400 active:scale-95"
          >
            Назад в каталог
          </A>
        </section>
      </Show>
    </Show>
  );
}

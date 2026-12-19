import { createEffect, For, onCleanup, Show } from 'solid-js';
import { Bell, BellOff, ShoppingCart } from 'lucide-solid';
import { REMINDER_TITLE, pluralItems, useCartReminder } from '../hooks/useCartReminder.js';

export function CartReminder() {
  const reminder = useCartReminder();
  let cardRef;
  let restoreFocusTarget = null;

  createEffect(() => {
    if (!reminder.visible()) return;
    restoreFocusTarget = document.activeElement;
    requestAnimationFrame(() => cardRef?.focus({ preventScroll: true }));

    const onKeyDown = (event) => {
      if (event.key === 'Escape') reminder.later();
    };
    document.addEventListener('keydown', onKeyDown);
    onCleanup(() => {
      document.removeEventListener('keydown', onKeyDown);
      const target = restoreFocusTarget;
      if (target && document.contains(target) && typeof target.focus === 'function') {
        target.focus({ preventScroll: true });
      }
    });
  });

  const preview = () => reminder.items().slice(0, 3);
  const extra = () => Math.max(0, reminder.items().length - preview().length);

  return (
    <Show when={reminder.visible()}>
      <aside
        ref={cardRef}
        tabIndex={-1}
        role="alertdialog"
        aria-modal="false"
        aria-labelledby="cart-reminder-title"
        aria-describedby="cart-reminder-desc"
        class="cart-reminder"
      >
        <div class="cart-reminder__head">
          <span class="cart-reminder__icon" aria-hidden="true">
            <ShoppingCart class="h-5 w-5" />
            <b class="cart-reminder__count">{reminder.count()}</b>
          </span>
          <h2 id="cart-reminder-title" class="cart-reminder__title font-pixel">{REMINDER_TITLE}</h2>
        </div>

        <div class="cart-reminder__items" aria-hidden="true">
          <For each={preview()}>{(item) => (
            <img src={item.image} alt="" class="cart-reminder__thumb" loading="lazy" />
          )}</For>
          <Show when={extra() > 0}><span class="cart-reminder__more">+{extra()}</span></Show>
        </div>

        <p id="cart-reminder-desc" class="cart-reminder__desc">
          В корзине {reminder.count()} {pluralItems(reminder.count())} на{' '}
          <b>{reminder.total().toLocaleString('ru-RU')} ₽</b>. Оформите заказ, пока товары в наличии.
        </p>

        <div class="cart-reminder__actions">
          <button type="button" class="cart-reminder__confirm" onClick={reminder.confirm}>Конечно</button>
          <button type="button" class="cart-reminder__later" onClick={reminder.later}>Позже</button>
        </div>

        <Show when={reminder.appMode() && reminder.permission() === 'default'}>
          <button type="button" class="cart-reminder__enable" onClick={reminder.enablePush} disabled={reminder.requesting()}>
            <Bell class="h-4 w-4" />
            {reminder.requesting() ? 'Включаем…' : 'Включить push-уведомления'}
          </button>
        </Show>

        <Show when={reminder.appMode() && reminder.permission() === 'denied'}>
          <p class="cart-reminder__denied">
            <BellOff class="h-3.5 w-3.5 shrink-0" />
            Push заблокирован — разрешите уведомления в настройках устройства.
          </p>
        </Show>
      </aside>
    </Show>
  );
}

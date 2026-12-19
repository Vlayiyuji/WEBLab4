import { createSignal, For, Show } from 'solid-js';
import { Send, X } from 'lucide-solid';

const REPLIES = [
  { keys: ['доставка'], text: 'Доставка эндер-сундуком по всем биомам: 1–3 игровых дня. Самовывоз — у спавна.' },
  { keys: ['оплата'], text: 'Принимаем изумруды, алмазы и обычные карты. Оплата при оформлении заказа.' },
  { keys: ['возврат'], text: 'Вернуть предмет можно за 14 дней, если он не зачарован и в исходном стаке.' },
  { keys: ['контакт'], text: 'Пишите на shop@mineshop.ru или звоните +7 (963) 217-09-54. Адрес: г. Москва, ул. Ленина д. 4.' },
];

function replyTo(text) {
  const lower = text.toLowerCase();
  const found = REPLIES.find((item) => item.keys.some((key) => lower.includes(key)));
  return found?.text ?? 'Я понимаю слова: доставка, оплата, возврат, контакты. Спросите одно из них!';
}

export function ChatBot(props) {
  const [input, setInput] = createSignal('');
  const [messages, setMessages] = createSignal([
    { from: 'bot', text: 'Привет! Я бот MineShop. Спросите про доставку, оплату, возврат или контакты.' },
  ]);

  const send = () => {
    const text = input().trim();
    if (!text) return;
    setMessages((prev) => [...prev, { from: 'user', text }, { from: 'bot', text: replyTo(text) }]);
    setInput('');
  };

  return (
    <Show when={props.open}>
      <div class="chat-bot__overlay fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" onClick={props.onClose}>
        <section class="chat-bot flex h-[min(520px,80vh)] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-stone-700 bg-stone-900 shadow-2xl animate-slideIn" onClick={(event) => event.stopPropagation()} aria-label="Чат поддержки">
          <header class="flex items-center justify-between border-b border-stone-800 px-4 py-3">
            <h2 class="text-sm font-semibold">Помощник MineShop</h2>
            <button type="button" class="rounded-lg p-1 hover:bg-stone-800" aria-label="Закрыть чат" onClick={props.onClose}><X class="h-5 w-5" /></button>
          </header>
          <div class="chat-bot__messages flex-1 space-y-2 overflow-y-auto p-4">
            <For each={messages()}>{(msg, index) => (
              <p class={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${msg.from === 'bot' ? 'bg-stone-800 text-stone-100' : 'ml-auto bg-emerald-500 text-stone-950'}`}>
                {msg.text}
              </p>
            )}</For>
          </div>
          <form class="flex gap-2 border-t border-stone-800 p-3" onSubmit={(event) => { event.preventDefault(); send(); }}>
            <input value={input()} onInput={(event) => setInput(event.currentTarget.value)} class="flex-1 rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm outline-none focus:border-emerald-400" placeholder="Напишите вопрос…" aria-label="Сообщение боту" />
            <button type="submit" class="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500 text-stone-950 hover:bg-emerald-400 active:scale-95" aria-label="Отправить"><Send class="h-4 w-4" /></button>
          </form>
        </section>
      </div>
    </Show>
  );
}

import { createSignal, Show } from 'solid-js';
import { ArrowUp, HelpCircle } from 'lucide-solid';
import { useScrollPosition } from '../hooks/useScrollPosition.js';
import { ChatBot } from './ChatBot.jsx';

export function FloatingActions() {
  const y = useScrollPosition();
  const [chatOpen, setChatOpen] = createSignal(false);
  return (
    <>
      <div class="floating-actions fixed bottom-24 right-4 z-30 flex flex-col-reverse items-center gap-3 md:bottom-8">
        <button type="button" class="chat-bot__toggle grid h-12 w-12 place-items-center rounded-full bg-amber-400 text-stone-950 shadow-lg transition hover:scale-110 hover:bg-amber-300 active:scale-95" aria-label="Открыть чат помощи" onClick={() => setChatOpen(true)}><HelpCircle class="h-6 w-6" /></button>
        <Show when={y() > 300}>
          <button type="button" class="scroll-top grid h-11 w-11 place-items-center rounded-full bg-emerald-500 text-stone-950 shadow-lg transition hover:scale-110 hover:bg-emerald-400 active:scale-95" aria-label="Наверх" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><ArrowUp class="h-5 w-5" /></button>
        </Show>
      </div>
      <ChatBot open={chatOpen()} onClose={() => setChatOpen(false)} />
    </>
  );
}

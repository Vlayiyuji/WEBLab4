import { createMemo, createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { Search, X } from 'lucide-solid';
import { useDebounce } from '../hooks/useDebounce.js';
import { searchActions, searchStore } from '../store/searchStore.js';
import { mockProducts } from '../data/mockProducts.js';

export function SearchBox() {
  const navigate = useNavigate();
  let wrapRef;
  const [open, setOpen] = createSignal(false);
  const debounced = useDebounce(() => searchStore.query, 300);
  const suggestions = createMemo(() => {
    const q = debounced().trim().toLowerCase();
    if (q.length < 2) return [];
    const seen = new Set();
    return mockProducts.filter((item) => {
      const match = item.title.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
      if (!match || seen.has(item.title)) return false;
      seen.add(item.title);
      return true;
    }).slice(0, 6);
  });

  onMount(() => {
    const onDoc = (event) => {
      if (!wrapRef?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    onCleanup(() => document.removeEventListener('mousedown', onDoc));
  });

  const runSearch = (value) => {
    const next = value.trim();
    searchActions.setQuery(next);
    searchActions.addToHistory(next);
    setOpen(false);
    navigate(`/catalog?q=${encodeURIComponent(next)}`);
  };

  const showHistory = () => open() && searchStore.query.trim().length < 2 && searchStore.history.length > 0;
  const showSuggest = () => open() && suggestions().length > 0;

  return (
    <div ref={wrapRef} class="search-box relative w-full max-w-md">
      <label class="search-box__field flex items-center gap-2 rounded-xl border border-stone-700 bg-stone-900 px-3 py-2">
        <Search class="h-4 w-4 shrink-0 text-stone-400" />
        <input type="search" value={searchStore.query} onInput={(event) => { searchActions.setQuery(event.currentTarget.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={(event) => { if (event.key === 'Enter') runSearch(searchStore.query); }} placeholder="Поиск блоков и предметов…" class="search-box__input w-full bg-transparent text-sm outline-none placeholder:text-stone-500" aria-label="Поиск по каталогу" />
      </label>
      <Show when={showHistory() || showSuggest()}>
        <div class="search-box__dropdown absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-stone-700 bg-stone-900 shadow-2xl animate-slideIn">
          <Show when={showSuggest()}>
            <ul class="search-box__suggest py-1">
              <For each={suggestions()}>{(item) => (
                <li>
                  <button type="button" class="flex w-full px-3 py-2 text-left text-sm hover:bg-stone-800" onClick={() => { searchActions.addToHistory(item.title); searchActions.setQuery(item.title); setOpen(false); window.open(`/product/${item.id}`, '_blank', 'noopener,noreferrer'); }}>
                    {item.title}<span class="ml-auto text-xs text-stone-500">{item.category}</span>
                  </button>
                </li>
              )}</For>
            </ul>
          </Show>
          <Show when={showHistory()}>
            <div class="search-box__history">
              <p class="px-3 pt-2 text-xs uppercase tracking-wide text-stone-500">История</p>
              <ul>
                <For each={searchStore.history}>{(item) => (
                  <li class="flex items-center hover:bg-stone-800">
                    <button type="button" class="flex-1 px-3 py-2 text-left text-sm" onClick={() => runSearch(item)}>{item}</button>
                    <button type="button" class="px-3 py-2 text-stone-400 hover:text-red-400" aria-label={`Удалить запрос ${item}`} onClick={() => searchActions.removeFromHistory(item)}><X class="h-4 w-4" /></button>
                  </li>
                )}</For>
              </ul>
              <button type="button" class="w-full border-t border-stone-800 px-3 py-2 text-sm text-stone-400 hover:bg-stone-800 hover:text-red-300" onClick={searchActions.clearHistory}>Очистить всю историю</button>
            </div>
          </Show>
        </div>
      </Show>
    </div>
  );
}

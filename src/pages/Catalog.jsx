import { createEffect, createMemo, createSignal, For, Show } from 'solid-js';
import { useLocation } from '@solidjs/router';
import { LayoutGrid } from 'lucide-solid';
import { ProductCard } from '../components/ProductCard.jsx';
import { CATEGORIES, mockProducts } from '../data/mockProducts.js';
import { filterActions, filterStore } from '../store/filterStore.js';
import { searchStore } from '../store/searchStore.js';
import { restoreCatalogScroll } from '../hooks/useScrollPosition.js';

const PAGE_X = 8;

function sortProducts(list, sort) {
  const copy = [...list];
  if (sort === 'price-asc') copy.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') copy.sort((a, b) => b.price - a.price);
  if (sort === 'rating') copy.sort((a, b) => b.rating - a.rating);
  if (sort === 'popularity') copy.sort((a, b) => b.popularity - a.popularity);
  return copy;
}

export function Catalog() {
  const location = useLocation();
  const queryParams = createMemo(() => new URLSearchParams(location.search));
  const query = createMemo(() => queryParams().get('q') || searchStore.query || '');
  const categoryParam = createMemo(() => queryParams().get('category') || '');
  const [visible, setVisible] = createSignal(PAGE_X);

  const filtered = createMemo(() => {
    const q = query().trim().toLowerCase();
    return sortProducts(mockProducts.filter((item) => {
      const byCat = filterStore.categories.length === 0 || filterStore.categories.includes(item.category);
      const byQuery = !q || item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
      return byCat && byQuery;
    }), filterStore.sort);
  });

  createEffect(() => {
    const category = categoryParam();
    if (category) filterActions.setCategories([category]);
  });
  createEffect(() => {
    // Reset 
    // Reset the paging window whenever the selected query or filters change.
    filterStore.categories.join('|');
    filterStore.sort;
    query();
    setVisible(PAGE_X);
  });

  const shown = createMemo(() => filtered().slice(0, visible()));
  const canMore = createMemo(() => visible() < filtered().length);
  const gridClass = createMemo(() => filterStore.columns === 5
    ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5'
    : 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4');

  // Restore a previously saved catalog position when the user returns to this page.
  createEffect(() => {
    if (location.pathname === '/catalog') {
      requestAnimationFrame(() => restoreCatalogScroll());
    }
  });

  return (
    <div class="catalog mx-auto max-w-7xl px-4 py-8">
      <h1 class="mb-6 text-2xl font-bold">Каталог MineShop</h1>
      <div class="catalog-filters mb-6 flex flex-col gap-3 rounded-2xl border border-stone-800 bg-stone-900 p-4">
        <div class="flex flex-wrap items-center gap-3">
          <label class="text-sm text-stone-400">
            Сортировка
            <select value={filterStore.sort} onChange={(event) => filterActions.setSort(event.currentTarget.value)} class="ml-2 rounded-lg border border-stone-700 bg-stone-900 px-2 py-1 text-stone-100">
              <option value="popularity">По популярности</option>
              <option value="rating">По рейтингу</option>
              <option value="price-asc">Цена: возрастание</option>
              <option value="price-desc">Цена: убывание</option>
            </select>
          </label>
          <button type="button" class="hidden items-center gap-2 rounded-lg border border-stone-700 px-3 py-1 text-sm hover:border-emerald-400 hover:text-emerald-300 active:scale-95 lg:inline-flex" onClick={filterActions.toggleColumns}>
            <LayoutGrid class="h-4 w-4" />Сетка: {filterStore.columns} колонок
          </button>
        </div>
        <fieldset class="flex flex-wrap gap-3">
          <legend class="sr-only">Категории</legend>
          <For each={CATEGORIES}>{(name) => (
            <label class="inline-flex items-center gap-2 text-sm text-stone-300">
              <input type="checkbox" checked={filterStore.categories.includes(name)} onChange={() => filterActions.toggleCategory(name)} class="accent-emerald-500" />
              {name}
            </label>
          )}</For>
        </fieldset>
      </div>
      <Show when={shown().length > 0} fallback={<p class="text-stone-400">Ничего не найдено. Смените фильтры или запрос.</p>}>
        <div class={gridClass()}>
          <For each={shown()}>{(product, index) => <ProductCard product={product} index={index} />}</For>
        </div>
      </Show>
      <Show when={canMore()}>
        <div class="mt-8 flex justify-center">
          <button type="button" class="rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-stone-950 transition hover:scale-105 hover:bg-emerald-400 active:scale-95" onClick={() => setVisible((value) => value + PAGE_X * 2)}>Показать ещё</button>
        </div>
      </Show>
    </div>
  );
}

import { createStore } from 'solid-js/store';
import { hasProductMatches } from '../data/mockProducts.js';

const STORAGE_KEY = 'mineshop-search-history';
const STOP_WORDS = new Set(['и', 'в', 'на', 'the', 'a']);
const MAX_HISTORY = 10;

function readHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    const history = parsed?.state?.history ?? parsed?.history ?? [];
    return Array.isArray(history) ? history : [];
  } catch {
    return [];
  }
}

const [searchStore, setSearchStore] = createStore({ query: '', history: readHistory() });

function persistHistory() {
  try {
    // Keep the Zustand-compatible envelope so existing user history is retained.
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      state: { history: searchStore.history },
      version: 0,
    }));
  } catch (error) {
    console.warn('Не удалось сохранить историю поиска:', error);
  }
}

function canSaveQuery(raw) {
  const query = raw.trim().toLowerCase();
  return query.length >= 2 && !STOP_WORDS.has(query);
}

export const searchActions = {
  setQuery(query) {
    setSearchStore('query', query);
  },
  addToHistory(raw) {
    if (!canSaveQuery(raw) || !hasProductMatches(raw)) return;
    const normalized = raw.trim();
    setSearchStore('history', (history) => [
      normalized,
      ...history.filter((item) => item.toLowerCase() !== normalized.toLowerCase()),
    ].slice(0, MAX_HISTORY));
    persistHistory();
  },
  removeFromHistory(value) {
    setSearchStore('history', (history) => history.filter((item) => item !== value));
    persistHistory();
  },
  clearHistory() {
    setSearchStore('history', []);
    persistHistory();
  },
};

export { searchStore };

import { createStore } from 'solid-js/store';

const STORAGE_KEY = 'mineshop-favorites';

function readFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
      ?? localStorage.getItem('techshop-favorites')
      ?? localStorage.getItem('favorites');
    const parsed = JSON.parse(raw || '[]');
    const items = Array.isArray(parsed) ? parsed : (parsed?.state?.items ?? parsed?.state?.favorites ?? parsed?.items ?? []);
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

const [favoritesStore, setFavoritesStore] = createStore({ items: readFavorites() });

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favoritesStore.items));
  } catch (error) {
    console.warn('Не удалось сохранить избранное:', error);
  }
}

export const favoritesActions = {
  isFavorite(id) {
    return favoritesStore.items.some((item) => item.id === id);
  },
  add(product) {
    if (!product || favoritesStore.items.some((item) => item.id === product.id)) return;
    const favorite = {
      id: product.id,
      title: product.title,
      price: product.price,
      images: product.images,
      image: product.images?.[0] ?? product.image,
      category: product.category,
      description: product.description,
      rating: product.rating,
      popularity: product.popularity,
    };
    setFavoritesStore('items', (items) => [...items, favorite]);
    persist();
  },
  remove(id) {
    if (!favoritesStore.items.some((item) => item.id === id)) return;
    setFavoritesStore('items', (items) => items.filter((item) => item.id !== id));
    persist();
  },
  toggle(product) {
    if (favoritesStore.items.some((item) => item.id === product.id)) {
      favoritesActions.remove(product.id);
      return false;
    }
    favoritesActions.add(product);
    return true;
  },
  clear() {
    if (!favoritesStore.items.length) return;
    setFavoritesStore('items', []);
    persist();
  },
};

export { favoritesStore };

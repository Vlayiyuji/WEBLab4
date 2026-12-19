import { createStore } from 'solid-js/store';

const STORAGE_KEY = 'techshop-cart';

function readCart() {
  try {
    if (typeof localStorage === 'undefined') return [];
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    // Keep the Zustand persist envelope so existing React-project cart data is reusable.
    const items = parsed?.state?.items ?? parsed?.items ?? [];
    return Array.isArray(items) ? items.filter((item) => item && item.id) : [];
  } catch {
    return [];
  }
}

const [cartStore, setCartStore] = createStore({ items: readCart() });

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      state: { items: cartStore.items },
      version: 0,
    }));
  } catch (error) {
    console.warn('Не удалось сохранить корзину:', error);
  }
}

function toCartItem(product, quantity = 1) {
  return {
    id: product.id,
    title: product.title,
    price: product.price,
    image: product.images?.[0] ?? product.image ?? '',
    quantity,
  };
}

export const cartActions = {
  addItem(product) {
    if (!product?.id) return;
    const existing = cartStore.items.find((item) => item.id === product.id);
    if (existing) {
      setCartStore('items', (items) => items.map((item) => (
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      )));
    } else {
      setCartStore('items', (items) => [...items, toCartItem(product)]);
    }
    persist();
  },

  addItems(products = []) {
    const list = Array.isArray(products) ? products.filter((item) => item?.id) : [];
    if (!list.length) return;
    setCartStore('items', (current) => {
      const next = [...current];
      for (const product of list) {
        const existingIndex = next.findIndex((item) => item.id === product.id);
        if (existingIndex >= 0) {
          next[existingIndex] = { ...next[existingIndex], quantity: next[existingIndex].quantity + 1 };
        } else {
          next.push(toCartItem(product));
        }
      }
      return next;
    });
    persist();
  },

  removeItem(id) {
    if (!cartStore.items.some((item) => item.id === id)) return;
    setCartStore('items', (items) => items.filter((item) => item.id !== id));
    persist();
  },

  changeQty(id, delta) {
    setCartStore('items', (items) => items
      .map((item) => item.id === id ? { ...item, quantity: item.quantity + delta } : item)
      .filter((item) => item.quantity > 0));
    persist();
  },

  clearCart() {
    setCartStore('items', []);
    persist();
  },

  rehydrate() {
    setCartStore('items', readCart());
  },
};

export { cartStore };

import { describe, it, expect, beforeEach } from 'vitest';
import { cartActions, cartStore } from './cartStore';

// Моковый товар для тестов
const mockProduct = {
  id: 'test-item-1',
  title: 'Тестовый алмаз',
  price: 100,
  images: ['/img/diamond.png'],
  quantity: 1
};

describe('cartStore', () => {
  // Очищаем корзину перед каждым тестом
  beforeEach(() => {
    cartActions.clearCart();
  });

  it('должен добавлять товар в пустую корзину', () => {
    cartActions.addItem(mockProduct);
    
    expect(cartStore.items.length).toBe(1);
    expect(cartStore.items[0].id).toBe('test-item-1');
    expect(cartStore.items[0].quantity).toBe(1);
  });

  it('должен увеличивать количество, если товар уже есть', () => {
    cartActions.addItem(mockProduct);
    cartActions.addItem(mockProduct); // Добавляем второй раз
    
    expect(cartStore.items.length).toBe(1); // Всё ещё одна позиция
    expect(cartStore.items[0].quantity).toBe(2); // Но количество 2
  });

  it('должен удалять товар из корзины', () => {
    cartActions.addItem(mockProduct);
    cartActions.removeItem('test-item-1');
    
    expect(cartStore.items.length).toBe(0);
  });

  it('должен корректно считать общую сумму', () => {
    const expensiveItem = { ...mockProduct, id: 'expensive', price: 500 };
    cartActions.addItem(mockProduct); // 100
    cartActions.addItem(expensiveItem); // 500
    
    const total = cartStore.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    expect(total).toBe(600);
  });
});
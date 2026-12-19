import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@solidjs/testing-library';
import { ProductCard } from './ProductCard';
import { cartActions, cartStore } from '../store/cartStore';

const mockProduct = {
  id: 'card-test-1',
  title: 'Карточный товар',
  price: 250,
  category: 'Тест',
  rating: 5,
  images: ['/img/test.png'],
  description: 'Описание'
};

describe('ProductCard Component', () => {
  beforeEach(() => {
    cartActions.clearCart();
  });

  it('рендерит название и цену товара', () => {
    render(() => <ProductCard product={mockProduct} />);
    
    expect(screen.getByText('Карточный товар')).toBeInTheDocument();
    expect(screen.getByText('250 ₽')).toBeInTheDocument();
  });

  it('добавляет товар в корзину при клике на кнопку', async () => {
    render(() => <ProductCard product={mockProduct} />);
    
    // Находим кнопку
    const button = screen.getByRole('button', { name: /в корзину/i });
    
    // Проверяем, что корзина пуста
    expect(cartStore.items.length).toBe(0);
    
    // Кликаем
    fireEvent.click(button);
    
    // Проверяем, что товар появился в сторе
    expect(cartStore.items.length).toBe(1);
    expect(cartStore.items[0].id).toBe('card-test-1');
  });
});
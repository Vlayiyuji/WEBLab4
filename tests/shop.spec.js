import { test, expect } from '@playwright/test';

test('Пользователь добавляет товар в корзину и переходит к оформлению', async ({ page }) => {
  // Увеличим таймаут для навигации, если VPN тормозит
  test.setTimeout(60000); 

  await page.goto('/');
  
  // Ждем загрузки
  await expect(page.getByText('MineShop').first()).toBeVisible();

  // Переход в каталог
  await page.getByRole('link', { name: 'Каталог' }).first().click();
  await expect(page.getByRole('heading', { name: 'Каталог MineShop' })).toBeVisible();

  // Добавляем в корзину
  // Используем более точный селектор, чтобы не кликнуть случайно не туда
  const productCard = page.locator('.product-card').first();
  const addToCartBtn = productCard.getByRole('button', { name: 'В корзину' });
  
  await addToCartBtn.click();

  // Ждем появления кнопки удаления (гарантия, что товар в сторе)
  await expect(productCard.getByRole('button', { name: 'Удалить из корзины' })).toBeVisible();

  // Переход в корзину
  // Используем роль link с именем, это надежнее чем label
  await page.getByRole('link', { name: 'Корзина' }).first().click();

  // Проверяем, что мы в корзине и она НЕ пуста
  // В твоем коде заголовок "Корзина" (h1) есть только если товары есть
  await expect(page.getByRole('heading', { name: 'Корзина', exact: true })).toBeVisible();
  
  // Проверяем сумму
  await expect(page.getByText(/Итого:/i)).toBeVisible();

  // Оформление
  await page.getByRole('link', { name: 'Оформить заказ' }).click();

  // Заполняем форму
  await page.locator('input[name="name"]').fill('Иван Тестов');
  await page.locator('input[name="email"]').fill('ivan@mineshop.ru');
  await page.locator('input[name="phone"]').fill('+79990000000');
  await page.locator('textarea[name="address"]').fill('ул. Тестовая 1');

  // Отправляем форму
  // Важно: используем click по кнопке submit
  await page.getByRole('button', { name: 'Подтвердить заказ' }).click();

  // Ждем успеха
  // Текст в твоем коде: "Заказ принят!"
  await expect(page.getByText('Заказ принят!')).toBeVisible({ timeout: 10000 });
});
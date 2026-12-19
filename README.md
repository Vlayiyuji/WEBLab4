# MineShop — SolidJS

Перенос MineShop с React на SolidJS с сохранением каталога, карточек товаров, поиска, фильтров, корзины, оформления заказа, чат-бота, каруселей, PWA и напоминаний о корзине. Дополнительно реализовано избранное. В шапке быстрый доступ к избранному и корзине находится в виде иконок; текстовое меню содержит только каталог и страницу «О нас». Общий центр уведомлений отключён: сохранены только автоматические напоминания о незавершённой корзине.

## Команды

```bash
npm install
npm run dev       # Vite development server
npm start         # alias for npm run dev
npm run build     # Production build
npm run preview   # Serve production build
npm run push      # Web Push backend on port 3001
```

Для сценариев уведомлений, установки PWA и запуска с закрытым приложением см. [README-PWA.md](./README-PWA.md).

## Хранилища

- `techshop-cart` — Zustand-compatible формат корзины из исходного React-проекта.
- `mineshop-search-history` — история поиска.
- `mineshop-favorites` — избранное.
- `mineshop-cart-reminder-snooze` — время следующего напоминания.

## Архитектура автоматических напоминаний о корзине

- `src/hooks/useCartReminder.js` — таймер, логика каналов доставки, snooze, синхронизация вкладок и Service Worker.
- `src/components/CartReminder.jsx` — доступная карточка напоминания в приложении.
- `src/services/pushClient.js` — создание PushSubscription и синхронизация состояния корзины с backend.
- `public/sw.js` — offline cache, показ Web Push, обработчики действий «Конечно»/«Позже» и close.
- `push-server.js` — VAPID и планировщик серверных напоминаний.

## Шапка и маршруты

- В верхнем текстовом меню оставлены только «Каталог» и «О нас».
- Иконки сердца и корзины справа ведут на `/favorites` и `/cart` соответственно.
- Маршруты `/cart` и `/about` объявлены в `src/App.jsx`; общая шапка рендерится из `Layout`.
- На `html` зарезервировано место под вертикальную полосу прокрутки, чтобы ширина шапки не менялась между короткими и длинными страницами.
- Системные/внутренние уведомления о добавлении и удалении товаров отключены. Автоматический `CartReminder` и Web Push не затронуты.

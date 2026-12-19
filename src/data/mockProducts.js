/**
 * Моковые товары MineShop.
 * Картинки — фото из public/images (по три ракурса на товар).
 */

/** Три кадра карусели: /images/{имя}_1.png … _3.png */
function photos(baseName) {
  return [1, 2, 3].map((n) => `/images/${encodeURI(`${baseName}_${n}.png`)}`);
}

export const CATEGORIES = [
  'Блоки',
  'Руда',
  'Оружие',
  'Броня',
  'Еда',
  'Редкости',
];

const BASE_PRODUCTS = [
  {
    id: 'diamond-block',
    title: 'Алмазный блок',
    category: 'Блоки',
    price: 1299,
    rating: 4.9,
    popularity: 980,
    description:
      'Девять алмазов, сжатых в один сверкающий куб. Идеален для хранилища и статуса базы.',
    images: photos('Lapis_block'),
  },
  {
    id: 'emerald-ore',
    title: 'Изумрудная руда',
    category: 'Руда',
    price: 890,
    rating: 4.6,
    popularity: 720,
    description:
      'Редкая жила из горных биомов. После переплавки даёт изумруды для торговли с жителями.',
    images: photos('emerald_ore'),
  },
  {
    id: 'netherite-ingot',
    title: 'Незеритовый слиток',
    category: 'Редкости',
    price: 2490,
    rating: 5,
    popularity: 860,
    description:
      'Сплав древних обломков и золота. Не горит в лаве и усиливает алмазную экипировку.',
    images: photos('nezerite'),
  },
  {
    id: 'obsidian',
    title: 'Обсидиан',
    category: 'Блоки',
    price: 450,
    rating: 4.4,
    popularity: 910,
    description:
      'Взрывоустойчивый блок для порталов в Незер и защиты хранилища от криперов.',
    images: photos('obsidian'),
  },
  {
    id: 'golden-apple',
    title: 'Золотое яблоко',
    category: 'Еда',
    price: 320,
    rating: 4.8,
    popularity: 1200,
    description:
      'Восстанавливает здоровье и даёт регенерацию. Классика PvP и опасных вылазок.',
    images: photos('golden_apple'),
  },
  {
    id: 'ender-pearl',
    title: 'Эндер-жемчуг',
    category: 'Редкости',
    price: 210,
    rating: 4.3,
    popularity: 1100,
    description:
      'Бросок телепортирует на место приземления. Берегите ноги — падение никто не отменял.',
    images: photos('ender_ore'),
  },
  {
    id: 'diamond-sword',
    title: 'Алмазный меч',
    category: 'Оружие',
    price: 980,
    rating: 4.7,
    popularity: 1340,
    description:
      'Высокий урон и прочность. Зачаруйте остротой и добычей — и мобы не устоят.',
    images: photos('diamond_sword'),
  },
  {
    id: 'netherite-chestplate',
    title: 'Незеритовый нагрудник',
    category: 'Броня',
    price: 3190,
    rating: 4.9,
    popularity: 640,
    description:
      'Максимальная защита без страха лавы. Тяжёлый, надёжный, почти легендарный.',
    images: photos('Netherite chestplate'),
  },
  {
    id: 'redstone-block',
    title: 'Блок редстоуна',
    category: 'Блоки',
    price: 540,
    rating: 4.5,
    popularity: 800,
    description:
      'Источник постоянного сигнала. Основа механизмов, дверей и ферм.',
    images: photos('redstone_block'),
  },
  {
    id: 'iron-ore',
    title: 'Железная руда',
    category: 'Руда',
    price: 180,
    rating: 4.1,
    popularity: 1500,
    description:
      'Базовый ресурс крафта: кирки, вёдра, рельсы и вагонетки начинаются здесь.',
    images: photos('iron_ore'),
  },
  {
    id: 'gold-ore',
    title: 'Золотая руда',
    category: 'Руда',
    price: 340,
    rating: 4.2,
    popularity: 990,
    description:
      'Нужна для часов, золотых яблок и торговли с пиглинами в Незере.',
    images: photos('gold_ore'),
  },
  {
    id: 'bow',
    title: 'Зачарованный лук',
    category: 'Оружие',
    price: 760,
    rating: 4.6,
    popularity: 870,
    description:
      'Дальний бой с силой и бесконечностью. Скелеты будут завидовать.',
    images: photos('enchnted_bow'),
  },
  {
    id: 'iron-helmet',
    title: 'Железный шлем',
    category: 'Броня',
    price: 290,
    rating: 4.0,
    popularity: 700,
    description:
      'Стартовая защита головы. Подойдёт для шахт и первых ночей в мире.',
    images: photos('turtle_helmet'),
  },
  {
    id: 'steak',
    title: 'Жареная говядина',
    category: 'Еда',
    price: 45,
    rating: 4.4,
    popularity: 1600,
    description:
      'Сытность и насыщение в одном стейке. Берите стопку в долгий поход.',
    images: photos('fried_beef'),
  },
  {
    id: 'ender-chest',
    title: 'Эндер-сундук',
    category: 'Редкости',
    price: 1450,
    rating: 4.8,
    popularity: 540,
    description:
      'Общее карманное хранилище между измерениями. Обсидиан плюс око Эндера.',
    images: photos('enderchest'),
  },
  {
    id: 'glowstone',
    title: 'Светокамень',
    category: 'Блоки',
    price: 260,
    rating: 4.3,
    popularity: 610,
    description:
      'Яркий блок из Незера. Освещает базу без факелов и выглядит празднично.',
    images: photos('lightstone'),
  },
  {
    id: 'trident',
    title: 'Трезубец',
    category: 'Оружие',
    price: 1680,
    rating: 4.7,
    popularity: 420,
    description:
      'Добывается у утопленников. С верностью и каналом — король океана.',
    images: photos('trident'),
  },
  {
    id: 'elytra',
    title: 'Элитры',
    category: 'Редкости',
    price: 4990,
    rating: 5,
    popularity: 1500,
    description:
      'Крылья из энд-сити. Фейерверк — и вы парите над миром как дракон.',
    images: photos('Elytra'),
  },
  {
    id: 'diamond-pickaxe',
    title: 'Алмазная кирка',
    category: 'Оружие',
    price: 1120,
    rating: 4.8,
    popularity: 1250,
    description:
      'Копает обсидиан и древние обломки. Эффективность V экономит часы шахты.',
    images: photos('diamond_pickaxe'),
  },
  {
    id: 'turtle-helmet',
    title: 'Черепаший шлем',
    category: 'Броня',
    price: 610,
    rating: 4.2,
    popularity: 310,
    description:
      'Даёт водное дыхание. Незаменим для океанских монументов.',
    images: photos('turtle_helmet'),
  },
  {
    id: 'chorus-fruit',
    title: 'Хорус',
    category: 'Еда',
    price: 95,
    rating: 3.9,
    popularity: 400,
    description:
      'Фрукт Энда: сытность плюс случайная телепортация. Не ешьте в пропасти.',
    images: photos('golden_apple'),
  },
  {
    id: 'beacon',
    title: 'Маяк',
    category: 'Редкости',
    price: 3890,
    rating: 4.9,
    popularity: 380,
    description:
      'Пирамида из минералов и луч в небо. Ускорение, сила и спешка на всю базу.',
    images: photos('beacon'),
  },
  {
    id: 'oak-log',
    title: 'Дубовое бревно',
    category: 'Блоки',
    price: 25,
    rating: 4.0,
    popularity: 1800,
    description:
      'Стартовый стройматериал. Верстак, палки, дома и лодки — всё из дуба.',
    images: photos('oak_log'),
  },
  {
    id: 'lapis-block',
    title: 'Лазуритовый блок',
    category: 'Блоки',
    price: 410,
    rating: 4.1,
    popularity: 520,
    description:
      'Декоративный синий куб и запас опыта для стола чар.',
    images: photos('Lapis_block'),
  },
];

/** Оригиналы + 4 копии каждого (отличаются только id) → каталог в 5 раз больше. */
export const mockProducts = BASE_PRODUCTS.flatMap((product) => [
  product,
  ...[2, 3, 4, 5].map((n) => ({ ...product, id: `${product.id}-v${n}` })),
]);

export function getProductById(id) {
  return mockProducts.find((item) => item.id === id);
}

/** Есть ли хотя бы одна карточка под поисковый запрос. */
export function hasProductMatches(raw) {
  const q = raw.trim().toLowerCase();
  if (q.length < 2) return false;
  return mockProducts.some(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q),
  );
}

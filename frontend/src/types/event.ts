export type Category =
  | 'concert'
  | 'lecture'
  | 'exhibition'
  | 'sport'
  | 'theater'
  | 'cinema'
  | 'festival'
  | 'workshop'
  | 'meetup'
  | 'charity';

export interface Event {
  id: string;
  title: string;
  date: string;
  time?: string;
  location: string;
  description: string;
  category: Category;
  publishedAt: string;
  imageUrl?: string;
}

export const CATEGORY_LABELS: Record<Category, string> = {
  concert: 'КОНЦЕРТ',
  lecture: 'ЛЕКЦИЯ',
  exhibition: 'ВЫСТАВКА',
  sport: 'СПОРТ',
  theater: 'ТЕАТР',
  cinema: 'КИНО',
  festival: 'ФЕСТИВАЛЬ',
  workshop: 'МАСТЕР-КЛАСС',
  meetup: 'ВСТРЕЧА',
  charity: 'БЛАГОТВОРИТЕЛЬНОСТЬ',
};

// Разные цвета для разных категорий (используем палитру из UI Kit)
export const CATEGORY_COLORS: Record<Category, string> = {
  concert: 'bg-brand text-white',                    // Тёмно-фиолетовый фон, белый текст
  exhibition: 'bg-lavender text-brand',              // Лавандовый фон, фиолетовый текст
  lecture: 'bg-mint text-green-800',                 // Мятный фон, тёмно-зелёный текст
  sport: 'bg-mint text-green-800',                   // Мятный фон
  theater: 'bg-coral text-red-800',                  // Коралловый фон, тёмно-красный текст
  cinema: 'bg-lavender text-brand',                  // Лавандовый фон
  festival: 'bg-butter text-amber-800',              // Масляный фон, тёмно-янтарный текст
  workshop: 'bg-mint text-green-800',                // Мятный фон
  meetup: 'bg-lavender text-brand',                  // Лавандовый фон
  charity: 'bg-coral text-red-800',                  // Коралловый фон
};
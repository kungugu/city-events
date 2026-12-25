// src/types/event.ts

// Интерфейсы, которые точно совпадают с тем, что присылает бэкенд (C++ Drogon)
export interface Category {
  id: number;
  name: string;
}

export interface Event {
  imageUrl?: string;
  id: number;
  title: string;
  description: string;
  place: string;              // в бэкенде поле называется place (а не location)
  category_id: number | null;
  category: string;           // бэкенд возвращает строку, например "Музыка" или "Бэкенд"
  starts_at: string;          // ISO 8601 с таймзоной (например, "2026-12-09T10:00:00Z")
  created_at: string;
}

// Для форм создания/редактирования (только то, что нужно отправлять на бэк)
export interface EventFormData {
  title: string;
  description: string;
  place: string;
  category_id: number;
  starts_at: string;  // формат: "2026-12-11T10:00:00Z"
}

// Цвета бейджей. Так как бэкенд возвращает русские названия,
// мы привязываемся к ним. Если бэкендер добавит новые категории,
// они получат цвет по умолчанию.
export const CATEGORY_COLORS: Record<string, string> = {
  'Музыка': 'bg-brand text-white',
  'Бэкенд': 'bg-lavender text-brand',
  'Спорт': 'bg-mint text-green-800',
  'Лекция': 'bg-mint text-green-800',
  'Выставка': 'bg-lavender text-brand',
  'Театр': 'bg-coral text-red-800',
  'Кино': 'bg-lavender text-brand',
  'Фестиваль': 'bg-butter text-amber-800',
  'Мастер-класс': 'bg-mint text-green-800',
  'Встреча': 'bg-lavender text-brand',
  'Благотворительность': 'bg-coral text-red-800',
};

export const DEFAULT_CATEGORY_COLOR = 'bg-lavender text-brand';

// Удобная функция, чтобы не дублировать логику с фоллбэком в компонентах
export function getCategoryColor(categoryName: string): string {
  return CATEGORY_COLORS[categoryName] || DEFAULT_CATEGORY_COLOR;
}
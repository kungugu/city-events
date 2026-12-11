// src/utils/imageHelper.ts
import { Event } from '../types/event';

// Словарь тематических ключевых слов для категорий (для picsum.photos)
const CATEGORY_KEYWORDS: Record<string, string> = {
  'Музыка': 'music,concert',
  'Бэкенд': 'code,programming',
  'Спорт': 'sport,stadium',
  'Лекция': 'lecture,university',
  'Выставка': 'art,museum',
  'Театр': 'theater,stage',
  'Кино': 'cinema,movie',
  'Фестиваль': 'festival,crowd',
  'Мастер-класс': 'workshop,craft',
  'Встреча': 'people,meeting',
  'Благотворительность': 'charity,help',
};

export function getEventImage(event: Event): string {
  // Если бэкенд прислал реальную картинку — используем её
  if (event.imageUrl) {
    return event.imageUrl;
  }

  // Локальные картинки по id: /images/events/8.jpg
  return `/images/events/${event.id}.jpg`;
}

export function getFallbackImage(event: Event): string {
  const keyword = CATEGORY_KEYWORDS[event.category] || 'event';
  return `https://picsum.photos/seed/${event.id}/400/250?${keyword}`;
}
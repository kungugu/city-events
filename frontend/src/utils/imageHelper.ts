// src/utils/imageHelper.ts
import { Event, Category } from '../types/event';

const CATEGORY_KEYWORDS: Record<Category, string> = {
  concert: 'music,concert',
  lecture: 'lecture,university',
  exhibition: 'art,museum',
  sport: 'sport,stadium',
  theater: 'theater,stage',
  cinema: 'cinema,movie',
  festival: 'festival,crowd',
  workshop: 'workshop,craft',
  meetup: 'people,meeting',
  charity: 'charity,help',
};

export function getEventImage(event: Event): string {
  if (event.imageUrl) {
    return event.imageUrl;
  }

  // Пытаемся загрузить локальную картинку
  return `/images/events/${event.category}-${event.id}.jpg`;
}

export function getFallbackImage(event: Event): string {
  const keyword = CATEGORY_KEYWORDS[event.category] || 'event';
  return `https://picsum.photos/seed/${event.id}/400/250?${keyword}`;
}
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
  location: string;
  description: string;
  category: Category;
  publishedAt: string;
}

export const CATEGORY_LABELS: Record<Category, string> = {
  concert: 'Концерт',
  lecture: 'Лекция',
  exhibition: 'Выставка',
  sport: 'Спорт',
  theater: 'Театр',
  cinema: 'Кино',
  festival: 'Фестиваль',
  workshop: 'Мастер-класс',
  meetup: 'Встреча',
  charity: 'Благотворительность',
};

export const CATEGORY_COLORS: Record<Category, string> = {
  concert: 'bg-purple-100 text-purple-700',
  lecture: 'bg-blue-100 text-blue-700',
  exhibition: 'bg-amber-100 text-amber-700',
  sport: 'bg-green-100 text-green-700',
  theater: 'bg-rose-100 text-rose-700',
  cinema: 'bg-indigo-100 text-indigo-700',
  festival: 'bg-orange-100 text-orange-700',
  workshop: 'bg-teal-100 text-teal-700',
  meetup: 'bg-cyan-100 text-cyan-700',
  charity: 'bg-pink-100 text-pink-700',
};
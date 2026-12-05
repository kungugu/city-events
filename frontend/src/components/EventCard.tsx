import { Event, CATEGORY_LABELS, CATEGORY_COLORS } from '../types/event';
import { ArrowUpRight } from 'lucide-react';
import { getEventImage } from '../utils/imageHelper';

interface EventCardProps {
  event: Event;
  onClick: () => void;
}

function formatDisplayDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diff = Math.round((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const formatted = date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
  });

  if (diff === 0) return `Сегодня, ${formatted}`;
  if (diff === 1) return `Завтра, ${formatted}`;
  if (diff === -1) return `Вчера, ${formatted}`;
  if (diff > 1 && diff < 5) return `Через ${diff} дня`;
  if (diff >= 5) return `Через ${diff} дней`;
  return formatted;
}

function isPast(dateStr: string): boolean {
  const date = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
}

function getRelativeLabel(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diff === 0) return 'СЕГОДНЯ';
  if (diff === 1) return 'ЗАВТРА';
  if (diff === -1) return 'ВЧЕРА';
  if (diff > 1 && diff < 5) return `ЧЕРЕЗ ${diff} ДНЯ`;
  if (diff >= 5) return `ЧЕРЕЗ ${diff} ДНЕЙ`;
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }).toUpperCase();
}

export default function EventCard({ event, onClick }: EventCardProps) {
  const past = isPast(event.date);
  const imageUrl = getEventImage(event);
  const fallbackUrl = `https://picsum.photos/seed/${event.id}/600/400`;

  return (
    <div
      onClick={onClick}
      className={`group cursor-pointer overflow-hidden rounded-2xl border border-border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
        past ? 'opacity-60' : 'opacity-100'
      }`}
    >
      {/* Картинка */}
      <div className="relative h-48 w-full overflow-hidden bg-lavender">
        <img
          src={imageUrl}
          alt={event.title}
          loading="lazy"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = fallbackUrl;
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      {/* Контент */}
      <div className="p-5">
        {/* Бейдж категории + относительная дата */}
        <div className="mb-3 flex items-center justify-between">
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold tracking-wide ${CATEGORY_COLORS[event.category]}`}>
            {CATEGORY_LABELS[event.category]}
          </span>
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-light">
            {getRelativeLabel(event.date)}
          </span>
        </div>

        {/* Заголовок */}
        <h3 className="mb-2 text-base font-bold leading-snug text-primary-text line-clamp-2">
          {event.title}
        </h3>

        {/* Время */}
        {event.time && (
          <p className="mb-1 text-sm text-muted">
            {formatDisplayDate(event.date)} · {event.time}
          </p>
        )}
        {!event.time && (
          <p className="mb-1 text-sm text-muted">
            {formatDisplayDate(event.date)}
          </p>
        )}

        {/* Место */}
        <p className="mb-4 text-sm text-muted-light line-clamp-1">
          {event.location}
        </p>

        {/* Кнопка "Подробнее" */}
        <div className="flex items-center justify-between border-t border-border pt-4">
          <span className="text-sm font-semibold text-brand">
            Подробнее о событии
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white transition-transform group-hover:rotate-45">
            <ArrowUpRight size={18} />
          </div>
        </div>
      </div>
    </div>
  );
}
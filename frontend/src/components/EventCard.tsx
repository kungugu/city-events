import { Event, getCategoryColor } from '../types/event';
import { ArrowUpRight } from 'lucide-react';
import { getEventImage, getFallbackImage } from '../utils/imageHelper';

interface EventCardProps {
  event: Event;
  onClick: () => void;
}

function getRelativeLabel(isoDate: string): string {
  const date = new Date(isoDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const eventDay = new Date(date);
  eventDay.setHours(0, 0, 0, 0);

  const diff = Math.round((eventDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diff === 0) return 'СЕГОДНЯ';
  if (diff === 1) return 'ЗАВТРА';
  if (diff === -1) return 'ВЧЕРА';
  if (diff > 1 && diff < 5) return `ЧЕРЕЗ ${diff} ДНЯ`;
  if (diff >= 5) return `ЧЕРЕЗ ${diff} ДНЕЙ`;
  if (diff < -1 && diff > -5) return `${Math.abs(diff)} ДНЯ НАЗАД`;
  if (diff <= -5) return `${Math.abs(diff)} ДНЕЙ НАЗАД`;
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }).toUpperCase();
}

function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const eventDay = new Date(date);
  eventDay.setHours(0, 0, 0, 0);

  const diff = Math.round((eventDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  let dateLabel: string;
  if (diff === 0) dateLabel = 'Сегодня';
  else if (diff === 1) dateLabel = 'Завтра';
  else if (diff === -1) dateLabel = 'Вчера';
  else {
    dateLabel = date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
    });
  }

  const time = date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return `${dateLabel} · ${time}`;
}

function isPast(isoDate: string): boolean {
  const date = new Date(isoDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
}

export default function EventCard({ event, onClick }: EventCardProps) {
  const past = isPast(event.starts_at);
  const imageUrl = getEventImage(event);
  const fallbackUrl = getFallbackImage(event);

  return (
    <div
      onClick={onClick}
      className={`group cursor-pointer overflow-hidden rounded-2xl border border-border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
        past ? 'opacity-60' : 'opacity-100'
      }`}
    >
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

      <div className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold tracking-wide ${getCategoryColor(event.category)}`}>
            {event.category}
          </span>
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-light">
            {getRelativeLabel(event.starts_at)}
          </span>
        </div>

        <h3 className="mb-2 text-base font-bold leading-snug text-primary-text line-clamp-2">
          {event.title}
        </h3>

        <p className="mb-1 text-sm text-muted">
          {formatDateTime(event.starts_at)}
        </p>

        <p className="mb-4 text-sm text-muted-light line-clamp-1">
          {event.place}
        </p>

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
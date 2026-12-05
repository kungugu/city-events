import { Event, CATEGORY_LABELS, CATEGORY_COLORS } from '../types/event';
import { Calendar, MapPin, X } from 'lucide-react';
import { getEventImage } from '../utils/imageHelper';

interface EventDetailProps {
  event: Event;
  onClose: () => void;
}

function formatFullDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function EventDetail({ event, onClose }: EventDetailProps) {
  const imageUrl = getEventImage(event);
  const fallbackUrl = `https://picsum.photos/seed/${event.id}/800/400`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Затемнение фона */}
      <div
        className="absolute inset-0 bg-primary-text/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Карточка модалки */}
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl animate-in">
        {/* Картинка мероприятия */}
        <div className="relative h-56 w-full overflow-hidden bg-lavender">
          <img
            src={imageUrl}
            alt={event.title}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = fallbackUrl;
            }}
            className="h-full w-full object-cover"
          />

          {/* Кнопка закрытия поверх картинки */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-primary-text shadow-md transition-colors hover:bg-white"
            aria-label="Закрыть"
          >
            <X size={18} />
          </button>

          {/* Градиент снизу картинки для плавного перехода */}
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/30 to-transparent" />
        </div>

        {/* Контент модалки */}
        <div className="p-8">
          {/* Бейдж категории */}
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold tracking-wide ${CATEGORY_COLORS[event.category]}`}>
            {CATEGORY_LABELS[event.category]}
          </span>

          {/* Заголовок */}
          <h2 className="mt-4 mb-5 text-2xl font-extrabold leading-tight text-primary-text">
            {event.title}
          </h2>

          {/* Мета: дата и место */}
          <div className="mb-6 flex flex-col gap-3">
            <div className="flex items-center gap-3 text-primary-text">
              <Calendar size={18} className="shrink-0 text-brand" />
              <span className="text-sm font-medium">
                {formatFullDate(event.date)}
                {event.time && ` · ${event.time}`}
              </span>
            </div>
            <div className="flex items-center gap-3 text-primary-text">
              <MapPin size={18} className="shrink-0 text-brand" />
              <span className="text-sm font-medium">{event.location}</span>
            </div>
          </div>

          {/* Разделитель */}
          <div className="mb-6 border-t border-border" />

          {/* Описание */}
          <div className="mb-8">
            <h4 className="mb-2 text-base font-bold text-primary-text">
              Об этом событии
            </h4>
            <p className="text-sm leading-relaxed text-muted whitespace-pre-line">
              {event.description}
            </p>
          </div>

          {/* Большая кнопка закрытия */}
          <button
            onClick={onClose}
            className="w-full rounded-xl bg-brand py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            Понятно, закрыть окно
          </button>
        </div>
      </div>
    </div>
  );
}
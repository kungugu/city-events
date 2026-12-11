import { Event, getCategoryColor } from '../types/event';
import { Calendar, MapPin, X, Pencil, Trash2 } from 'lucide-react';
import { getEventImage, getFallbackImage } from '../utils/imageHelper';

interface EventDetailProps {
  event: Event;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function formatFullDate(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleDateString('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatTime(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function EventDetail({ event, onClose, onEdit, onDelete }: EventDetailProps) {
  const imageUrl = getEventImage(event);
  const fallbackUrl = getFallbackImage(event);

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

          {/* Градиент снизу картинки */}
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/30 to-transparent" />
        </div>

        {/* Контент модалки */}
        <div className="p-8">
          {/* Бейдж категории */}
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold tracking-wide ${getCategoryColor(event.category)}`}>
            {event.category}
          </span>

          {/* Заголовок */}
          <h2 className="mt-4 mb-5 text-2xl font-extrabold leading-tight text-primary-text">
            {event.title}
          </h2>

          {/* Мета: дата, время и место */}
          <div className="mb-6 flex flex-col gap-3">
            <div className="flex items-center gap-3 text-primary-text">
              <Calendar size={18} className="shrink-0 text-brand" />
              <span className="text-sm font-medium capitalize">
                {formatFullDate(event.starts_at)}
              </span>
            </div>
            <div className="flex items-center gap-3 text-primary-text">
              <div className="flex w-[18px] items-center justify-center">
                <span className="text-sm font-medium text-brand">🕐</span>
              </div>
              <span className="text-sm font-medium">
                {formatTime(event.starts_at)}
              </span>
            </div>
            <div className="flex items-center gap-3 text-primary-text">
              <MapPin size={18} className="shrink-0 text-brand" />
              <span className="text-sm font-medium">{event.place}</span>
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

          {/* Кнопки действий */}
          <div className="flex gap-3">
            <button
              onClick={onEdit}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-white py-3 text-sm font-semibold text-primary-text transition-colors hover:bg-warm-bg"
            >
              <Pencil size={16} />
              Редактировать
            </button>
            <button
              onClick={onDelete}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700"
            >
              <Trash2 size={16} />
              Удалить
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
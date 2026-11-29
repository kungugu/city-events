import { Event, CATEGORY_LABELS, CATEGORY_COLORS } from '../types/event';
import { Calendar, MapPin } from 'lucide-react';

interface EventCardProps {
  event: Event;
  onClick: () => void;
  isDimmed: boolean;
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
  return formatted;
}

function isPast(dateStr: string): boolean {
  const date = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
}

export default function EventCard({ event, onClick, isDimmed }: EventCardProps) {
  const past = isPast(event.date);

  return (
    <div
      onClick={onClick}
      className={`
        relative cursor-pointer rounded-xl border border-gray-200 bg-white p-5
        shadow-sm transition-all duration-300 ease-out
        hover:shadow-md hover:-translate-y-0.5 hover:border-gray-300
        ${isDimmed ? 'opacity-30 scale-[0.97]' : 'opacity-100'}
        ${past ? 'opacity-60' : ''}
      `}
    >
      {/* Category badge */}
      <div className="mb-3 flex items-center justify-between">
        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${CATEGORY_COLORS[event.category]}`}>
          {CATEGORY_LABELS[event.category]}
        </span>
        {past && (
          <span className="text-xs text-gray-400 italic">прошло</span>
        )}
      </div>

      {/* Title */}
      <h3 className={`text-base font-semibold leading-snug mb-3 ${past ? 'text-gray-500' : 'text-gray-900'}`}>
        {event.title}
      </h3>

      {/* Date & Location */}
      <div className="flex flex-col gap-1.5 text-sm text-gray-500">
        <div className="flex items-center gap-1.5">
          <Calendar size={14} className="shrink-0" />
          <span>{formatDisplayDate(event.date)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin size={14} className="shrink-0" />
          <span className="truncate">{event.location}</span>
        </div>
      </div>
    </div>
  );
}

import { Event, CATEGORY_LABELS, CATEGORY_COLORS } from '../types/event';
import { Calendar, MapPin, X } from 'lucide-react';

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
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Card */}
      <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl animate-in">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
        >
          <X size={20} />
        </button>

        <div className="p-6 pt-5">
          {/* Category */}
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${CATEGORY_COLORS[event.category]}`}>
            {CATEGORY_LABELS[event.category]}
          </span>

          {/* Title */}
          <h2 className="mt-4 text-2xl font-bold text-gray-900 leading-tight">
            {event.title}
          </h2>

          {/* Meta */}
          <div className="mt-4 flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar size={18} className="shrink-0 text-gray-400" />
              <span className="text-sm capitalize">{formatFullDate(event.date)}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <MapPin size={18} className="shrink-0 text-gray-400" />
              <span className="text-sm">{event.location}</span>
            </div>
          </div>

          {/* Description */}
          <div className="mt-6 border-t border-gray-100 pt-5">
            <p className="text-sm leading-relaxed text-gray-700">
              {event.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

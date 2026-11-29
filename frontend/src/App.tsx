import { useState } from 'react';
import { mockEvents } from './data/mockEvents';
import { Event } from './types/event';
import EventCard from './components/EventCard';
import EventDetail from './components/EventDetail';
import { Sparkles } from 'lucide-react';

function App() {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  // Sort: upcoming first (by date ascending)
  const sortedEvents = [...mockEvents].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-4 py-4 flex items-center gap-2.5">
          <Sparkles size={22} className="text-indigo-500" />
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            АфишаГорода
          </h1>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-5xl px-4 py-8">
        {/* Section title */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-800">Мероприятия</h2>
          <p className="text-sm text-gray-500 mt-1">
            {sortedEvents.length} событий — нажмите на карточку, чтобы узнать подробнее
          </p>
        </div>

        {/* Events grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onClick={() => setSelectedEvent(event)}
              isDimmed={selectedEvent !== null}
            />
          ))}
        </div>

        {/* Empty state */}
        {sortedEvents.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <p className="text-lg">Пока нет мероприятий</p>
            <p className="text-sm mt-1">Загляните позже</p>
          </div>
        )}
      </main>

      {/* Detail modal */}
      {selectedEvent && (
        <EventDetail
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  );
}

export default App;

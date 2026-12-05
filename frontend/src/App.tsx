import { useState, useEffect, useMemo } from 'react';
import { mockEvents } from './data/mockEvents';
import Header from './components/Header';
import Hero from './components/Hero';
import EventCard from './components/EventCard';
import EventDetail from './components/EventDetail';
import EventFilters from './components/EventFilters';

interface FilterState {
  category: string;
  dateFrom: string;
  dateTo: string;
  upcoming: boolean;
  sort: 'asc' | 'desc';
}

function App() {
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const [filters, setFilters] = useState<FilterState>({
    category: '',
    dateFrom: '',
    dateTo: '',
    upcoming: false,
    sort: 'asc',
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setFilters({
      category: params.get('category') || '',
      dateFrom: params.get('dateFrom') || '',
      dateTo: params.get('dateTo') || '',
      upcoming: params.get('upcoming') === 'true',
      sort: params.get('sort') === 'desc' ? 'desc' : 'asc',
    });
  }, []);

  const applyFilters = (newFilters: FilterState) => {
    setFilters(newFilters);

    const params = new URLSearchParams();
    if (newFilters.category) params.set('category', newFilters.category);
    if (newFilters.dateFrom) params.set('dateFrom', newFilters.dateFrom);
    if (newFilters.dateTo) params.set('dateTo', newFilters.dateTo);
    if (newFilters.upcoming) params.set('upcoming', 'true');
    if (newFilters.sort === 'desc') params.set('sort', 'desc');

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', newUrl);
  };

  const filteredEvents = useMemo(() => {
    let result = [...mockEvents];

    if (filters.category) {
      result = result.filter((e) => e.category === filters.category);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (filters.upcoming) {
      result = result.filter((e) => new Date(e.date + 'T00:00:00') >= today);
    } else {
      if (filters.dateFrom) {
        const fromDate = new Date(filters.dateFrom + 'T00:00:00');
        result = result.filter((e) => new Date(e.date + 'T00:00:00') >= fromDate);
      }
      if (filters.dateTo) {
        const toDate = new Date(filters.dateTo + 'T00:00:00');
        result = result.filter((e) => new Date(e.date + 'T00:00:00') <= toDate);
      }
    }

    result.sort((a, b) => {
      const dateA = new Date(a.date + 'T00:00:00').getTime();
      const dateB = new Date(b.date + 'T00:00:00').getTime();
      return filters.sort === 'asc' ? dateA - dateB : dateB - dateA;
    });

    return result;
  }, [filters]);

  const selectedEvent = mockEvents.find((e) => e.id === selectedEventId) || null;

  return (
    <div className="min-h-screen bg-warm-bg">
      <Header />
      <Hero />

      <EventFilters initialFilters={filters} onApply={applyFilters} />

    {/* Секция событий */}
    <section className="mx-auto max-w-6xl px-6 py-6">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-primary-text md:text-2xl">
            События, которые стоит посетить
          </h2>
          <p className="mt-1 text-xs text-muted-light">
            Выбрали для тебя интересные поводы выйти в город
          </p>
        </div>
        <div className="hidden items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 md:flex">
          <span className="text-base font-bold text-brand">
            {filteredEvents.length}
          </span>
          <span className="text-xs text-muted-light">мероприятий</span>
        </div>
      </div>

      {filteredEvents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white p-8 text-center">
          <p className="text-lg font-semibold text-primary-text">Мероприятия не найдены</p>
          <p className="mt-1 text-sm text-muted-light">
            Попробуй изменить параметры фильтров или нажать «Сбросить»
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onClick={() => setSelectedEventId(event.id)}
            />
          ))}
        </div>
      )}
    </section>

      {/* Футер */}
      <footer className="border-t border-border bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-muted-light md:flex-row">
          <span>© АфишаГорода — Открывай свой город заново</span>
          <span>События меняются — впечатления остаются</span>
        </div>
      </footer>

      {selectedEvent && (
        <EventDetail event={selectedEvent} onClose={() => setSelectedEventId(null)} />
      )}
    </div>
  );
}

export default App;
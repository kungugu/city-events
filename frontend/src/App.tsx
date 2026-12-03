import { useState, useEffect, useMemo } from 'react';
import { mockEvents } from './data/mockEvents';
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

  // Активные фильтры (именно они влияют на отображение списка)
  const [filters, setFilters] = useState<FilterState>({
    category: '',
    dateFrom: '',
    dateTo: '',
    upcoming: false,
    sort: 'asc',
  });

  // 1. Инициализация фильтров из URL при первой загрузке страницы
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

  // 2. Эта функция вызывается ТОЛЬКО при нажатии кнопки "Применить" или "Сбросить"
  const applyFilters = (newFilters: FilterState) => {
    setFilters(newFilters);

    // Синхронизация с URL для возможности поделиться ссылкой (ТЗ: раздел 7)
    const params = new URLSearchParams();
    if (newFilters.category) params.set('category', newFilters.category);
    if (newFilters.dateFrom) params.set('dateFrom', newFilters.dateFrom);
    if (newFilters.dateTo) params.set('dateTo', newFilters.dateTo);
    if (newFilters.upcoming) params.set('upcoming', 'true');
    if (newFilters.sort === 'desc') params.set('sort', 'desc');

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', newUrl);
  };

  // 3. Логика фильтрации и сортировки (пересчитывается при изменении активных filters)
  const filteredEvents = useMemo(() => {
    let result = [...mockEvents];

    if (filters.category) {
      result = result.filter((e) => e.category === filters.category);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0); // Обнуляем время для корректного сравнения

    if (filters.upcoming) {
      result = result.filter((e) => {
        const eventDate = new Date(e.date + 'T00:00:00');
        return eventDate >= today; // Включая сегодня (ТЗ: раздел 9)
      });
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
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Афиша Города</h1>
          <p className="mt-1 text-gray-500">Найдите интересное мероприятие рядом с вами</p>
        </header>

        {/* Передаём текущие фильтры как начальные для черновика и функцию применения */}
        <EventFilters initialFilters={filters} onApply={applyFilters} />

        {filteredEvents.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
            <p className="text-lg font-medium text-gray-500">Мероприятия не найдены</p>
            <p className="text-sm text-gray-400">Попробуйте изменить параметры фильтров или нажать "Сбросить"</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onClick={() => setSelectedEventId(event.id)}
                isDimmed={false}
              />
            ))}
          </div>
        )}

        {selectedEvent && (
          <EventDetail event={selectedEvent} onClose={() => setSelectedEventId(null)} />
        )}
      </div>
    </div>
  );
}

export default App;
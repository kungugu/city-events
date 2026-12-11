import { useState, useEffect } from 'react';
import { Event, Category } from './types/event';
import { fetchEvents, fetchCategories, createEvent, updateEvent, deleteEvent } from './api/events';
import Header from './components/Header';
import Hero from './components/Hero';
import EventCard from './components/EventCard';
import EventDetail from './components/EventDetail';
import EventFilters from './components/EventFilters';
import EventForm from './components/EventForm';
import ConfirmModal from './components/ConfirmModal';
import About from './components/About';

interface FilterState {
  category: string;
  from: string;
  to: string;
  upcoming: boolean;
  sort: 'asc' | 'desc';
}

function App() {
  const [currentPage, setCurrentPage] = useState<'home' | 'about'>('home');
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | undefined>(undefined);
  const [formLoading, setFormLoading] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingEventId, setDeletingEventId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [filters, setFilters] = useState<FilterState>({
    category: '',
    from: '',
    to: '',
    upcoming: false,
    sort: 'asc',
  });

  // Загрузка категорий при монтировании
  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch((err) => console.error('Failed to load categories:', err));
  }, []);

  // Загрузка мероприятий при изменении фильтров
  useEffect(() => {
    if (currentPage !== 'home') return;

    setLoading(true);
    setError(null);

    fetchEvents({
      category: filters.category || undefined,
      from: filters.from || undefined,
      to: filters.to || undefined,
      upcoming: filters.upcoming || undefined,
      sort: filters.sort,
    })
      .then((data) => {
        setEvents(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [filters, currentPage]);

  // Инициализация фильтров из URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setFilters({
      category: params.get('category') || '',
      from: params.get('from') || '',
      to: params.get('to') || '',
      upcoming: params.get('upcoming') === 'true',
      sort: params.get('sort') === 'desc' ? 'desc' : 'asc',
    });
  }, []);

  const applyFilters = (newFilters: FilterState) => {
    setFilters(newFilters);

    const params = new URLSearchParams();
    if (newFilters.category) params.set('category', newFilters.category);
    if (newFilters.from) params.set('from', newFilters.from);
    if (newFilters.to) params.set('to', newFilters.to);
    if (newFilters.upcoming) params.set('upcoming', 'true');
    if (newFilters.sort === 'desc') params.set('sort', 'desc');

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', newUrl);
  };

  const handleFormSubmit = async (data: {
    title: string;
    description: string;
    place: string;
    category_id: number;
    starts_at: string;
  }) => {
    setFormLoading(true);
    try {
      if (editingEvent) {
        await updateEvent(editingEvent.id, data);
      } else {
        await createEvent(data);
      }
      setShowForm(false);
      setEditingEvent(undefined);
      const updatedEvents = await fetchEvents({
        category: filters.category || undefined,
        from: filters.from || undefined,
        to: filters.to || undefined,
        upcoming: filters.upcoming || undefined,
        sort: filters.sort,
      });
      setEvents(updatedEvents);
    } catch (err) {
      console.error('Failed to save event:', err);
      alert('Не удалось сохранить мероприятие');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingEventId) return;

    setDeleteLoading(true);
    try {
      await deleteEvent(deletingEventId);
      setShowDeleteConfirm(false);
      setDeletingEventId(null);
      setSelectedEventId(null);
      const updatedEvents = await fetchEvents({
        category: filters.category || undefined,
        from: filters.from || undefined,
        to: filters.to || undefined,
        upcoming: filters.upcoming || undefined,
        sort: filters.sort,
      });
      setEvents(updatedEvents);
    } catch (err) {
      console.error('Failed to delete event:', err);
      alert('Не удалось удалить мероприятие');
    } finally {
      setDeleteLoading(false);
    }
  };

  const selectedEvent = events.find((e) => e.id === selectedEventId) || null;

  // Если страница "О проекте" — рендерим только About, но внутри общего layout
    if (currentPage === 'about') {
      return (
        <div className="min-h-screen bg-warm-bg">
          <Header
            onAddEvent={() => {
              setEditingEvent(undefined);
              setShowForm(true);
            }}
            onAbout={() => setCurrentPage('about')}
            onHome={() => setCurrentPage('home')}
            showActions={false}  // <-- СКРЫВАЕМ КНОПКИ
          />
          <About onBack={() => setCurrentPage('home')} />
          <footer className="border-t border-border bg-white">
            <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-muted-light md:flex-row">
              <span>© АфишаГорода — Открывай свой город заново</span>
              <span>События меняются — впечатления остаются</span>
            </div>
          </footer>
        </div>
      );
    }

  // Главная страница
  return (
    <div className="min-h-screen bg-warm-bg">
      <Header
        onAddEvent={() => {
          setEditingEvent(undefined);
          setShowForm(true);
        }}
        onAbout={() => setCurrentPage('about')}
        onHome={() => setCurrentPage('home')}
      />
      <Hero />

      <EventFilters
        initialFilters={filters}
        onApply={applyFilters}
        categories={categories}
      />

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
              {events.length}
            </span>
            <span className="text-xs text-muted-light">мероприятий</span>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-muted-light">Загрузка...</div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="text-lg font-semibold text-red-700">Ошибка</p>
            <p className="mt-1 text-sm text-red-600">{error}</p>
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-white p-12 text-center">
            <p className="text-lg font-semibold text-primary-text">Мероприятия не найдены</p>
            <p className="mt-1 text-sm text-muted-light">
              Попробуй изменить параметры фильтров или нажать «Сбросить»
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onClick={() => setSelectedEventId(event.id)}
              />
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-border bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-muted-light md:flex-row">
          <span>© АфишаГорода — Открывай свой город заново</span>
          <span>События меняются — впечатления остаются</span>
        </div>
      </footer>

      {selectedEvent && (
        <EventDetail
          event={selectedEvent}
          onClose={() => setSelectedEventId(null)}
          onEdit={() => {
            setEditingEvent(selectedEvent);
            setShowForm(true);
            setSelectedEventId(null);
          }}
          onDelete={() => {
            setDeletingEventId(selectedEvent.id);
            setShowDeleteConfirm(true);
          }}
        />
      )}

      {showForm && (
        <EventForm
          categories={categories}
          event={editingEvent}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditingEvent(undefined);
          }}
          loading={formLoading}
        />
      )}

      {showDeleteConfirm && (
        <ConfirmModal
          title="Удалить мероприятие?"
          message="Это действие нельзя отменить. Мероприятие будет удалено из афиши."
          onConfirm={handleDeleteConfirm}
          onCancel={() => {
            setShowDeleteConfirm(false);
            setDeletingEventId(null);
          }}
          loading={deleteLoading}
        />
      )}
    </div>
  );
}

export default App;
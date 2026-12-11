import { useState, useEffect } from 'react';
import { Category, Event } from '../types/event';
import { X } from 'lucide-react';

interface EventFormProps {
  categories: Category[];
  event?: Event;  // если передан — редактирование, иначе — создание
  onSubmit: (data: {
    title: string;
    description: string;
    place: string;
    category_id: number;
    starts_at: string;  // ISO 8601
  }) => void;
  onCancel: () => void;
  loading?: boolean;
}

interface FormErrors {
  title?: string;
  description?: string;
  place?: string;
  starts_at?: string;
  category_id?: string;
}

export default function EventForm({
  categories,
  event,
  onSubmit,
  onCancel,
  loading = false,
}: EventFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [place, setPlace] = useState('');
  const [categoryId, setCategoryId] = useState<number>(categories[0]?.id || 0);
  const [date, setDate] = useState('');  // YYYY-MM-DD
  const [time, setTime] = useState('10:00');  // HH:MM
  const [errors, setErrors] = useState<FormErrors>({});

  // Заполняем форму, если редактируем существующее мероприятие
  useEffect(() => {
    if (event) {
      setTitle(event.title);
      setDescription(event.description);
      setPlace(event.place);
      setCategoryId(event.category_id || categories[0]?.id || 0);

      const eventDate = new Date(event.starts_at);
      const year = eventDate.getFullYear();
      const month = String(eventDate.getMonth() + 1).padStart(2, '0');
      const day = String(eventDate.getDate()).padStart(2, '0');
      const hours = String(eventDate.getHours()).padStart(2, '0');
      const minutes = String(eventDate.getMinutes()).padStart(2, '0');

      setDate(`${year}-${month}-${day}`);
      setTime(`${hours}:${minutes}`);
    }
  }, [event, categories]);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!title.trim()) {
      newErrors.title = 'Название обязательно';
    } else if (title.length > 200) {
      newErrors.title = 'Название не должно превышать 200 символов';
    }

    if (description.length > 2000) {
      newErrors.description = 'Описание не должно превышать 2000 символов';
    }

    if (!place.trim()) {
      newErrors.place = 'Место обязательно';
    } else if (place.length > 200) {
      newErrors.place = 'Место не должно превышать 200 символов';
    }

    if (!date) {
      newErrors.starts_at = 'Дата обязательна';
    } else {
      const selectedDate = new Date(date);
      if (isNaN(selectedDate.getTime())) {
        newErrors.starts_at = 'Некорректная дата';
      }
    }

    if (!categoryId) {
      newErrors.category_id = 'Выберите категорию';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    // Склеиваем дату и время в ISO-формат
    const starts_at = new Date(`${date}T${time}:00Z`).toISOString();

    onSubmit({
      title,
      description,
      place,
      category_id: categoryId,
      starts_at,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Затемнение фона */}
      <div
        className="absolute inset-0 bg-primary-text/40 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* Форма */}
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl animate-in">
        <div className="p-8">
          {/* Заголовок + кнопка закрытия */}
          <div className="mb-6 flex items-start justify-between">
            <h2 className="text-2xl font-extrabold text-primary-text">
              {event ? 'Редактировать мероприятие' : 'Новое мероприятие'}
            </h2>
            <button
              onClick={onCancel}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-light transition-colors hover:bg-warm-bg hover:text-primary-text"
              aria-label="Закрыть"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Название */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-light mb-1">
                Название *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={`w-full rounded-lg border bg-warm-bg px-3 py-2 text-sm text-primary-text focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand ${
                  errors.title ? 'border-red-400' : 'border-border'
                }`}
                placeholder="Например: Выставка современного искусства"
                maxLength={200}
              />
              {errors.title && (
                <p className="mt-1 text-xs text-red-600">{errors.title}</p>
              )}
            </div>

            {/* Описание */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-light mb-1">
                Описание
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className={`w-full rounded-lg border bg-warm-bg px-3 py-2 text-sm text-primary-text focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand ${
                  errors.description ? 'border-red-400' : 'border-border'
                }`}
                placeholder="Расскажите о мероприятии..."
                maxLength={2000}
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-600">{errors.description}</p>
              )}
              <p className="mt-1 text-xs text-muted-light">
                {description.length}/2000
              </p>
            </div>

            {/* Место */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-light mb-1">
                Место *
              </label>
              <input
                type="text"
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                className={`w-full rounded-lg border bg-warm-bg px-3 py-2 text-sm text-primary-text focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand ${
                  errors.place ? 'border-red-400' : 'border-border'
                }`}
                placeholder="Например: Галерея «Арт-Пространство»"
                maxLength={200}
              />
              {errors.place && (
                <p className="mt-1 text-xs text-red-600">{errors.place}</p>
              )}
            </div>

            {/* Категория */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-light mb-1">
                Категория *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(Number(e.target.value))}
                className={`w-full rounded-lg border bg-warm-bg px-3 py-2 text-sm text-primary-text focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand ${
                  errors.category_id ? 'border-red-400' : 'border-border'
                }`}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.category_id && (
                <p className="mt-1 text-xs text-red-600">{errors.category_id}</p>
              )}
            </div>

            {/* Дата и время */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-muted-light mb-1">
                  Дата *
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={`w-full rounded-lg border bg-warm-bg px-3 py-2 text-sm text-primary-text focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand ${
                    errors.starts_at ? 'border-red-400' : 'border-border'
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-muted-light mb-1">
                  Время *
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-lg border border-border bg-warm-bg px-3 py-2 text-sm text-primary-text focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                />
              </div>
            </div>
            {errors.starts_at && (
              <p className="text-xs text-red-600">{errors.starts_at}</p>
            )}

            {/* Кнопки */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 rounded-xl border border-border bg-white py-3 text-sm font-semibold text-primary-text transition-colors hover:bg-warm-bg"
                disabled={loading}
              >
                Отмена
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-xl bg-brand py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-50"
              >
                {loading ? 'Сохранение...' : event ? 'Сохранить' : 'Создать'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
import { useState, useEffect } from 'react';
import { CATEGORY_LABELS } from '../types/event';
import { ArrowUp, ArrowDown, Filter, XCircle } from 'lucide-react';

interface FilterState {
  category: string;
  dateFrom: string;
  dateTo: string;
  upcoming: boolean;
  sort: 'asc' | 'desc';
}

interface EventFiltersProps {
  initialFilters: FilterState;
  onApply: (newFilters: FilterState) => void;
}

export default function EventFilters({ initialFilters, onApply }: EventFiltersProps) {
  // Локальное состояние-черновик
  const [draft, setDraft] = useState<FilterState>(initialFilters);

  // Синхронизируем черновик, если внешние фильтры изменились (например, при первой загрузке из URL)
  useEffect(() => {
    setDraft(initialFilters);
  }, [initialFilters]);

  const handleChange = (updates: Partial<FilterState>) => {
    setDraft((prev) => {
      const next = { ...prev, ...updates };
      // Взаимоисключающая логика: если включили "предстоящие", очищаем даты, и наоборот
      if (updates.upcoming !== undefined) {
        if (next.upcoming) {
          next.dateFrom = '';
          next.dateTo = '';
        }
      } else if (updates.dateFrom !== undefined || updates.dateTo !== undefined) {
        next.upcoming = false;
      }
      return next;
    });
  };

  const handleApply = () => {
    onApply(draft);
  };

  const handleReset = () => {
    const defaultFilters: FilterState = {
      category: '',
      dateFrom: '',
      dateTo: '',
      upcoming: false,
      sort: 'asc',
    };
    setDraft(defaultFilters);
    onApply(defaultFilters);
  };

  return (
    <div className="mb-6 flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-end gap-4">
        {/* Категория */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-gray-500">Категория</label>
          <select
            value={draft.category}
            onChange={(e) => handleChange({ category: e.target.value })}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">Все категории</option>
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Даты */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-gray-500">С</label>
          <input
            type="date"
            value={draft.dateFrom}
            disabled={draft.upcoming}
            onChange={(e) => handleChange({ dateFrom: e.target.value })}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 disabled:bg-gray-100 disabled:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-gray-500">По</label>
          <input
            type="date"
            value={draft.dateTo}
            disabled={draft.upcoming}
            onChange={(e) => handleChange({ dateTo: e.target.value })}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 disabled:bg-gray-100 disabled:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {/* Переключатель "Предстоящие" */}
        <div className="flex items-center gap-2 pb-0.5">
          <input
            type="checkbox"
            id="upcoming"
            checked={draft.upcoming}
            onChange={(e) => handleChange({ upcoming: e.target.checked })}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="upcoming" className="text-sm font-medium text-gray-700">
            Только предстоящие
          </label>
        </div>
      </div>

      {/* Нижняя панель: Сортировка и Кнопки действий */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-100 pt-3 gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-500">Сортировка:</span>
          <button
            type="button"
            onClick={() => handleChange({ sort: draft.sort === 'asc' ? 'desc' : 'asc' })}
            className="flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 transition-colors hover:bg-gray-50"
          >
            {draft.sort === 'asc' ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
            {draft.sort === 'asc' ? 'Сначала ближайшие' : 'Сначала дальние'}
          </button>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            <XCircle size={16} />
            Сбросить
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 shadow-sm"
          >
            <Filter size={16} />
            Применить фильтры
          </button>
        </div>
      </div>
    </div>
  );
}
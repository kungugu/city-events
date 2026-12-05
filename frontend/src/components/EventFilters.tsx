import { useState, useEffect } from 'react';
import { CATEGORY_LABELS } from '../types/event';
import { ArrowUp, ArrowDown, RotateCcw } from 'lucide-react';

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
  const [draft, setDraft] = useState<FilterState>(initialFilters);

  useEffect(() => {
    setDraft(initialFilters);
  }, [initialFilters]);

  const handleChange = (updates: Partial<FilterState>) => {
    setDraft((prev) => {
      const next = { ...prev, ...updates };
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

  const handleApply = () => onApply(draft);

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
    <section className="border-b border-border bg-white">
      <div className="mx-auto max-w-6xl px-6 py-6">
        {/* Заголовок панели */}
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-primary-text">Найди своё событие</h2>
            <p className="text-xs text-muted-light">Настрой поиск под себя</p>
          </div>
          <span className="text-xs font-medium uppercase tracking-wide text-muted-light">
            Фильтры и поиск
          </span>
        </div>

        {/* Поля фильтров */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          {/* Категория */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-muted-light">
              Категория
            </label>
            <select
              value={draft.category}
              onChange={(e) => handleChange({ category: e.target.value })}
              className="rounded-lg border border-border bg-warm-bg px-3 py-2 text-sm text-primary-text focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            >
              <option value="">Все категории</option>
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Дата с */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-muted-light">
              Дата с
            </label>
            <input
              type="date"
              value={draft.dateFrom}
              disabled={draft.upcoming}
              onChange={(e) => handleChange({ dateFrom: e.target.value })}
              className="rounded-lg border border-border bg-warm-bg px-3 py-2 text-sm text-primary-text disabled:opacity-50 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            />
          </div>

          {/* Дата по */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-muted-light">
              Дата по
            </label>
            <input
              type="date"
              value={draft.dateTo}
              disabled={draft.upcoming}
              onChange={(e) => handleChange({ dateTo: e.target.value })}
              className="rounded-lg border border-border bg-warm-bg px-3 py-2 text-sm text-primary-text disabled:opacity-50 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            />
          </div>

          {/* Только предстоящие */}
          <div className="flex items-end">
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-warm-bg px-3 py-2 transition-colors hover:bg-lavender">
              <input
                type="checkbox"
                checked={draft.upcoming}
                onChange={(e) => handleChange({ upcoming: e.target.checked })}
                className="h-4 w-4 rounded border-border text-brand focus:ring-brand"
              />
              <span className="text-sm font-medium text-primary-text">
                Только предстоящие
              </span>
            </label>
          </div>

          {/* Кнопка "Показать" */}
          <div className="flex items-end">
            <button
              type="button"
              onClick={handleApply}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
            >
              Показать
              <ArrowUp size={14} className="-rotate-45" />
            </button>
          </div>
        </div>

        {/* Сортировка и сброс */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <div className="flex items-center gap-2 text-sm text-muted">
            <span className="font-medium">Сортировка:</span>
            <button
              type="button"
              onClick={() => handleChange({ sort: draft.sort === 'asc' ? 'desc' : 'asc' })}
              className="flex items-center gap-1.5 text-brand hover:text-brand-hover"
            >
              {draft.sort === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
              {draft.sort === 'asc' ? 'Сначала ближайшие' : 'Сначала дальние'}
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 text-sm text-muted-light hover:text-primary-text transition-colors"
          >
            <RotateCcw size={14} />
            Сбросить фильтры
          </button>
        </div>
      </div>
    </section>
  );
}
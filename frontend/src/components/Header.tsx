import { MapPin, Plus } from 'lucide-react';

interface HeaderProps {
  onAddEvent: () => void;
}

export default function Header({ onAddEvent }: HeaderProps) {
  return (
    <header className="border-b border-border bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        {/* Логотип */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-lg font-bold text-white">
            А
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold leading-tight text-primary-text">
              АфишаГорода
            </span>
            <span className="text-xs text-muted-light">
              твой город, твои события
            </span>
          </div>
        </div>

        {/* Навигация */}
        <nav className="hidden items-center gap-8 md:flex">
          <a href="#" className="text-sm font-medium text-brand">
            Все события
          </a>
          <a href="#" className="text-sm font-medium text-muted hover:text-primary-text transition-colors">
            О проекте
          </a>
        </nav>

        {/* Кнопки */}
        <div className="flex items-center gap-3">
          <button
            onClick={onAddEvent}
            className="flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            <Plus size={16} />
            Добавить мероприятие
          </button>
          <button className="flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-primary-text transition-colors hover:bg-warm-bg">
            <MapPin size={16} className="text-brand" />
            Мой город
          </button>
        </div>
      </div>
    </header>
  );
}
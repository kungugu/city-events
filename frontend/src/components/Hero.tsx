import { Sparkles } from 'lucide-react';

export default function Hero() {
  return (
    <section className="border-b border-border bg-white">
      <div className="mx-auto max-w-6xl px-6 py-8 md:py-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-2xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-light">
              Городская культура · Встречи · Впечатления
            </p>
            <h1 className="text-4xl font-extrabold leading-tight text-primary-text md:text-5xl">
              Твой город.
              <br />
              <span className="text-brand">Твои события.</span>
            </h1>
            <p className="mt-3 text-base text-muted">
              Находи места, людей и впечатления, ради которых хочется выйти из дома.
            </p>
          </div>

          <div className="rounded-xl bg-lavender p-4 md:w-64">
            <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-brand">
              <Sparkles size={14} />
              Город живёт
            </div>
            <p className="text-sm leading-relaxed text-primary-text">
              Каждый день — повод открыть что-то новое.
            </p>
            <p className="mt-1.5 text-xs font-medium uppercase tracking-wide text-muted-light">
              Культура · Музыка · Люди
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
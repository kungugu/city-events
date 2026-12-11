import { MessageCircle, GraduationCap, Heart } from 'lucide-react';

interface AboutProps {
  onBack: () => void;
}

const teamMembers = [
  {
    name: 'Аверьянова Екатерина Алексеевна',
    role: 'Тимлид / Архитектор',
    photo: '/images/team/member1.jpg',
    telegram: '@trixy_av',
    telegramLink: 'https://t.me/username1',
  },
  {
    name: 'Кунгуров Никита Александрович',
    role: 'Бэкенд-разработчик',
    photo: '/images/team/member2.jpg',
    telegram: '@iamkungugu',
    telegramLink: 'https://t.me/username1',
  },
  {
    name: 'Петрова Александра Олеговна',
    role: 'Фронтенд-разработчик',
    photo: '/images/team/member3.jpg',
    telegram: '@shussssssss',
    telegramLink: 'https://t.me/username1',
  },
  {
    name: 'Стрепеткова Дарья Евгеньевна',
    role: 'Продакт-менеджер',
    photo: '/images/team/member4.jpg',
    telegram: '@dawwwr',
    telegramLink: 'https://t.me/username1',
  },
  {
    name: 'Тавлиярова Сафира Ильдаровна',
    role: 'Фулстек-разработчик / DevOps',
    photo: '/images/team/member5.jpg',
    telegram: '@Safira_Tavliyarova',
    telegramLink: 'https://t.me/username1',
  },
];

export default function About({ onBack }: AboutProps) {
  return (
    <div className="bg-warm-bg">
      {/* Hero-блок с описанием проекта */}
      <section className="bg-white border-b border-border">
        <div className="mx-auto max-w-6xl px-6 py-12 md:py-16">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-extrabold text-primary-text leading-tight mb-4">
              О проекте <span className="text-brand">АфишаГорода</span>
            </h1>
            <p className="text-lg text-muted leading-relaxed">
              Веб-приложение для публикации объявлений о мероприятиях с фильтрацией
              по категории и дате и отбором предстоящих событий.
            </p>
          </div>
        </div>
      </section>

      {/* О проекте */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="rounded-2xl border border-border bg-white p-8 max-w-3xl">
          <h2 className="text-2xl font-bold text-primary-text mb-4">
            Для чего это нужно
          </h2>
          <p className="text-muted leading-relaxed mb-4">
            Организатору (клуб, вуз, районный центр) нужно публиковать мероприятия:
            что, когда, где. Посетителям — удобно смотреть, что происходит впереди.
          </p>
          <p className="text-muted leading-relaxed">
            Соцсети перемешивают объявления с лентой — здесь ровно афиша с фильтрами.
            Результат — настоящий небольшой продукт с сервером и базой данных,
            на котором команда учится связке «React-интерфейс → REST API → запросы к БД»
            целиком, а не по отдельности.
          </p>
        </div>
      </section>

      {/* Технологии */}
      <section className="mx-auto max-w-6xl px-6 pb-12">
        <div className="rounded-2xl border border-border bg-white p-8">
          <h2 className="text-2xl font-bold text-primary-text mb-6">
            Технологический стек
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="rounded-xl bg-lavender p-4 text-center">
              <div className="text-2xl font-bold text-brand mb-1">React</div>
              <div className="text-xs text-muted-light">Фронтенд</div>
            </div>
            <div className="rounded-xl bg-lavender p-4 text-center">
              <div className="text-2xl font-bold text-brand mb-1">TypeScript</div>
              <div className="text-xs text-muted-light">Типизация</div>
            </div>
            <div className="rounded-xl bg-lavender p-4 text-center">
              <div className="text-2xl font-bold text-brand mb-1">C++</div>
              <div className="text-xs text-muted-light">Бэкенд (Drogon)</div>
            </div>
            <div className="rounded-xl bg-lavender p-4 text-center">
              <div className="text-2xl font-bold text-brand mb-1">PostgreSQL</div>
              <div className="text-xs text-muted-light">База данных</div>
            </div>
          </div>
        </div>
      </section>

      {/* Блок благодарностей — 2 карточки */}
      <section className="mx-auto max-w-6xl px-6 pb-12">
        <h2 className="text-2xl font-bold text-primary-text mb-6 text-center">
          Благодарность
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {/* Университет и партнеры */}
          <div className="rounded-2xl border border-border bg-white p-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-lavender text-brand mx-auto mb-4">
              <GraduationCap size={28} />
            </div>
            <h3 className="text-base font-bold text-primary-text mb-2">
              ТОП ИТ ПРО
            </h3>
            <p className="text-sm text-muted leading-relaxed">
                Благодарим Университет ИТМО и многочисленных партнеров программы ТОП ИТ ПРО за предоставленную возможность получения бесценного опыта  в разработке настоящего веб-приложения в рамках командной работы!

            </p>
          </div>

          {/* Ментор */}
          <div className="rounded-2xl border border-border bg-white p-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-lavender text-brand mx-auto mb-4">
              <Heart size={28} />
            </div>
            <h3 className="text-base font-bold text-primary-text mb-2">
              Ментору
            </h3>
            <p className="text-sm text-muted leading-relaxed">
                Выражаем благодарность Сергею Евгеньевичу Владу - за помощь как в технических аспектах, так и в организации рабочего процесса!

            </p>
          </div>
        </div>
      </section>

      {/* Команда — карточки-профили с круглыми фотками */}
      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="mb-8">
          <h2 className="text-3xl font-extrabold text-primary-text mb-2">
            Наша команда
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {teamMembers.map((member, index) => (
            <div
              key={index}
              className="flex flex-col items-center text-center p-6 rounded-2xl border border-border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              {/* Круглая фотка */}
              <div className="relative h-24 w-24 mb-4">
                <img
                  src={member.photo}
                  alt={member.name}
                  onError={(e) => {
                    const target = e.currentTarget as HTMLImageElement;
                    target.style.display = 'none';
                    const parent = target.parentElement;
                    if (parent) {
                      const initials = member.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2);
                      parent.innerHTML = `
                        <div class="flex h-full w-full items-center justify-center rounded-full bg-lavender text-2xl font-bold text-brand">
                          ${initials}
                        </div>
                      `;
                    }
                  }}
                  className="h-full w-full rounded-full object-cover border-2 border-border"
                />
              </div>

              {/* Имя и роль */}
              <h3 className="text-sm font-bold text-primary-text leading-snug mb-1">
                {member.name}
              </h3>
              <p className="text-xs text-brand font-semibold mb-4">
                {member.role}
              </p>

              {/* Telegram */}
              {member.telegram && (
                <a
                  href={member.telegramLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-full bg-warm-bg px-3 py-1.5 text-xs text-muted-light hover:bg-lavender hover:text-brand transition-colors"
                >
                  <MessageCircle size={14} />
                  {member.telegram}
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
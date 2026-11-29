import { Event } from '../types/event';

const today = new Date();
const formatDate = (daysOffset: number): string => {
  const d = new Date(today);
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
};

export const mockEvents: Event[] = [
  {
    id: '1',
    title: 'Джазовый вечер в парке',
    date: formatDate(2),
    location: 'Центральный парк, сцена у фонтана',
    description: 'Приглашаем на открытый концерт джазовой музыки. Выступят лучшие музыканты города. Вход свободный, приносите пледы и хорошее настроение.',
    category: 'concert',
    publishedAt: formatDate(-5),
  },
  {
    id: '2',
    title: 'Лекция: Искусственный интеллект в медицине',
    date: formatDate(5),
    location: 'Университет, аудитория 301',
    description: 'Профессор Иванов расскажет о том, как ИИ меняет диагностику заболеваний. Разберём реальные кейсы и поговорим об этике.',
    category: 'lecture',
    publishedAt: formatDate(-3),
  },
  {
    id: '3',
    title: 'Выставка современного искусства «Грани»',
    date: formatDate(0),
    location: 'Галерея «Арт-Пространство»',
    description: 'Коллективная выставка молодых художников. Работы в техниках живописи, скульптуры и цифрового искусства. Открыта ежедневно с 10:00 до 20:00.',
    category: 'exhibition',
    publishedAt: formatDate(-10),
  },
  {
    id: '4',
    title: 'Городской марафон',
    date: formatDate(14),
    location: 'Набережная, старт у моста',
    description: 'Ежегодный марафон на 5, 10 и 21 км. Регистрация открыта. Победители получат медали и призы от спонсоров.',
    category: 'sport',
    publishedAt: formatDate(-7),
  },
  {
    id: '5',
    title: 'Спектакль «Три сестры»',
    date: formatDate(7),
    location: 'Драматический театр, большая сцена',
    description: 'Новая постановка пьесы Чехова в современном прочтении. Режиссёр — Мария Петрова. Начало в 19:00.',
    category: 'theater',
    publishedAt: formatDate(-4),
  },
  {
    id: '6',
    title: 'Ночь кино: ретроспектива Тарковского',
    date: formatDate(3),
    location: 'Кинотеатр «Звезда»',
    description: 'Показ трёх фильмов Андрея Тарковского с обсуждением. «Сталкер», «Зеркало», «Солярис». Начало в 21:00.',
    category: 'cinema',
    publishedAt: formatDate(-2),
  },
  {
    id: '7',
    title: 'Фестиваль уличной еды',
    date: formatDate(10),
    location: 'Площадь Революции',
    description: 'Более 30 фудтраков с кухнями мира. Живая музыка, мастер-классы по кулинарии и зона для детей. С 12:00 до 22:00.',
    category: 'festival',
    publishedAt: formatDate(-6),
  },
  {
    id: '8',
    title: 'Мастер-класс по керамике',
    date: formatDate(1),
    location: 'Студия «Глина», ул. Ленина 15',
    description: 'Научитесь создавать посуду из глины своими руками. Все материалы включены. Длительность 3 часа. Группы до 8 человек.',
    category: 'workshop',
    publishedAt: formatDate(-1),
  },
  {
    id: '9',
    title: 'Встреча IT-сообщества: TypeScript для начинающих',
    date: formatDate(-2),
    location: 'Коворкинг «Точка», 3 этаж',
    description: 'Разберём основы TypeScript, разницу с JavaScript и напишем первое приложение. Подойдёт для новичков. Начало в 18:30.',
    category: 'meetup',
    publishedAt: formatDate(-8),
  },
  {
    id: '10',
    title: 'Благотворительный концерт для приюта животных',
    date: formatDate(4),
    location: 'ДК «Современник»',
    description: 'Все собранные средства пойдут на корм и лечение животных из городского приюта. Выступят местные музыканты и детские коллективы.',
    category: 'charity',
    publishedAt: formatDate(-3),
  },
  {
    id: '11',
    title: 'Рок-концерт: «Эхо гор»',
    date: formatDate(20),
    location: 'Клуб «Подвал»',
    description: 'Группа «Эхо гор» представит новый альбом. Поддержку окажут местные коллективы. Начало в 20:00, 18+.',
    category: 'concert',
    publishedAt: formatDate(-1),
  },
  {
    id: '12',
    title: 'Лекция: История космонавтики',
    date: formatDate(-5),
    location: 'Планетарий, лекционный зал',
    description: 'От Циолковского до SpaceX — путь человечества к звёздам. Лектор — кандидат физико-математических наук.',
    category: 'lecture',
    publishedAt: formatDate(-14),
  },
];

CREATE TABLE categories (
    id   SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
);

CREATE TABLE events (
    id          SERIAL PRIMARY KEY,
    title       TEXT NOT NULL,
    description TEXT,
    place       TEXT,
    category_id INT REFERENCES categories(id),
    starts_at   TIMESTAMPTZ NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO categories (name) VALUES ('Бэкенд'), ('Музыка'), ('Спорт');
INSERT INTO events (title, place, category_id, starts_at)
VALUES ('Сходка любителей бэкенда на c++', 'Кронва', 1, now() + interval '3 days');
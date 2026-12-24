-- Структура базы данных. Выполняется один раз в Supabase (SQL Editor)

-- Профиль пользователя. id совпадает с id аккаунта в системе входа
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  avatar_url text,
  created_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[A-Za-z0-9_]{3,30}$')
);

-- Имя уникально без учёта регистра: Anna и anna считаются одним именем
create unique index profiles_username_lower_idx on public.profiles (lower(username));

-- Фото
create table public.photos (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  description text not null default '' check (char_length(description) <= 500),
  created_at timestamptz not null default now()
);

-- Картинки фото: у одного фото их может быть несколько, position задаёт порядок
create table public.photo_images (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references public.photos (id) on delete cascade,
  url text not null,
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  position integer not null default 0 check (position >= 0),
  unique (photo_id, position)
);

-- Лайки: пара пользователь + фото уникальна, дважды лайкнуть нельзя
create table public.photo_likes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  photo_id uuid not null references public.photos (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, photo_id)
);

-- Комментарии
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references public.photos (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  text text not null check (char_length(text) between 1 and 300),
  created_at timestamptz not null default now()
);

-- Сохранённые фото: пара пользователь + фото уникальна
create table public.saved_photos (
  user_id uuid not null references public.profiles (id) on delete cascade,
  photo_id uuid not null references public.photos (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, photo_id)
);

-- Индексы ускоряют выборки, которые делает сайт
create index photos_created_at_idx on public.photos (created_at desc);
create index photos_owner_idx on public.photos (owner_id, created_at desc);
create index photo_likes_photo_idx on public.photo_likes (photo_id);
create index comments_photo_idx on public.comments (photo_id, created_at desc);
create index comments_author_idx on public.comments (author_id);

-- Защита строк включена, правил пока нет: таблицы закрыты для всех.
-- Правила появятся в policies.sql
alter table public.profiles enable row level security;
alter table public.photos enable row level security;
alter table public.photo_images enable row level security;
alter table public.photo_likes enable row level security;
alter table public.comments enable row level security;
alter table public.saved_photos enable row level security;

-- При регистрации создаёт профиль. Имя берётся из данных регистрации (username);
-- если его нет, подставляется user_ и начало id
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'username', ''), 'user_' || substr(new.id::text, 1, 8))
  );
  return new;
end;
$$;

-- Функцию вызывает только триггер, напрямую через API она недоступна
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

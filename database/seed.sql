-- Демо-данные для разработки: 4 пользователя, 13 фото, лайки и комментарии.
-- Требуется: в Authentication > Users созданы anna, oleg, mila, ivan @example.com.
-- Запускать один раз: фото и картинки связываются по названию,
-- при повторном запуске они задвоятся

-- Триггер при регистрации даёт имена вида user_1a2b3c4d, заменяем на настоящие
update public.profiles set username = 'anna' where id = (select id from auth.users where email = 'anna@example.com');
update public.profiles set username = 'oleg' where id = (select id from auth.users where email = 'oleg@example.com');
update public.profiles set username = 'mila' where id = (select id from auth.users where email = 'mila@example.com');
update public.profiles set username = 'ivan' where id = (select id from auth.users where email = 'ivan@example.com');

-- Название служит ключом для связей ниже, поэтому оно должно быть уникальным.
-- created_at задан вручную, чтобы лента шла в фиксированном порядке
insert into public.photos (owner_id, title, description, created_at)
select p.id, v.title, v.description, v.created_at::timestamptz
from (values
  ('anna', 'Neon raccoon',          'Digital art in blue and violet.',          '2026-12-18T10:00:00Z'),
  ('oleg', 'Lion portrait',         'A close look at the king of the savanna.', '2026-12-17T16:30:00Z'),
  ('mila', 'Wolf on a rock',        'Waiting at sunset.',                       '2026-12-16T09:15:00Z'),
  ('ivan', 'Hidden waterfall',      'A forest canyon after the rain.',          '2026-12-15T12:45:00Z'),
  ('anna', 'Turquoise coast',       'Clear water between the rocks.',           '2026-12-14T08:20:00Z'),
  ('oleg', 'Wildflower field',      'Summer evening in the countryside.',       '2026-12-13T18:10:00Z'),
  ('mila', 'Curious kitten',        '',                                         '2026-12-12T14:00:00Z'),
  ('ivan', 'Light burst',           'An abstract explosion of color.',          '2026-12-11T20:35:00Z'),
  ('anna', 'Spring bouquet',        'Tulips, roses and gerberas.',              '2026-12-10T11:05:00Z'),
  ('oleg', 'Raccoon in the leaves', '',                                         '2026-12-09T15:50:00Z'),
  ('mila', 'Mountain lake',         'Morning reflection.',                      '2026-12-08T07:25:00Z'),
  ('ivan', 'Ladybug',               'A macro shot.',                            '2026-12-07T13:40:00Z'),
  ('anna', 'Frozen texture',        'Ice close up.',                            '2026-12-06T19:00:00Z')
) as v(username, title, description, created_at)
join public.profiles p on p.username = v.username;

-- Пути относительные: файлы лежат в проекте, загружать их в Storage не нужно.
-- width и height нужны сетке, чтобы занять место до загрузки картинки.
-- Три фото с несколькими картинками, порядок задаёт position.
-- Одни и те же файлы повторно используются в разных фото (photo-06, 10, 11, 12)
insert into public.photo_images (photo_id, url, width, height, position)
select ph.id, v.url, v.width, v.height, v.position
from (values
  ('Neon raccoon',          'assets/images/samples/photo-01.jpg', 422, 727, 0),
  ('Neon raccoon',          'assets/images/samples/photo-10.jpg', 280, 498, 1),
  ('Lion portrait',         'assets/images/samples/photo-02.jpg', 300, 300, 0),
  ('Wolf on a rock',        'assets/images/samples/photo-03.jpg', 370, 540, 0),
  ('Hidden waterfall',      'assets/images/samples/photo-04.jpg', 429, 715, 0),
  ('Hidden waterfall',      'assets/images/samples/photo-06.jpg', 316, 632, 1),
  ('Hidden waterfall',      'assets/images/samples/photo-11.jpg', 669, 457, 2),
  ('Turquoise coast',       'assets/images/samples/photo-05.jpg', 547, 365, 0),
  ('Wildflower field',      'assets/images/samples/photo-06.jpg', 316, 632, 0),
  ('Curious kitten',        'assets/images/samples/photo-07.jpg', 565, 353, 0),
  ('Light burst',           'assets/images/samples/photo-08.jpg', 738, 414, 0),
  ('Spring bouquet',        'assets/images/samples/photo-09.jpg', 458, 670, 0),
  ('Spring bouquet',        'assets/images/samples/photo-12.jpg', 272, 185, 1),
  ('Raccoon in the leaves', 'assets/images/samples/photo-10.jpg', 280, 498, 0),
  ('Mountain lake',         'assets/images/samples/photo-11.jpg', 669, 457, 0),
  ('Ladybug',               'assets/images/samples/photo-12.jpg', 272, 185, 0),
  ('Frozen texture',        'assets/images/samples/photo-13.jpg', 275, 183, 0)
) as v(title, url, width, height, position)
join public.photos ph on ph.title = v.title;

-- Пара (пользователь, фото) уникальна, дубликат вызовет ошибку
insert into public.photo_likes (user_id, photo_id)
select p.id, ph.id
from (values
  ('oleg', 'Neon raccoon'),     ('mila', 'Neon raccoon'),     ('ivan', 'Neon raccoon'),
  ('anna', 'Lion portrait'),    ('mila', 'Lion portrait'),
  ('anna', 'Wolf on a rock'),
  ('anna', 'Hidden waterfall'), ('oleg', 'Hidden waterfall'), ('mila', 'Hidden waterfall'), ('ivan', 'Hidden waterfall'),
  ('oleg', 'Turquoise coast'),
  ('mila', 'Spring bouquet'),   ('ivan', 'Spring bouquet'),
  ('anna', 'Mountain lake'),    ('oleg', 'Mountain lake')
) as v(username, title)
join public.profiles p on p.username = v.username
join public.photos ph on ph.title = v.title;

-- Даты комментариев позже дат фото, чтобы они выглядели правдоподобно
insert into public.comments (photo_id, author_id, text, created_at)
select ph.id, p.id, v.text, v.created_at::timestamptz
from (values
  ('Neon raccoon',     'oleg', 'The colors are incredible.',            '2026-12-18T12:10:00Z'),
  ('Neon raccoon',     'mila', 'Looks like a poster from a game.',      '2026-12-18T15:42:00Z'),
  ('Neon raccoon',     'ivan', 'Where can I find more of this artist?', '2026-12-19T08:05:00Z'),
  ('Lion portrait',    'anna', 'Those eyes are unreal.',                '2026-12-17T18:20:00Z'),
  ('Lion portrait',    'ivan', 'Great detail on the mane.',             '2026-12-18T09:30:00Z'),
  ('Hidden waterfall', 'anna', 'I want to go there.',                   '2026-12-15T14:00:00Z'),
  ('Hidden waterfall', 'oleg', 'Is this a national park?',              '2026-12-15T16:25:00Z'),
  ('Hidden waterfall', 'mila', 'So green and peaceful.',                '2026-12-16T07:45:00Z'),
  ('Hidden waterfall', 'anna', 'Beautiful shot.',                       '2026-12-17T10:15:00Z'),
  ('Spring bouquet',   'oleg', 'Perfect colors for spring.',            '2026-12-10T17:30:00Z')
) as v(title, username, text, created_at)
join public.photos ph on ph.title = v.title
join public.profiles p on p.username = v.username;

-- Хранилище картинок: бакет photos и правила доступа.
-- Выполняется один раз после policies.sql

-- Публичный бакет: картинки открываются по прямой ссылке без входа.
-- Лимит 5 МБ на файл (5 * 1024 * 1024)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

-- Путь файла: <id пользователя>/<имя файла>, первая папка должна совпадать с id вошедшего
create policy "Users upload to their own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users delete from their own folder"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Удаление через API читает объект перед удалением, поэтому нужно и чтение своей папки.
-- Чтение по публичной ссылке от этого правила не зависит
create policy "Users read their own folder"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
  
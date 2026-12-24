-- Права и правила доступа. Выполняется один раз после schema.sql.
-- Повторный запуск выдаст ошибку "policy already exists"

-- Забираем все права у гостей (anon) и вошедших (authenticated),
-- ниже выдаём только нужные
revoke all on
  public.profiles, public.photos, public.photo_images,
  public.photo_likes, public.comments, public.saved_photos
from anon, authenticated;

-- Чтение: профили, фото, картинки, лайки и комментарии видят все.
-- Сохранённые фото видит только владелец
grant select on
  public.profiles, public.photos, public.photo_images,
  public.photo_likes, public.comments
to anon, authenticated;
grant select on public.saved_photos to authenticated;

-- Запись только для вошедших. В скобках перечислены столбцы, которые можно задавать:
-- id и created_at всегда ставит база
grant update (username, avatar_url) on public.profiles to authenticated;

grant insert (owner_id, title, description), update (title, description)
  on public.photos to authenticated;
grant delete on public.photos to authenticated;

grant insert (photo_id, url, width, height, position) on public.photo_images to authenticated;
grant delete on public.photo_images to authenticated;

grant insert (user_id, photo_id) on public.photo_likes to authenticated;
grant delete on public.photo_likes to authenticated;

grant insert (photo_id, author_id, text) on public.comments to authenticated;
grant delete on public.comments to authenticated;

grant insert (user_id, photo_id) on public.saved_photos to authenticated;
grant delete on public.saved_photos to authenticated;

-- Правила строк. auth.uid() это id вошедшего пользователя.
-- Запись (select auth.uid()) вычисляется один раз на запрос, а не для каждой строки

-- profiles
create policy "Profiles are visible to everyone"
  on public.profiles for select to anon, authenticated
  using (true);

create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- photos
create policy "Photos are visible to everyone"
  on public.photos for select to anon, authenticated
  using (true);

create policy "Users add photos as themselves"
  on public.photos for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "Users update their own photos"
  on public.photos for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "Users delete their own photos"
  on public.photos for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- photo_images: менять можно только картинки своих фото
create policy "Images are visible to everyone"
  on public.photo_images for select to anon, authenticated
  using (true);

create policy "Users add images to their own photos"
  on public.photo_images for insert to authenticated
  with check (exists (
    select 1 from public.photos
    where photos.id = photo_images.photo_id
      and photos.owner_id = (select auth.uid())
  ));

create policy "Users delete images of their own photos"
  on public.photo_images for delete to authenticated
  using (exists (
    select 1 from public.photos
    where photos.id = photo_images.photo_id
      and photos.owner_id = (select auth.uid())
  ));

-- photo_likes
create policy "Likes are visible to everyone"
  on public.photo_likes for select to anon, authenticated
  using (true);

create policy "Users like as themselves"
  on public.photo_likes for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users remove their own likes"
  on public.photo_likes for delete to authenticated
  using ((select auth.uid()) = user_id);

-- comments
create policy "Comments are visible to everyone"
  on public.comments for select to anon, authenticated
  using (true);

create policy "Users comment as themselves"
  on public.comments for insert to authenticated
  with check ((select auth.uid()) = author_id);

create policy "Users delete their own comments"
  on public.comments for delete to authenticated
  using ((select auth.uid()) = author_id);

-- saved_photos: чужие сохранения не видны никому
create policy "Users see their own saved photos"
  on public.saved_photos for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users save photos as themselves"
  on public.saved_photos for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users remove their own saved photos"
  on public.saved_photos for delete to authenticated
  using ((select auth.uid()) = user_id);

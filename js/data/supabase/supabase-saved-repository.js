import { getSupabaseClient } from "./supabase-client.js";

// Код PostgreSQL: нарушена уникальность (фото уже сохранено)
const UNIQUE_VIOLATION = "23505";

// Хранилище сохранённых фото в Supabase, методы как у MockSavedRepository.
// Правила базы показывают пользователю только его записи
export class SupabaseSavedRepository {
  // Id фото, сохранённых пользователем
  async getSavedPhotoIds(userId) {
    const client = await getSupabaseClient();
    const { data, error } = await client
      .from("saved_photos")
      .select("photo_id")
      .eq("user_id", userId);

    if (error) {
      throw error;
    }
    return data.map((row) => row.photo_id);
  }

  // Повторное сохранение не считается ошибкой
  async addSaved({ userId, photoId }) {
    const client = await getSupabaseClient();
    const { error } = await client
      .from("saved_photos")
      .insert({ user_id: userId, photo_id: photoId });

    if (error && error.code !== UNIQUE_VIOLATION) {
      throw error;
    }
  }

  async removeSaved({ userId, photoId }) {
    const client = await getSupabaseClient();
    const { error } = await client
      .from("saved_photos")
      .delete()
      .eq("user_id", userId)
      .eq("photo_id", photoId);

    if (error) {
      throw error;
    }
  }
}

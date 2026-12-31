import { isUuid } from "../../core/utils/uuid.js";
import { getSupabaseClient } from "./supabase-client.js";

// Код PostgreSQL: нарушена уникальность (лайк уже есть)
const UNIQUE_VIOLATION = "23505";

// Хранилище лайков в Supabase, методы как у MockLikeRepository
export class SupabaseLikeRepository {
  // { count, isLikedByCurrentUser }; userId равен null, если пользователь не вошёл
  async getLikeInfo(photoId, userId) {
    if (!isUuid(photoId)) {
      return { count: 0, isLikedByCurrentUser: false };
    }

    const client = await getSupabaseClient();
    const [count, ownCount] = await Promise.all([
      this.#countLikes(client, photoId),
      userId ? this.#countLikes(client, photoId, userId) : 0,
    ]);

    return { count, isLikedByCurrentUser: ownCount > 0 };
  }

  // Повторный лайк того же пользователя не считается ошибкой
  async addLike({ userId, photoId }) {
    const client = await getSupabaseClient();
    const { error } = await client
      .from("photo_likes")
      .insert({ user_id: userId, photo_id: photoId });

    if (error && error.code !== UNIQUE_VIOLATION) {
      throw error;
    }
  }

  async removeLike({ userId, photoId }) {
    const client = await getSupabaseClient();
    const { error } = await client
      .from("photo_likes")
      .delete()
      .eq("user_id", userId)
      .eq("photo_id", photoId);

    if (error) {
      throw error;
    }
  }

  // head: true возвращает только число строк
  async #countLikes(client, photoId, userId = null) {
    let query = client
      .from("photo_likes")
      .select("*", { count: "exact", head: true })
      .eq("photo_id", photoId);

    if (userId) {
      query = query.eq("user_id", userId);
    }

    const { count, error } = await query;
    if (error) {
      throw error;
    }
    return count;
  }
}

import { isUuid } from "../../core/utils/uuid.js";
import { getSupabaseClient } from "./supabase-client.js";

// Хранилище лайков в Supabase, методы как у MockLikeRepository
export class SupabaseLikeRepository {
  // { count, isLikedByCurrentUser }.
  // TODO: флаг станет настоящим вместе со входом в аккаунт (часть 5)
  async getLikeInfo(photoId) {
    if (!isUuid(photoId)) {
      return { count: 0, isLikedByCurrentUser: false };
    }

    const client = await getSupabaseClient();

    // head: true возвращает только число строк
    const { count, error } = await client
      .from("photo_likes")
      .select("*", { count: "exact", head: true })
      .eq("photo_id", photoId);

    if (error) {
      throw error;
    }
    return { count, isLikedByCurrentUser: false };
  }
}

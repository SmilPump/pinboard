import { isUuid } from "../../core/utils/uuid.js";
import { mapComment } from "./supabase-mappers.js";
import { getSupabaseClient } from "./supabase-client.js";

// Поля комментария; автор берётся из profiles, !author_id задаёт связь
const COMMENT_COLUMNS = `
  id, text, created_at,
  author:profiles!author_id ( id, username, avatar_url )
`;

// Хранилище комментариев в Supabase, методы как у MockCommentRepository
export class SupabaseCommentRepository {
  // Комментарии фото, новые первыми
  async getComments(photoId) {
    if (!isUuid(photoId)) {
      return [];
    }

    const client = await getSupabaseClient();
    const { data, error } = await client
      .from("comments")
      .select(COMMENT_COLUMNS)
      .eq("photo_id", photoId)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }
    return data.map(mapComment);
  }

  // Правила базы разрешают добавлять комментарий только от своего имени
  async addComment({ photoId, authorId, text }) {
    const client = await getSupabaseClient();
    const { error } = await client
      .from("comments")
      .insert({ photo_id: photoId, author_id: authorId, text });

    if (error) {
      throw error;
    }
  }
}

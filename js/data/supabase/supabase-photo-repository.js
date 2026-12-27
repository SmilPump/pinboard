import { AppError } from "../../core/errors/app-error.js";
import { isUuid } from "../../core/utils/uuid.js";
import { mapPhoto } from "./supabase-mappers.js";
import { getSupabaseClient } from "./supabase-client.js";

// Поля фото; автор и картинки берутся из связанных таблиц.
// !owner_id задаёт связь с profiles
const PHOTO_COLUMNS = `
  id, title, description, created_at,
  owner:profiles!owner_id ( id, username, avatar_url ),
  images:photo_images ( id, url, width, height, position )
`;

// Хранилище фото в Supabase, методы как у MockPhotoRepository
export class SupabasePhotoRepository {
  // Порция ленты, новые первыми. Лишняя строка в запросе означает, что есть следующая порция
  async getPhotos({ offset, limit }) {
    const client = await getSupabaseClient();

    const { data, error } = await client
      .from("photos")
      .select(PHOTO_COLUMNS)
      .order("created_at", { ascending: false })
      .order("id")
      .range(offset, offset + limit);

    if (error) {
      throw error;
    }

    return {
      photos: data.slice(0, limit).map(mapPhoto),
      hasMore: data.length > limit,
    };
  }

  // Одно фото; если его нет, выбрасывает PHOTO_NOT_FOUND
  async getPhotoById(id) {
    if (!isUuid(id)) {
      throw new AppError("PHOTO_NOT_FOUND");
    }

    const client = await getSupabaseClient();
    const { data, error } = await client
      .from("photos")
      .select(PHOTO_COLUMNS)
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw error;
    }
    if (!data) {
      throw new AppError("PHOTO_NOT_FOUND");
    }
    return mapPhoto(data);
  }

  // Другие фото автора, новые первыми
  async getPhotosByOwner({ ownerId, excludePhotoId, limit }) {
    const client = await getSupabaseClient();
    const { data, error } = await client
      .from("photos")
      .select(PHOTO_COLUMNS)
      .eq("owner_id", ownerId)
      .neq("id", excludePhotoId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      throw error;
    }
    return data.map(mapPhoto);
  }
}

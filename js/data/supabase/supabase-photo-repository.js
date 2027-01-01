import { AppError } from "../../core/errors/app-error.js";
import { translateError } from "../../core/errors/error-translator.js";
import { isUuid } from "../../core/utils/uuid.js";
import { SupabaseImageStorage } from "./supabase-image-storage.js";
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
  #imageStorage = new SupabaseImageStorage();

  // Порция ленты, новые первыми
  async getPhotos(page) {
    return this.#loadPage((query) => query, page);
  }

  // Поиск по названию и описанию без учёта регистра.
  // Текст запроса уже очищен от служебных символов (search-query.js)
  async searchPhotos({ query, offset, limit }) {
    const pattern = `%${query}%`;
    return this.#loadPage(
      (photosQuery) => photosQuery.or(`title.ilike.${pattern},description.ilike.${pattern}`),
      { offset, limit }
    );
  }

  // Общая часть ленты и поиска: applyFilter добавляет условия к запросу.
  // Лишняя строка в запросе означает, что есть следующая порция
  async #loadPage(applyFilter, { offset, limit }) {
    const client = await getSupabaseClient();

    const { data, error } = await applyFilter(client.from("photos").select(PHOTO_COLUMNS))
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

  // images: список { blob, width, height }. Возвращает id нового фото.
  // Сначала файлы, потом записи в таблицах; при сбое всё загруженное удаляется
  async createPhoto({ ownerId, title, description, images }) {
    const client = await getSupabaseClient();
    const uploadedFiles = [];
    let photoId = null;

    try {
      for (const image of images) {
        const file = await this.#imageStorage.upload({ userId: ownerId, blob: image.blob });
        uploadedFiles.push({ ...file, width: image.width, height: image.height });
      }

      photoId = await this.#insertPhoto(client, { ownerId, title, description });
      await this.#insertImages(client, photoId, uploadedFiles);
      return photoId;
    } catch (error) {
      await this.#rollback(client, photoId, uploadedFiles);
      throw error;
    }
  }

  // Удаляет фото вместе с картинками; чужое фото база не удалит
  async deletePhoto(photoId) {
    const client = await getSupabaseClient();

    const { data: images, error: imagesError } = await client
      .from("photo_images")
      .select("url")
      .eq("photo_id", photoId);

    if (imagesError) {
      throw imagesError;
    }

    // Строки картинок, лайков и комментариев удаляются каскадом
    const { data: deleted, error } = await client
      .from("photos")
      .delete()
      .eq("id", photoId)
      .select("id");

    if (error) {
      throw error;
    }
    if (deleted.length === 0) {
      throw new AppError("ACCESS_DENIED");
    }

    // Фото уже удалено, сбой очистки файлов пользователю не показываем
    try {
      await this.#imageStorage.removeByUrls(images.map((image) => image.url));
    } catch (storageError) {
      translateError(storageError).logDetails();
    }
  }

  async #insertPhoto(client, { ownerId, title, description }) {
    const { data, error } = await client
      .from("photos")
      .insert({ owner_id: ownerId, title, description })
      .select("id")
      .single();

    if (error) {
      throw error;
    }
    return data.id;
  }

  async #insertImages(client, photoId, files) {
    const rows = files.map((file, position) => ({
      photo_id: photoId,
      url: file.url,
      width: file.width,
      height: file.height,
      position,
    }));

    const { error } = await client.from("photo_images").insert(rows);
    if (error) {
      throw error;
    }
  }

  // Откат неудачной загрузки. Сбой отката не скрывает исходную ошибку
  async #rollback(client, photoId, files) {
    try {
      if (photoId) {
        await client.from("photos").delete().eq("id", photoId);
      }
      await this.#imageStorage.remove(files.map((file) => file.path));
    } catch (error) {
      translateError(error).logDetails();
    }
  }
}

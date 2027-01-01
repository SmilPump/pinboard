import { APP_CONFIG } from "../../config/app-config.js";
import { getSupabaseClient } from "./supabase-client.js";

// Файлы картинок в бакете Supabase Storage
export class SupabaseImageStorage {
  // Загружает JPEG в папку пользователя. Возвращает { path, url }
  async upload({ userId, blob }) {
    const bucket = await this.#getBucket();
    const path = `${userId}/${crypto.randomUUID()}.jpg`;

    // Имена не повторяются, поэтому кэш браузера можно держать год
    const { error } = await bucket.upload(path, blob, {
      contentType: "image/jpeg",
      cacheControl: "31536000",
    });
    if (error) {
      throw error;
    }

    return { path, url: bucket.getPublicUrl(path).data.publicUrl };
  }

  // paths: пути файлов внутри бакета
  async remove(paths) {
    if (paths.length === 0) {
      return;
    }

    const bucket = await this.#getBucket();
    const { error } = await bucket.remove(paths);
    if (error) {
      throw error;
    }
  }

  // Удаляет файлы по публичным ссылкам; ссылки не на этот бакет (демо-фото) пропускаются
  async removeByUrls(urls) {
    const paths = urls.map((url) => this.#pathFromUrl(url)).filter(Boolean);
    await this.remove(paths);
  }

  async #getBucket() {
    const client = await getSupabaseClient();
    return client.storage.from(APP_CONFIG.storage.bucket);
  }

  // Ссылка вида .../storage/v1/object/public/<бакет>/<путь>
  #pathFromUrl(url) {
    const marker = `/object/public/${APP_CONFIG.storage.bucket}/`;
    const index = url.indexOf(marker);
    return index === -1 ? null : decodeURIComponent(url.slice(index + marker.length));
  }
}

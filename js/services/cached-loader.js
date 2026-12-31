import { APP_CONFIG } from "../config/app-config.js";
import { MemoryCache } from "../core/cache/memory-cache.js";
import { translateError } from "../core/errors/error-translator.js";

// Общая часть сервисов - кэш, перевод ошибок
export class CachedLoader {
  #cache = new MemoryCache(APP_CONFIG.cache.timeToLiveMs);

  // Берёт результат из кэша или  load. | ошибка приходит как AppError
  async load(key, load) {
    try {
      return await this.#cache.getOrLoad(key, load);
    } catch (error) {
      throw translateError(error);
    }
  }

  // Удаляет одну запись
  clearKey(key) {
    this.#cache.delete(key);
  }

  // Удаляет все записи с общим началом ключа, например "photos:feed"
  clearByPrefix(prefix) {
    this.#cache.deleteByPrefix(prefix);
  }
}

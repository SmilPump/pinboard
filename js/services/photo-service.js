import { APP_CONFIG } from "../config/app-config.js";
import { MemoryCache } from "../core/cache/memory-cache.js";
import { translateError } from "../core/errors/error-translator.js";
import { dataSource } from "../data/data-source.js";

const FEED_CACHE_PREFIX = "photos:feed";

// Правила работы с фото: порции ленты и кэш
class PhotoService {
  #repository;
  #cache = new MemoryCache(APP_CONFIG.cache.timeToLiveMs);

  constructor(repository) {
    this.#repository = repository;
  }

  // Возвращает { photos, hasMore } для порции номер pageIndex (с нуля).
  // Любая ошибка приходит наружу как AppError
  async getFeedPage(pageIndex) {
    const limit = APP_CONFIG.feed.pageSize;

    try {
      return await this.#cache.getOrLoad(`${FEED_CACHE_PREFIX}:${pageIndex}`, () =>
        this.#repository.getPhotos({ offset: pageIndex * limit, limit })
      );
    } catch (error) {
      throw translateError(error);
    }
  }

  // после добавления или удаления фото
  clearFeedCache() {
    this.#cache.deleteByPrefix(FEED_CACHE_PREFIX);
  }
}

export const photoService = new PhotoService(dataSource.photos);

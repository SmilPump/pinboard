import { APP_CONFIG } from "../config/app-config.js";
import { normalizeSearchQuery } from "../core/utils/search-query.js";
import { dataSource } from "../data/data-source.js";
import { CachedLoader } from "./cached-loader.js";

const FEED_CACHE_PREFIX = "photos:feed";
const OWNER_CACHE_PREFIX = "photos:owner";
const SEARCH_CACHE_PREFIX = "photos:search";

// Правила работы с фото: порции ленты, поиск, отдельные фото и кэш
class PhotoService {
  #repository;
  #loader = new CachedLoader();

  constructor(repository) {
    this.#repository = repository;
  }

  // Возвращает { photos, hasMore } для порции номер pageIndex (с нуля)
  async getFeedPage(pageIndex) {
    const limit = APP_CONFIG.feed.pageSize;

    return this.#loader.load(`${FEED_CACHE_PREFIX}:${pageIndex}`, () =>
      this.#repository.getPhotos({ offset: pageIndex * limit, limit })
    );
  }

  // Результаты поиска, порция номер pageIndex. Пустой запрос даёт пустой результат
  async searchPhotos(rawQuery, pageIndex) {
    const query = normalizeSearchQuery(rawQuery);
    if (!query) {
      return { photos: [], hasMore: false };
    }

    const limit = APP_CONFIG.feed.pageSize;
    return this.#loader.load(`${SEARCH_CACHE_PREFIX}:${query.toLowerCase()}:${pageIndex}`, () =>
      this.#repository.searchPhotos({ query, offset: pageIndex * limit, limit })
    );
  }

  // Если фото нет, выбрасывает AppError PHOTO_NOT_FOUND
  async getPhoto(id) {
    return this.#loader.load(`photo:${id}`, () => this.#repository.getPhotoById(id));
  }

  // Другие фото того же автора для страницы фото
  async getMorePhotosFromOwner(ownerId, excludePhotoId) {
    const limit = APP_CONFIG.photoPage.moreFromOwnerLimit;

    return this.#loader.load(`${OWNER_CACHE_PREFIX}:${ownerId}:${excludePhotoId}`, () =>
      this.#repository.getPhotosByOwner({ ownerId, excludePhotoId, limit })
    );
  }

  // Сбрасывает ленту, поиск и списки фото авторов; нужно после добавления или удаления фото
  clearFeedCache() {
    this.#loader.clearByPrefix(FEED_CACHE_PREFIX);
    this.#loader.clearByPrefix(OWNER_CACHE_PREFIX);
    this.#loader.clearByPrefix(SEARCH_CACHE_PREFIX);
  }
}

export const photoService = new PhotoService(dataSource.photos);

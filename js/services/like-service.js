import { AppError } from "../core/errors/app-error.js";
import { dataSource } from "../data/data-source.js";
import { CachedLoader } from "./cached-loader.js";

// Правила работы с лайками
class LikeService {
  #repository;
  #loader = new CachedLoader();

  constructor(repository) {
    this.#repository = repository;
  }

  // Возвращает { count, isLikedByCurrentUser }
  async getLikeInfo(photoId) {
    return this.#loader.load(`likes:${photoId}`, () => this.#repository.getLikeInfo(photoId));
  }

  // TODO: в части 5 здесь появится запись в базу. Пока входа нет, всегда отказ
  async toggleLike(photoId) {
    throw new AppError("AUTH_REQUIRED");
  }
}

export const likeService = new LikeService(dataSource.likes);

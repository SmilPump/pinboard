import { AppError } from "../core/errors/app-error.js";
import { translateError } from "../core/errors/error-translator.js";
import { dataSource } from "../data/data-source.js";
import { authService } from "./auth-service.js";
import { CachedLoader } from "./cached-loader.js";

// Правила работы с лайками
class LikeService {
  #repository;
  #loader = new CachedLoader();

  constructor(repository) {
    this.#repository = repository;
  }

  // { count, isLikedByCurrentUser }; для гостя флаг  false
  async getLikeInfo(photoId) {
    const user = await authService.getCurrentUser();
    const userId = user?.id ?? null;

    return this.#loader.load(this.#cacheKey(photoId, userId), () =>
      this.#repository.getLikeInfo(photoId, userId)
    );
  }

  // Ставит или снимает лайк вошедшего пользователя. без входа - AUTH_REQUIRED
  async setLiked(photoId, isLiked) {
    const user = await authService.getCurrentUser();
    if (!user) {
      throw new AppError("AUTH_REQUIRED");
    }

    try {
      if (isLiked) {
        await this.#repository.addLike({ userId: user.id, photoId });
      } else {
        await this.#repository.removeLike({ userId: user.id, photoId });
      }
    } catch (error) {
      throw translateError(error);
    } finally {
      this.#loader.clearKey(this.#cacheKey(photoId, user.id));
    }
  }

  #cacheKey(photoId, userId) {
    return `likes:${photoId}:${userId ?? "guest"}`;
  }
}

export const likeService = new LikeService(dataSource.likes);
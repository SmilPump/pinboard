import { APP_CONFIG } from "../config/app-config.js";
import { AppError } from "../core/errors/app-error.js";
import { translateError } from "../core/errors/error-translator.js";
import { dataSource } from "../data/data-source.js";
import { authService } from "./auth-service.js";
import { CachedLoader } from "./cached-loader.js";

// Правила работы с комментариями
class CommentService {
  #repository;
  #loader = new CachedLoader();

  constructor(repository) {
    this.#repository = repository;
  }

  // Комментарии фото, новые первыми
  async getComments(photoId) {
    return this.#loader.load(this.#cacheKey(photoId), () =>
      this.#repository.getComments(photoId)
    );
  }

  // Добавляет комментарий вошедшего пользователя.
  // Без входа - AUTH_REQUIRED, пустой или слишком длинный текст - INVALID_INPUT
  async addComment(photoId, text) {
    const user = await authService.getCurrentUser();
    if (!user) {
      throw new AppError("AUTH_REQUIRED");
    }

    const trimmedText = text.trim();
    if (!trimmedText || trimmedText.length > APP_CONFIG.limits.commentMaxLength) {
      throw new AppError("INVALID_INPUT");
    }

    try {
      await this.#repository.addComment({ photoId, authorId: user.id, text: trimmedText });
    } catch (error) {
      throw translateError(error);
    } finally {
      this.#loader.clearKey(this.#cacheKey(photoId));
    }
  }

  #cacheKey(photoId) {
    return `comments:${photoId}`;
  }
}

export const commentService = new CommentService(dataSource.comments);
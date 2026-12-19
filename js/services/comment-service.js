import { AppError } from "../core/errors/app-error.js";
import { dataSource } from "../data/data-source.js";
import { CachedLoader } from "./cached-loader.js";

// Правила работы с комментариями
class CommentService {
  #repository;
  #loader = new CachedLoader();

  constructor(repository) {
    this.#repository = repository;
  }

  // Возвращает комментарии фото, новые первыми
  async getComments(photoId) {
    return this.#loader.load(`comments:${photoId}`, () => this.#repository.getComments(photoId));
  }

  // TODO: в части 5 здесь появится проверка текста и запись в базу. Пока входа нет, всегда отказ
  async addComment(photoId, text) {
    throw new AppError("AUTH_REQUIRED");
  }
}

export const commentService = new CommentService(dataSource.comments);

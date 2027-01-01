import { AppError } from "../core/errors/app-error.js";
import { translateError } from "../core/errors/error-translator.js";
import { dataSource } from "../data/data-source.js";
import { authService } from "./auth-service.js";

// Правила работы с сохранёнными фото
class SavedService {
  #repository;

  constructor(repository) {
    this.#repository = repository;
  }

  // Id фото, сохранённых вошедшим пользователем; для гостя пустой список
  async getSavedPhotoIds() {
    const user = await authService.getCurrentUser();
    if (!user) {
      return [];
    }

    try {
      return await this.#repository.getSavedPhotoIds(user.id);
    } catch (error) {
      throw translateError(error);
    }
  }

  // Сохраняет или убирает фото; без входа выбрасывает AUTH_REQUIRED
  async setSaved(photoId, isSaved) {
    const user = await authService.getCurrentUser();
    if (!user) {
      throw new AppError("AUTH_REQUIRED");
    }

    try {
      if (isSaved) {
        await this.#repository.addSaved({ userId: user.id, photoId });
      } else {
        await this.#repository.removeSaved({ userId: user.id, photoId });
      }
    } catch (error) {
      throw translateError(error);
    }
  }
}

export const savedService = new SavedService(dataSource.saved);

import { APP_CONFIG } from "../config/app-config.js";
import { AppError } from "../core/errors/app-error.js";
import { translateError } from "../core/errors/error-translator.js";
import { prepareImage, validateImageFile } from "../core/utils/image-processing.js";
import { dataSource } from "../data/data-source.js";
import { authService } from "./auth-service.js";
import { photoService } from "./photo-service.js";

// Режим mock хранит картинки в браузере, поэтому уменьшает их сильнее
function getImageOptions() {
  if (APP_CONFIG.dataSource === "mock") {
    return { maxSidePx: APP_CONFIG.mock.uploadMaxSidePx, quality: APP_CONFIG.mock.uploadQuality };
  }
  return { maxSidePx: APP_CONFIG.upload.maxImageSidePx, quality: APP_CONFIG.upload.outputQuality };
}

// Правила добавления фото
class UploadService {
  #repository;

  constructor(repository) {
    this.#repository = repository;
  }

  // Проверка выбранного файла до загрузки; иначе выбрасывает FILE_NOT_SUPPORTED
  validateFile(file) {
    validateImageFile(file);
  }

  // files: список File. Возвращает id нового фото.
  // Без входа выбрасывает AUTH_REQUIRED, неверные поля INVALID_INPUT
  async uploadPhoto({ title, description, files }) {
    const user = await authService.getCurrentUser();
    if (!user) {
      throw new AppError("AUTH_REQUIRED");
    }

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const { titleMaxLength, descriptionMaxLength } = APP_CONFIG.limits;

    if (!trimmedTitle || trimmedTitle.length > titleMaxLength) {
      throw new AppError("INVALID_INPUT");
    }
    if (trimmedDescription.length > descriptionMaxLength) {
      throw new AppError("INVALID_INPUT");
    }
    if (files.length === 0 || files.length > APP_CONFIG.upload.maxImagesPerPhoto) {
      throw new AppError("FILE_NOT_SUPPORTED");
    }

    try {
      const images = [];
      for (const file of files) {
        images.push(await prepareImage(file, getImageOptions()));
      }

      const photoId = await this.#repository.createPhoto({
        ownerId: user.id,
        title: trimmedTitle,
        description: trimmedDescription,
        images,
      });

      photoService.clearFeedCache();
      return photoId;
    } catch (error) {
      // Отказ базы или хранилища для пользователя означает, что загрузка не удалась
      throw translateError(error, { UNEXPECTED_ERROR: "UPLOAD_FAILED", ACCESS_DENIED: "UPLOAD_FAILED" });
    }
  }
}

export const uploadService = new UploadService(dataSource.photos);

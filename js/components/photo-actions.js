import { UI_TEXTS } from "../config/ui-texts.js";
import { AppError } from "../core/errors/app-error.js";

// Действия над фото, общие для ленты и страницы фото
export class PhotoActions {
  #toast;

  constructor(toast) {
    this.#toast = toast;
  }

  // TODO: здесь будет сохранение в базу, photo понадобится для запроса.
  // Пока входа нет, показывам ошибку
  save(photo) {
    this.#toast.showError(new AppError("AUTH_REQUIRED"));
  }

  // Копирует ссылку на страницу фото
  async share(photo) {
    const url = new URL(`photo.html?id=${encodeURIComponent(photo.id)}`, location.href).href;
    await navigator.clipboard.writeText(url);
    this.#toast.showSuccess(UI_TEXTS.actions.linkCopied);
  }
}
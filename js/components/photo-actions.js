import { UI_TEXTS } from "../config/ui-texts.js";
import { translateError } from "../core/errors/error-translator.js";
import { savedService } from "../services/saved-service.js";

// Действия над фото, общие для всех страниц.
// shell: AppShell страницы, из него берутся уведомления и проверка входа
export class PhotoActions {
  #shell;
  #savedIds = new Set();
  #ready;

  constructor(shell) {
    this.#shell = shell;
    this.#ready = this.#loadSavedIds();
  }

  // Обработчики для карточек фото (PhotoCard, PhotoGrid, PhotoFeed)
  get cardHandlers() {
    return {
      isSaved: (photo) => this.isSaved(photo),
      onToggleSave: (photo, nextSaved) => this.setSaved(photo, nextSaved),
      onShare: (photo) => this.share(photo),
    };
  }

  // Завершается, когда известно, какие фото сохранены. Ошибка загрузки сюда не попадает
  whenReady() {
    return this.#ready;
  }

  isSaved(photo) {
    return this.#savedIds.has(photo.id);
  }

  // Сохраняет или убирает фото. Возвращает true при успехе; при ошибке показывает
  // уведомление и возвращает false. Без входа ведёт на страницу входа
  async setSaved(photo, nextSaved) {
    try {
      const user = await this.#shell.requireLogin();
      if (!user) {
        return false;
      }

      await savedService.setSaved(photo.id, nextSaved);
    } catch (error) {
      const appError = translateError(error);
      appError.logDetails();
      this.#shell.toast.showError(appError);
      return false;
    }

    if (nextSaved) {
      this.#savedIds.add(photo.id);
    } else {
      this.#savedIds.delete(photo.id);
    }
    return true;
  }

  // Копирует ссылку на страницу фото
  async share(photo) {
    const url = new URL(`photo.html?id=${encodeURIComponent(photo.id)}`, location.href).href;
    await navigator.clipboard.writeText(url);
    this.#shell.toast.showSuccess(UI_TEXTS.actions.linkCopied);
  }

  // Если список не загрузился, кнопки показывают Save, ошибка только в консоли
  async #loadSavedIds() {
    try {
      this.#savedIds = new Set(await savedService.getSavedPhotoIds());
    } catch (error) {
      translateError(error).logDetails();
    }
  }
}

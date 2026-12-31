import { UI_TEXTS } from "../config/ui-texts.js";

// Действия над фото, общие для ленты и страницы фото.
// shell: AppShell страницы, из него берутся уведомления и проверка входа
export class PhotoActions {
  #shell;

  constructor(shell) {
    this.#shell = shell;
  }

  // Без входа ведёт на страницу входа.
  // TODO: здесь будет сохранение в базу, photo понадобится для запроса
  async save(photo) {
    const user = await this.#shell.requireLogin();
    if (user) {
      this.#shell.toast.showInfo(UI_TEXTS.actions.savingSoon);
    }
  }

  // Копирует ссылку на страницу фото
  async share(photo) {
    const url = new URL(`photo.html?id=${encodeURIComponent(photo.id)}`, location.href).href;
    await navigator.clipboard.writeText(url);
    this.#shell.toast.showSuccess(UI_TEXTS.actions.linkCopied);
  }
}

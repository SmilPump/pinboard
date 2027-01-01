import { AppShell } from "../components/app-shell.js";
import { ErrorView } from "../components/error-view.js";
import { Loader } from "../components/loader.js";
import { UploadForm } from "../components/upload-form.js";
import { translateError } from "../core/errors/error-translator.js";
import { installGlobalErrorHandler } from "../core/errors/global-error-handler.js";
import { uploadService } from "../services/upload-service.js";

// Страница добавления фото, только для вошедших
class UploadPage {
  #shell = new AppShell();
  #container = document.createElement("div");

  start() {
    this.#shell.mount();
    installGlobalErrorHandler((error) => this.#shell.toast.showError(error));

    this.#container.className = "upload-page";
    this.#container.append(Loader.render());
    this.#shell.content.append(this.#container);
    this.#showForm();
  }

  // Без входа requireLogin ведёт на страницу входа, форма не показывается
  async #showForm() {
    try {
      const user = await this.#shell.requireLogin();
      if (user) {
        this.#container.replaceChildren(new UploadForm((values) => this.#upload(values)).render());
      }
    } catch (error) {
      const appError = translateError(error);
      appError.logDetails();
      this.#container.replaceChildren(ErrorView.render(appError, () => this.#showForm()));
    }
  }

  // replace убирает форму из истории, кнопка «назад» не вернёт к повторной отправке
  async #upload(values) {
    const photoId = await uploadService.uploadPhoto(values);
    location.replace(`photo.html?id=${encodeURIComponent(photoId)}`);
  }
}

new UploadPage().start();

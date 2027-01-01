import { APP_CONFIG } from "../config/app-config.js";
import { UI_TEXTS } from "../config/ui-texts.js";
import { translateError } from "../core/errors/error-translator.js";
import { fillTemplate } from "../core/utils/text-template.js";
import { validatePhotoFields } from "../core/utils/validators.js";
import { uploadService } from "../services/upload-service.js";

const BYTES_PER_MB = 1024 * 1024;

// Форма добавления фото: файлы с предпросмотром, название и описание.
// onSubmit({ title, description, files }) отправляет фото; её ошибка показывается в форме
export class UploadForm {
  #onSubmit;
  #selected = []; // выбранные файлы: { file, previewUrl }
  #form = null;
  #previews = null;
  #alert = null;
  #submitButton = null;

  constructor(onSubmit) {
    this.#onSubmit = onSubmit;
  }

  render() {
    const { allowedMimeTypes, maxFileSizeBytes, maxImagesPerPhoto } = APP_CONFIG.upload;
    const { titleMaxLength, descriptionMaxLength } = APP_CONFIG.limits;

    const card = document.createElement("section");
    card.className = "upload-card";
    card.innerHTML = `
      <h1 class="upload-card__title">${UI_TEXTS.upload.title}</h1>
      <form class="upload-form" novalidate>
        <div class="upload-form__field">
          <span class="upload-form__label">${UI_TEXTS.upload.filesLabel}</span>
          <input class="upload-form__file-input visually-hidden" id="upload-files" name="files"
                 type="file" multiple accept="${allowedMimeTypes.join(",")}"
                 aria-describedby="upload-files-error">
          <label class="upload-form__picker" for="upload-files">${UI_TEXTS.upload.chooseFiles}</label>
          <p class="upload-form__hint">
            ${fillTemplate(UI_TEXTS.upload.filesHint, {
              maxFiles: maxImagesPerPhoto,
              maxSize: maxFileSizeBytes / BYTES_PER_MB,
            })}
          </p>
          <ul class="upload-form__previews"></ul>
          <p class="upload-form__error" id="upload-files-error" hidden></p>
        </div>
        <div class="upload-form__field">
          <label class="upload-form__label" for="upload-title">${UI_TEXTS.upload.titleLabel}</label>
          <input class="upload-form__input" id="upload-title" name="title" type="text"
                 autocomplete="off" maxlength="${titleMaxLength}"
                 aria-describedby="upload-title-error">
          <p class="upload-form__error" id="upload-title-error" hidden></p>
        </div>
        <div class="upload-form__field">
          <label class="upload-form__label" for="upload-description">${UI_TEXTS.upload.descriptionLabel}</label>
          <textarea class="upload-form__input" id="upload-description" name="description"
                    rows="4" maxlength="${descriptionMaxLength}"
                    aria-describedby="upload-description-error"></textarea>
          <p class="upload-form__error" id="upload-description-error" hidden></p>
        </div>
        <p class="upload-form__alert" role="alert" hidden></p>
        <button type="submit" class="upload-form__submit">${UI_TEXTS.upload.submit}</button>
      </form>`;

    this.#form = card.querySelector(".upload-form");
    this.#previews = card.querySelector(".upload-form__previews");
    this.#alert = card.querySelector(".upload-form__alert");
    this.#submitButton = card.querySelector(".upload-form__submit");

    this.#form.addEventListener("submit", (event) => this.#handleSubmit(event));
    this.#form.elements.files.addEventListener("change", (event) => this.#handleFilesChosen(event));
    this.#previews.addEventListener("click", (event) => this.#handlePreviewClick(event));

    return card;
  }

  #handleFilesChosen(event) {
    // Список файлов очищается вместе со значением поля, поэтому копируется заранее
    const files = Array.from(event.target.files);
    event.target.value = "";
    this.#addFiles(files);
  }

  #addFiles(files) {
    const { maxImagesPerPhoto, maxFileSizeBytes } = APP_CONFIG.upload;
    const messages = [];

    for (const file of files) {
      if (this.#selected.length >= maxImagesPerPhoto) {
        messages.push(fillTemplate(UI_TEXTS.validation.filesLimit, { max: maxImagesPerPhoto }));
        break;
      }

      try {
        uploadService.validateFile(file);
        this.#selected.push({ file, previewUrl: URL.createObjectURL(file) });
      } catch {
        messages.push(fillTemplate(UI_TEXTS.validation.fileRejected, {
          name: file.name,
          size: maxFileSizeBytes / BYTES_PER_MB,
        }));
      }
    }

    this.#renderPreviews();
    this.#showFieldError("files", messages.join(" "));
  }

  #handlePreviewClick(event) {
    const button = event.target.closest(".upload-form__remove");
    if (button) {
      this.#removeFile(Number(button.dataset.index));
    }
  }

  #removeFile(index) {
    URL.revokeObjectURL(this.#selected[index].previewUrl);
    this.#selected.splice(index, 1);
    this.#renderPreviews();
    this.#showFieldError("files", "");
  }

  // Первая картинка в списке становится обложкой
  #renderPreviews() {
    this.#previews.innerHTML = this.#selected.map((item, index) => `
      <li class="upload-form__preview">
        <img class="upload-form__thumb" src="${item.previewUrl}" alt="">
        ${index === 0 ? `<span class="upload-form__cover">${UI_TEXTS.upload.coverLabel}</span>` : ""}
        <button type="button" class="upload-form__remove" data-index="${index}">
          <span class="visually-hidden">${UI_TEXTS.upload.removeFile}</span>
          <span aria-hidden="true">&times;</span>
        </button>
      </li>`).join("");
  }

  async #handleSubmit(event) {
    event.preventDefault();
    this.#clearErrors();

    const values = this.#readValues();
    const fieldErrors = validatePhotoFields({
      title: values.title,
      description: values.description,
      fileCount: values.files.length,
    });

    if (Object.keys(fieldErrors).length > 0) {
      for (const [name, message] of Object.entries(fieldErrors)) {
        this.#showFieldError(name, message);
      }
      this.#form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    this.#setBusy(true);
    try {
      await this.#onSubmit(values);
      // После успеха страница переходит дальше, кнопка остаётся отключённой
    } catch (error) {
      this.#showSubmitError(translateError(error));
      this.#setBusy(false);
    }
  }

  #readValues() {
    const data = new FormData(this.#form);
    return {
      title: data.get("title").trim(),
      description: data.get("description").trim(),
      files: this.#selected.map((item) => item.file),
    };
  }

  #showSubmitError(appError) {
    appError.logDetails();

    const codeText = `${UI_TEXTS.states.errorCodeLabel}: ${appError.code}`;
    this.#alert.textContent = `${appError.title}. ${appError.message} (${codeText})`;
    this.#alert.hidden = false;
  }

  // Пустое сообщение скрывает ошибку поля
  #showFieldError(name, message) {
    const input = this.#form.elements[name];
    const errorElement = this.#form.querySelector(`#upload-${name}-error`);

    if (message) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
    errorElement.textContent = message;
    errorElement.hidden = !message;
  }

  #clearErrors() {
    for (const name of ["files", "title", "description"]) {
      this.#showFieldError(name, "");
    }
    this.#alert.hidden = true;
  }

  #setBusy(isBusy) {
    this.#submitButton.disabled = isBusy;
    this.#submitButton.textContent = isBusy ? UI_TEXTS.upload.uploading : UI_TEXTS.upload.submit;
    this.#form.setAttribute("aria-busy", String(isBusy));
  }
}

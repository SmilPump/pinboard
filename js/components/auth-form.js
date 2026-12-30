import { UI_TEXTS } from "../config/ui-texts.js";
import { translateError } from "../core/errors/error-translator.js";
import { escapeHtml } from "../core/utils/html-escape.js";

// Форма входа или регистрации. Параметры options:
// title, submitLabel: тексты заголовка и кнопки
// fields: [{ name, label, type, autocomplete }]
// validate(values): { имяПоля: текстОшибки }, пустой объект, если ошибок нет
// fieldByErrorKey: к какому полю относится ошибка из каталога, остальные идут в общий блок
// footer: { text, linkText, href } ссылка под формой
// onSubmit(values): отправка данных, её ошибка показывается в форме
export class AuthForm {
  #options;
  #form = null;
  #alert = null;
  #submitButton = null;

  constructor(options) {
    this.#options = options;
  }

  render() {
    const { title, fields, submitLabel, footer } = this.#options;
    const card = document.createElement("section");
    card.className = "auth-card";
    card.innerHTML = `
      <h1 class="auth-card__title">${escapeHtml(title)}</h1>
      <form class="auth-form" novalidate>
        ${fields.map((field) => this.#renderField(field)).join("")}
        <p class="auth-form__alert" role="alert" hidden></p>
        <button type="submit" class="auth-form__submit">${escapeHtml(submitLabel)}</button>
      </form>
      <p class="auth-card__footer">
        ${escapeHtml(footer.text)}
        <a href="${escapeHtml(footer.href)}">${escapeHtml(footer.linkText)}</a>
      </p>`;

    this.#form = card.querySelector(".auth-form");
    this.#alert = card.querySelector(".auth-form__alert");
    this.#submitButton = card.querySelector(".auth-form__submit");
    this.#form.addEventListener("submit", (event) => this.#handleSubmit(event));

    return card;
  }

  #renderField({ name, label, type, autocomplete }) {
    const id = `auth-${name}`;
    return `
      <div class="auth-form__field">
        <label class="auth-form__label" for="${id}">${escapeHtml(label)}</label>
        <input class="auth-form__input" id="${id}" name="${name}" type="${type}"
               autocomplete="${autocomplete}" aria-describedby="${id}-error">
        <p class="auth-form__error" id="${id}-error" hidden></p>
      </div>`;
  }

  async #handleSubmit(event) {
    event.preventDefault();
    this.#clearErrors();

    const values = this.#readValues();
    const fieldErrors = this.#options.validate(values);
    if (Object.keys(fieldErrors).length > 0) {
      for (const [name, message] of Object.entries(fieldErrors)) {
        this.#showFieldError(name, message);
      }
      this.#focusFirstInvalid();
      return;
    }

    this.#setBusy(true);
    try {
      await this.#options.onSubmit(values);
    } catch (error) {
      this.#showSubmitError(translateError(error));
    } finally {
      this.#setBusy(false);
    }
  }

  #readValues() {
    const data = new FormData(this.#form);
    const values = {};

    for (const { name, type } of this.#options.fields) {
      const value = data.get(name) ?? "";
      // Пароль не обрезается: пробелы в нём допустимы
      values[name] = type === "password" ? value : value.trim();
    }
    return values;
  }

  #showSubmitError(appError) {
    appError.logDetails();

    const codeText = `${UI_TEXTS.states.errorCodeLabel}: ${appError.code}`;
    const field = this.#options.fieldByErrorKey?.[appError.key];

    if (field) {
      this.#showFieldError(field, `${appError.message} (${codeText})`);
      this.#focusFirstInvalid();
      return;
    }

    this.#alert.textContent = `${appError.title}. ${appError.message} (${codeText})`;
    this.#alert.hidden = false;
  }

  #showFieldError(name, message) {
    const errorElement = this.#form.querySelector(`#auth-${name}-error`);
    this.#form.elements[name].setAttribute("aria-invalid", "true");
    errorElement.textContent = message;
    errorElement.hidden = false;
  }

  #clearErrors() {
    for (const { name } of this.#options.fields) {
      const errorElement = this.#form.querySelector(`#auth-${name}-error`);
      this.#form.elements[name].removeAttribute("aria-invalid");
      errorElement.textContent = "";
      errorElement.hidden = true;
    }
    this.#alert.hidden = true;
  }

  #focusFirstInvalid() {
    this.#form.querySelector('[aria-invalid="true"]')?.focus();
  }

  #setBusy(isBusy) {
    this.#submitButton.disabled = isBusy;
    this.#form.setAttribute("aria-busy", String(isBusy));
  }
}

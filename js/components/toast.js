import { UI_TEXTS } from "../config/ui-texts.js";
import { escapeHtml } from "../core/utils/html-escape.js";

const DISPLAY_DURATION_MS = 5000;
const MAX_VISIBLE_TOASTS = 3;

// Всплывающие уведомления в углу экрана
export class Toast {
  #container;

  constructor() {
    this.#container = document.createElement("div");
    this.#container.className = "toast-container";
    document.body.append(this.#container);
  }

  // appError: ошибка типа AppError
  showError(appError) {
    this.#show(`error:${appError.code}`, "toast--error", "alert", `
      <p class="toast__title">${escapeHtml(appError.title)}</p>
      <p>${escapeHtml(appError.message)}</p>
      <p class="toast__code">
        ${escapeHtml(UI_TEXTS.states.errorCodeLabel)}: ${escapeHtml(appError.code)}
      </p>`);
  }

  showSuccess(message) {
    this.#show(`success:${message}`, "toast--success", "status", `<p>${escapeHtml(message)}</p>`);
  }

  showInfo(message) {
    this.#show(`info:${message}`, "toast--info", "status", `<p>${escapeHtml(message)}</p>`);
  }

  // Одинаковые уведомления (с одинаковым key) - новое заменяет старое
  #show(key, variantClass, role, contentHtml) {
    this.#removeByKey(key);

    const toast = document.createElement("div");
    toast.className = `toast ${variantClass}`;
    toast.dataset.key = key;
    // Атрибут role сообщает программам, которые читают страницу вслух:
    // alert озвучивается сразу, status после текущей фразы
    toast.setAttribute("role", role);
    toast.innerHTML = `
      ${contentHtml}
      <button type="button" class="toast__close">
        <span class="visually-hidden">${UI_TEXTS.actions.close}</span>
        <span aria-hidden="true">&times;</span>
      </button>`;

    toast.querySelector(".toast__close").addEventListener("click", () => toast.remove());
    this.#container.append(toast);
    this.#removeOldest();
    setTimeout(() => toast.remove(), DISPLAY_DURATION_MS);
  }

  #removeByKey(key) {
    Array.from(this.#container.children)
      .filter((toast) => toast.dataset.key === key)
      .forEach((toast) => toast.remove());
  }

  // старые уведомления лежат в начале контейнера
  #removeOldest() {
    while (this.#container.children.length > MAX_VISIBLE_TOASTS) {
      this.#container.firstElementChild.remove();
    }
  }
}

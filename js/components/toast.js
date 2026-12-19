import { UI_TEXTS } from "../config/ui-texts.js";
import { escapeHtml } from "../core/utils/html-escape.js";

const DISPLAY_DURATION_MS = 5000;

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
    this.#show("toast--error", "alert", `
      <p class="toast__title">${escapeHtml(appError.title)}</p>
      <p>${escapeHtml(appError.message)}</p>
      <p class="toast__code">
        ${escapeHtml(UI_TEXTS.states.errorCodeLabel)}: ${escapeHtml(appError.code)}
      </p>`);
  }

  showSuccess(message) {
    this.#show("toast--success", "status", `<p>${escapeHtml(message)}</p>`);
  }

  // Роль alert озвучивается экранной читалкой сразу, status без прерывания
  #show(variantClass, role, contentHtml) {
    const toast = document.createElement("div");
    toast.className = `toast ${variantClass}`;
    toast.setAttribute("role", role);
    toast.innerHTML = `
      ${contentHtml}
      <button type="button" class="toast__close">
        <span class="visually-hidden">${UI_TEXTS.actions.close}</span>
        <span aria-hidden="true">&times;</span>
      </button>`;

    toast.querySelector(".toast__close").addEventListener("click", () => toast.remove());
    this.#container.append(toast);
    setTimeout(() => toast.remove(), DISPLAY_DURATION_MS);
  }
}

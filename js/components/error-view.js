import { UI_TEXTS } from "../config/ui-texts.js";
import { escapeHtml } from "../core/utils/html-escape.js";

// Блок ошибки на месте данных, которые не загрузились
export class ErrorView {
  // Кнопка Retry появляется, только если передан onRetry
  static render(appError, onRetry = null) {
    const element = document.createElement("section");
    element.className = "error-view";
    element.setAttribute("role", "alert");
    element.innerHTML = `
      <h2 class="error-view__title">${escapeHtml(appError.title)}</h2>
      <p class="error-view__message">${escapeHtml(appError.message)}</p>
      <p class="error-view__code">
        ${escapeHtml(UI_TEXTS.states.errorCodeLabel)}: ${escapeHtml(appError.code)}
      </p>`;

    if (onRetry) {
      const retryButton = document.createElement("button");
      retryButton.type = "button";
      retryButton.className = "error-view__retry";
      retryButton.textContent = UI_TEXTS.actions.retry;
      retryButton.addEventListener("click", onRetry);
      element.append(retryButton);
    }

    return element;
  }
}

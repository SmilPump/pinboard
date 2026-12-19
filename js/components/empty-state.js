import { escapeHtml } from "../core/utils/html-escape.js";

// Сообщение, когда данных нет (пустая лента, нет комментариев)
export class EmptyState {
  static render(title, hint = "") {
    const element = document.createElement("section");
    element.className = "empty-state";
    element.innerHTML = `
      <h2 class="empty-state__title">${escapeHtml(title)}</h2>
      ${hint ? `<p class="empty-state__hint">${escapeHtml(hint)}</p>` : ""}`;
    return element;
  }
}

import { UI_TEXTS } from "../config/ui-texts.js";

// Индикатор загрузки
export class Loader {
  // Страница вставляет результат на место данных, которые ещё грузятся
  static render() {
    const element = document.createElement("div");
    element.className = "loader";
    element.setAttribute("role", "status");
    element.innerHTML = `
      <span class="loader__spinner" aria-hidden="true"></span>
      <span class="visually-hidden">${UI_TEXTS.states.loading}</span>`;
    return element;
  }
}

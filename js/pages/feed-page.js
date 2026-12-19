import { UI_TEXTS } from "../config/ui-texts.js";
import { AppShell } from "../components/app-shell.js";
import { EmptyState } from "../components/empty-state.js";
import { ErrorView } from "../components/error-view.js";
import { Loader } from "../components/loader.js";
import { AppError } from "../core/errors/app-error.js";
import { installGlobalErrorHandler } from "../core/errors/global-error-handler.js";

// Главная страница с лентой фото
class FeedPage {
  #shell = new AppShell();
  #viewElement = document.createElement("div");

  start() {
    this.#shell.mount();
    installGlobalErrorHandler((error) => this.#shell.toast.showError(error));

    this.#shell.content.append(this.#viewElement);
    this.#showEmpty();

    // TODO: удалить в части 2, когда появится настоящая лента
    this.#renderDevPanel();
  }

  // Заменяет содержимое области страницы (загрузка, ошибка, пусто, лента)
  #setView(element) {
    this.#viewElement.replaceChildren(element);
  }

  #showEmpty() {
    this.#setView(EmptyState.render(UI_TEXTS.feed.emptyTitle, UI_TEXTS.feed.emptyHint));
  }

  #showError() {
    const error = new AppError("DATA_LOAD_FAILED");
    this.#setView(ErrorView.render(error, () => this.#showEmpty()));
  }

  // Временная панель: кнопки для проверки компонентов шагов 2-5
  #renderDevPanel() {
    const actions = [
      ["Show loader", () => this.#setView(Loader.render())],
      ["Show error view", () => this.#showError()],
      ["Show error toast", () => this.#shell.toast.showError(new AppError("DATA_LOAD_FAILED"))],
      ["Show success toast", () => this.#shell.toast.showSuccess("Photo saved.")],
      // Необработанная ошибка должна дойти до общего обработчика и стать кодом E-9000
      ["Throw unhandled error", () => { throw new Error("Test unhandled error"); }],
    ];

    const panel = document.createElement("section");
    panel.className = "dev-panel";
    panel.innerHTML = `
      <h2 class="dev-panel__title">Component check (temporary)</h2>
      <div class="dev-panel__actions"></div>`;

    const actionsElement = panel.querySelector(".dev-panel__actions");
    for (const [label, handler] of actions) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "dev-panel__button";
      button.textContent = label;
      button.addEventListener("click", handler);
      actionsElement.append(button);
    }

    this.#shell.content.append(panel);
  }
}

new FeedPage().start();

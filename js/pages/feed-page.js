import { UI_TEXTS } from "../config/ui-texts.js";
import { AppShell } from "../components/app-shell.js";
import { PhotoActions } from "../components/photo-actions.js";
import { PhotoFeed } from "../components/photo-feed.js";
import { installGlobalErrorHandler } from "../core/errors/global-error-handler.js";
import { photoService } from "../services/photo-service.js";

// Главная страница с лентой фото
class FeedPage {
  #shell = new AppShell();
  #actions = new PhotoActions(this.#shell);

  start() {
    this.#shell.mount();
    installGlobalErrorHandler((error) => this.#shell.toast.showError(error));

    new PhotoFeed({
      loadPage: (pageIndex) => this.#loadPage(pageIndex),
      cardHandlers: this.#actions.cardHandlers,
      empty: { title: UI_TEXTS.feed.emptyTitle, hint: UI_TEXTS.feed.emptyHint },
    }).mount(this.#shell.content);
  }

  // Карточкам сразу нужно знать, какие фото сохранены, поэтому порция ждёт этот список
  async #loadPage(pageIndex) {
    const [page] = await Promise.all([
      photoService.getFeedPage(pageIndex),
      this.#actions.whenReady(),
    ]);
    return page;
  }
}

new FeedPage().start();

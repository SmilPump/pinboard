import { UI_TEXTS } from "../config/ui-texts.js";
import { AppShell } from "../components/app-shell.js";
import { EmptyState } from "../components/empty-state.js";
import { PhotoActions } from "../components/photo-actions.js";
import { PhotoFeed } from "../components/photo-feed.js";
import { installGlobalErrorHandler } from "../core/errors/global-error-handler.js";
import { normalizeSearchQuery } from "../core/utils/search-query.js";
import { fillTemplate } from "../core/utils/text-template.js";
import { photoService } from "../services/photo-service.js";

// Результаты поиска. Адрес вида search.html?q=<запрос>
class SearchPage {
  #shell = new AppShell();
  #actions = new PhotoActions(this.#shell);
  #root = document.createElement("div");

  start() {
    this.#shell.mount();
    installGlobalErrorHandler((error) => this.#shell.toast.showError(error));
    this.#shell.content.append(this.#root);

    const query = normalizeSearchQuery(new URLSearchParams(location.search).get("q") ?? "");
    if (!query) {
      this.#root.append(EmptyState.render(UI_TEXTS.search.prompt, UI_TEXTS.search.promptHint));
      return;
    }

    const title = fillTemplate(UI_TEXTS.search.title, { query });
    document.title = `${title} - ${UI_TEXTS.site.name}`;

    const heading = document.createElement("h1");
    heading.className = "search-page__title";
    heading.textContent = title;
    this.#root.append(heading);

    new PhotoFeed({
      loadPage: (pageIndex) => this.#loadPage(query, pageIndex),
      cardHandlers: this.#actions.cardHandlers,
      empty: { title: UI_TEXTS.search.emptyTitle, hint: UI_TEXTS.search.emptyHint },
    }).mount(this.#root);
  }

  // Карточкам сразу нужно знать, какие фото сохранены, поэтому порция ждёт этот список
  async #loadPage(query, pageIndex) {
    const [page] = await Promise.all([
      photoService.searchPhotos(query, pageIndex),
      this.#actions.whenReady(),
    ]);
    return page;
  }
}

new SearchPage().start();

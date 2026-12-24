import { UI_TEXTS } from "../config/ui-texts.js";
import { AppShell } from "../components/app-shell.js";
import { EmptyState } from "../components/empty-state.js";
import { ErrorView } from "../components/error-view.js";
import { Loader } from "../components/loader.js";
import { PhotoActions } from "../components/photo-actions.js";
import { PhotoGrid } from "../components/photo-grid.js";
import { translateError } from "../core/errors/error-translator.js";
import { installGlobalErrorHandler } from "../core/errors/global-error-handler.js";
import { photoService } from "../services/photo-service.js";

// За сколько пикселей до конца страницы начинаем грузить следующую порцию
const LOAD_MORE_MARGIN = "400px";

// Главная страница с лентой фото
class FeedPage {
  #shell = new AppShell();
  #actions = new PhotoActions(this.#shell.toast);
  #grid = new PhotoGrid();
  #status = document.createElement("div"); // загрузка, ошибка или пустое состояние
  #sentinel = document.createElement("div"); // метка внизу ленты
  #observer = null;
  #nextPageIndex = 0;
  #loadedCount = 0;
  #hasMore = true;
  #isLoading = false;
  #cardHandlers = {
    onSave: (photo) => this.#actions.save(photo),
    onShare: (photo) => this.#actions.share(photo),
  };

  start() {
    this.#shell.mount();
    installGlobalErrorHandler((error) => this.#shell.toast.showError(error));

    this.#status.className = "feed-status";
    this.#sentinel.className = "feed-sentinel";
    this.#shell.content.append(this.#grid.element, this.#status, this.#sentinel);

    // Когда метка попадает на экран, грузим следующую порцию.
    // Первая порция грузится так же: метка видна сразу, пока лента пуста
    this.#observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          this.#loadNextPage();
        }
      },
      { rootMargin: LOAD_MORE_MARGIN }
    );
    this.#observer.observe(this.#sentinel);
  }

  async #loadNextPage() {
    if (this.#isLoading || !this.#hasMore) {
      return;
    }

    this.#isLoading = true;
    this.#setStatus(Loader.render());

    try {
      const page = await photoService.getFeedPage(this.#nextPageIndex);
      this.#grid.addPhotos(page.photos, this.#cardHandlers);

      this.#nextPageIndex += 1;
      this.#loadedCount += page.photos.length;
      this.#hasMore = page.hasMore;
      this.#setStatus(this.#loadedCount === 0 ? this.#createEmptyState() : null);
    } catch (error) {
      const appError = translateError(error);
      appError.logDetails();
      this.#setStatus(ErrorView.render(appError, () => this.#loadNextPage()));
    } finally {
      this.#isLoading = false;
    }

    // Повторное наблюдение заново проверяет метку: если лента короче экрана,
    // сразу загрузится следующая порция
    if (this.#hasMore && this.#status.childElementCount === 0) {
      this.#observer.unobserve(this.#sentinel);
      this.#observer.observe(this.#sentinel);
    }
  }

  #createEmptyState() {
    return EmptyState.render(UI_TEXTS.feed.emptyTitle, UI_TEXTS.feed.emptyHint);
  }

  // Показывает элемент в блоке статуса; null очищает блок
  #setStatus(element) {
    if (element) {
      this.#status.replaceChildren(element);
    } else {
      this.#status.replaceChildren();
    }
  }
}

new FeedPage().start();

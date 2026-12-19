import { UI_TEXTS } from "../config/ui-texts.js";
import { AppShell } from "../components/app-shell.js";
import { EmptyState } from "../components/empty-state.js";
import { ErrorView } from "../components/error-view.js";
import { Loader } from "../components/loader.js";
import { PhotoCard } from "../components/photo-card.js";
import { PhotoGrid } from "../components/photo-grid.js";
import { AppError } from "../core/errors/app-error.js";
import { installGlobalErrorHandler } from "../core/errors/global-error-handler.js";
import { photoService } from "../services/photo-service.js";

// За сколько пикселей до конца страницы  грузит следующую порцию
const LOAD_MORE_MARGIN = "400px";

// Главная страница с лентой фото
class FeedPage {
  #shell = new AppShell();
  #grid = new PhotoGrid();
  #status = document.createElement("div"); // загрузка, ошибка или пустое состояние
  #sentinel = document.createElement("div"); // метка внизу ленты
  #observer = null;
  #nextPageIndex = 0;
  #loadedCount = 0;
  #hasMore = true;
  #isLoading = false;

  start() {
    this.#shell.mount();
    installGlobalErrorHandler((error) => this.#shell.toast.showError(error));

    this.#status.className = "feed-status";
    this.#sentinel.className = "feed-sentinel";
    this.#shell.content.append(this.#grid.element, this.#status, this.#sentinel);

    // Когда метка попадает на экран, dowland next fotos.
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
      this.#grid.addItems(page.photos.map((photo) => this.#createItem(photo)));

      this.#nextPageIndex += 1;
      this.#loadedCount += page.photos.length;
      this.#hasMore = page.hasMore;
      this.#setStatus(this.#loadedCount === 0 ? this.#createEmptyState() : null);
    } catch (error) {
      error.logDetails();
      this.#setStatus(ErrorView.render(error, () => this.#loadNextPage()));
    } finally {
      this.#isLoading = false;
    }

    
    if (this.#hasMore && this.#status.childElementCount === 0) {
      this.#observer.unobserve(this.#sentinel);
      this.#observer.observe(this.#sentinel);
    }
  }

  // Карточка вместе с пропорциями главной картинки для сетки
  #createItem(photo) {
    const cover = photo.images[0];
    const handlers = {
      onSave: () => this.#savePhoto(),
      onShare: (sharedPhoto) => this.#sharePhoto(sharedPhoto),
    };

    return {
      element: PhotoCard.render(photo, handlers),
      aspectRatio: cover.height / cover.width,
    };
  }

  // TODO: в части 7 здесь будет сохранение в базу. Пока входа нет, показываем ошибку
  #savePhoto() {
    this.#shell.toast.showError(new AppError("AUTH_REQUIRED"));
  }

  async #sharePhoto(photo) {
    const url = new URL(`photo.html?id=${encodeURIComponent(photo.id)}`, location.href).href;
    await navigator.clipboard.writeText(url);
    this.#shell.toast.showSuccess(UI_TEXTS.feed.linkCopied);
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

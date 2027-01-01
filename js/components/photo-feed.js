import { translateError } from "../core/errors/error-translator.js";
import { EmptyState } from "./empty-state.js";
import { ErrorView } from "./error-view.js";
import { Loader } from "./loader.js";
import { PhotoGrid } from "./photo-grid.js";

// За сколько пикселей до конца страницы начинаем грузить следующую порцию
const LOAD_MORE_MARGIN = "400px";

// Лента фото: сетка с подгрузкой порциями при прокрутке
export class PhotoFeed {
  #loadPage;
  #cardHandlers;
  #empty;
  #grid = new PhotoGrid();
  #status = document.createElement("div"); // загрузка, ошибка или пустое состояние
  #sentinel = document.createElement("div"); // метка внизу ленты
  #observer = null;
  #nextPageIndex = 0;
  #loadedCount = 0;
  #hasMore = true;
  #isLoading = false;

  // loadPage(pageIndex) возвращает { photos, hasMore };
  // cardHandlers: { onSave, onShare }; empty: { title, hint } для пустой ленты
  constructor({ loadPage, cardHandlers, empty }) {
    this.#loadPage = loadPage;
    this.#cardHandlers = cardHandlers;
    this.#empty = empty;
  }

  // Вставляет ленту в parent и начинает загрузку. Вызывать один раз
  mount(parent) {
    this.#status.className = "photo-feed__status";
    this.#sentinel.className = "photo-feed__sentinel";
    parent.append(this.#grid.element, this.#status, this.#sentinel);

    // Когда метка попадает на экран, грузим следующую порцию.
    // Первая порция грузится так же: метка видна сразу, пока лента пуста
    this.#observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          this.#loadNext();
        }
      },
      { rootMargin: LOAD_MORE_MARGIN }
    );
    this.#observer.observe(this.#sentinel);
  }

  async #loadNext() {
    if (this.#isLoading || !this.#hasMore) {
      return;
    }

    this.#isLoading = true;
    this.#setStatus(Loader.render());

    try {
      const page = await this.#loadPage(this.#nextPageIndex);
      this.#grid.addPhotos(page.photos, this.#cardHandlers);

      this.#nextPageIndex += 1;
      this.#loadedCount += page.photos.length;
      this.#hasMore = page.hasMore;
      this.#setStatus(this.#loadedCount === 0 ? this.#createEmptyState() : null);
    } catch (error) {
      const appError = translateError(error);
      appError.logDetails();
      this.#setStatus(ErrorView.render(appError, () => this.#loadNext()));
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
    return EmptyState.render(this.#empty.title, this.#empty.hint);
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

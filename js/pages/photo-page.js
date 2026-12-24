import { UI_TEXTS } from "../config/ui-texts.js";
import { AppShell } from "../components/app-shell.js";
import { CommentList } from "../components/comment-list.js";
import { ErrorView } from "../components/error-view.js";
import { Icon } from "../components/icon.js";
import { ImageCarousel } from "../components/image-carousel.js";
import { Loader } from "../components/loader.js";
import { PhotoActions } from "../components/photo-actions.js";
import { PhotoGrid } from "../components/photo-grid.js";
import { AppError } from "../core/errors/app-error.js";
import { translateError } from "../core/errors/error-translator.js";
import { installGlobalErrorHandler } from "../core/errors/global-error-handler.js";
import { formatFullDate, formatRelativeDate } from "../core/utils/date-format.js";
import { escapeHtml } from "../core/utils/html-escape.js";
import { formatCount } from "../core/utils/number-format.js";
import { commentService } from "../services/comment-service.js";
import { likeService } from "../services/like-service.js";
import { photoService } from "../services/photo-service.js";

const HOME_PAGE = "index.html";
const BACK_ICON_PATH = "M19 12H5M12 19l-7-7 7-7";
const SHARE_ICON_PATH = "M12 15V4M8 8l4-4 4 4M5 14v6h14v-6";
const MORE_ICON_PATH = "M5 12h.01M12 12h.01M19 12h.01";
const HEART_ICON_PATH =
  "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z";

// Страница одного фото. Адрес вида photo.html?id=photo-4
class PhotoPage {
  #shell = new AppShell();
  #actions = new PhotoActions(this.#shell.toast);
  #root = document.createElement("div");
  #photoId = new URLSearchParams(location.search).get("id");
  #cardHandlers = {
    onSave: (photo) => this.#actions.save(photo),
    onShare: (photo) => this.#actions.share(photo),
  };

  start() {
    this.#shell.mount();
    installGlobalErrorHandler((error) => this.#shell.toast.showError(error));
    this.#shell.content.append(this.#root);
    this.#load();
  }

  #load() {
    if (!this.#photoId) {
      this.#showPageError(new AppError("PHOTO_NOT_FOUND"));
      return;
    }

    const slots = this.#buildLayout();
    this.#loadMain(slots);

    // Лайки и комментарии грузятся сразу, не дожидаясь фото
    this.#loadBlock(
      slots.likes,
      () => likeService.getLikeInfo(this.#photoId),
      (info) => this.#renderLikes(info)
    );
    this.#loadBlock(
      slots.comments,
      () => commentService.getComments(this.#photoId),
      (comments) => this.#renderComments(comments)
    );
  }

  // Строит пустую раскладку и возвращает места (slots), в которые блоки выводят содержимое
  #buildLayout() {
    this.#root.innerHTML = `
      <div class="photo-page">
        <button type="button" class="photo-page__back">
          ${Icon.render(BACK_ICON_PATH)}
          <span class="visually-hidden">${UI_TEXTS.photo.back}</span>
        </button>
        <div class="photo-page__layout">
          <div data-slot="media"></div>
          <div class="photo-page__info">
            <div data-slot="details"></div>
            <div data-slot="likes"></div>
            <div data-slot="comments"></div>
          </div>
        </div>
        <div data-slot="more"></div>
      </div>`;

    this.#root
      .querySelector(".photo-page__back")
      .addEventListener("click", () => this.#goBack());

    const findSlot = (name) => this.#root.querySelector(`[data-slot="${name}"]`);
    return {
      media: findSlot("media"),
      details: findSlot("details"),
      likes: findSlot("likes"),
      comments: findSlot("comments"),
      more: findSlot("more"),
    };
  }

  // Главный блок. Если он не загрузился, ошибка показывается на всю страницу
  async #loadMain(slots) {
    slots.media.replaceChildren(Loader.render());

    try {
      const photo = await photoService.getPhoto(this.#photoId);
      document.title = `${photo.title} - ${UI_TEXTS.site.name}`;
      slots.media.replaceChildren(new ImageCarousel(photo.images, photo.title).render());
      slots.details.replaceChildren(this.#renderDetails(photo));
      this.#loadMoreFromOwner(slots.more, photo);
    } catch (error) {
      this.#showPageError(translateError(error));
    }
  }

  // Загружает независимый блок страницы: показывает загрузку, результат или ошибку с Retry
  async #loadBlock(slot, load, render) {
    slot.replaceChildren(Loader.render());

    try {
      slot.replaceChildren(render(await load()));
    } catch (error) {
      const appError = translateError(error);
      appError.logDetails();
      slot.replaceChildren(
        ErrorView.render(appError, () => this.#loadBlock(slot, load, render))
      );
    }
  }

  // Необязательный блок: если не загрузился, просто не показывается
  async #loadMoreFromOwner(slot, photo) {
    try {
      const photos = await photoService.getMorePhotosFromOwner(photo.owner.id, photo.id);
      if (photos.length > 0) {
        this.#renderMoreFromOwner(slot, photos);
      }
    } catch (error) {
      translateError(error).logDetails();
    }
  }

  #renderDetails(photo) {
    const element = document.createElement("div");
    element.className = "photo-details";
    element.innerHTML = `
      <div class="photo-details__toolbar">
        <button type="button" class="photo-details__more" disabled>
          ${Icon.render(MORE_ICON_PATH)}
          <span class="visually-hidden">${UI_TEXTS.actions.more}</span>
        </button>
        <button type="button" class="photo-details__share">
          ${Icon.render(SHARE_ICON_PATH)}
          <span class="visually-hidden">${UI_TEXTS.actions.share}</span>
        </button>
        <button type="button" class="photo-details__save">${UI_TEXTS.actions.save}</button>
      </div>
      <h1 class="photo-details__title">${escapeHtml(photo.title)}</h1>
      ${photo.description
        ? `<p class="photo-details__description">${escapeHtml(photo.description)}</p>`
        : ""}
      <a class="photo-details__author"
         href="profile.html?id=${encodeURIComponent(photo.owner.id)}">
        <img class="photo-details__avatar" src="${escapeHtml(photo.owner.avatarUrl)}" alt="">
        <span>${escapeHtml(photo.owner.username)}</span>
      </a>
      <p class="photo-details__date">
        <time datetime="${escapeHtml(photo.createdAt)}"
              title="${escapeHtml(formatFullDate(photo.createdAt))}">
          ${formatRelativeDate(photo.createdAt)}
        </time>
      </p>`;

    // TODO: меню "..." появится позже, пока кнопка отключена
    element
      .querySelector(".photo-details__save")
      .addEventListener("click", () => this.#actions.save(photo));
    element
      .querySelector(".photo-details__share")
      .addEventListener("click", () => this.#actions.share(photo));

    return element;
  }

  // info: { count, isLikedByCurrentUser }
  #renderLikes(info) {
    const element = document.createElement("div");
    element.className = "like-block";
    element.innerHTML = `
      <button type="button" class="like-block__button"
              aria-pressed="${info.isLikedByCurrentUser}">
        ${Icon.render(HEART_ICON_PATH)}
        <span class="visually-hidden">${UI_TEXTS.photo.like}</span>
      </button>
      <span class="like-block__count">${formatCount(info.count)}</span>`;

    element
      .querySelector(".like-block__button")
      .addEventListener("click", () => this.#runAction(() => likeService.toggleLike(this.#photoId)));

    return element;
  }

  #renderComments(comments) {
    const list = new CommentList(comments, (text) =>
      this.#runAction(() => commentService.addComment(this.#photoId, text))
    );
    return list.render();
  }

  #renderMoreFromOwner(slot, photos) {
    const section = document.createElement("section");
    section.className = "photo-page__more";
    section.innerHTML = `<h2 class="photo-page__more-title">${UI_TEXTS.photo.moreFromOwner}</h2>`;

    // Сетка должна попасть в страницу до добавления карточек: колонки считаются по её ширине
    const grid = new PhotoGrid();
    section.append(grid.element);
    slot.replaceChildren(section);
    grid.addPhotos(photos, this.#cardHandlers);
  }

  // Выполняет действие пользователя; ошибка показывается уведомлением
  async #runAction(action) {
    try {
      await action();
    } catch (error) {
      const appError = translateError(error);
      appError.logDetails();
      this.#shell.toast.showError(appError);
    }
  }

  // Если страницу открыли по прямой ссылке, истории нашего сайта нет, и ведём на главную
  #goBack() {
    if (document.referrer.startsWith(location.origin)) {
      history.back();
    } else {
      location.href = HOME_PAGE;
    }
  }

  // Повтор бесполезен, если фото не существует
  #showPageError(error) {
    error.logDetails();
    const retry = error.key === "PHOTO_NOT_FOUND" ? null : () => this.#load();
    this.#root.replaceChildren(ErrorView.render(error, retry));
  }
}

new PhotoPage().start();

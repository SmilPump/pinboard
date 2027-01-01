import { UI_TEXTS } from "../config/ui-texts.js";
import { AppShell } from "../components/app-shell.js";
import { CommentList } from "../components/comment-list.js";
import { ErrorView } from "../components/error-view.js";
import { Icon } from "../components/icon.js";
import { ImageCarousel } from "../components/image-carousel.js";
import { LikeBlock } from "../components/like-block.js";
import { Loader } from "../components/loader.js";
import { PhotoActions } from "../components/photo-actions.js";
import { PhotoGrid } from "../components/photo-grid.js";
import { SaveButton } from "../components/save-button.js";
import { AppError } from "../core/errors/app-error.js";
import { translateError } from "../core/errors/error-translator.js";
import { installGlobalErrorHandler } from "../core/errors/global-error-handler.js";
import { formatFullDate, formatRelativeDate } from "../core/utils/date-format.js";
import { escapeHtml } from "../core/utils/html-escape.js";
import { commentService } from "../services/comment-service.js";
import { likeService } from "../services/like-service.js";
import { photoService } from "../services/photo-service.js";

const HOME_PAGE = "index.html";
const BACK_ICON_PATH = "M19 12H5M12 19l-7-7 7-7";
const SHARE_ICON_PATH = "M12 15V4M8 8l4-4 4 4M5 14v6h14v-6";
const MORE_ICON_PATH = "M5 12h.01M12 12h.01M19 12h.01";

// Страница одного фото. Адрес вида photo.html?id=<id фото>
class PhotoPage {
  #shell = new AppShell();
  #actions = new PhotoActions(this.#shell);
  #root = document.createElement("div");
  #photoId = new URLSearchParams(location.search).get("id");
  #slots = null;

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

    this.#slots = this.#buildLayout();
    this.#loadMain();

    // Лайки и комментарии грузятся сразу, не дожидаясь фото
    this.#loadLikes();
    this.#loadComments();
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

  // Главный блок. Если он не загрузился, ошибка показывается на всю страницу.
  // Кнопке Save нужно знать, сохранено ли фото, поэтому блок ждёт и этот список
  async #loadMain() {
    this.#slots.media.replaceChildren(Loader.render());

    try {
      const [photo] = await Promise.all([
        photoService.getPhoto(this.#photoId),
        this.#actions.whenReady(),
      ]);
      document.title = `${photo.title} - ${UI_TEXTS.site.name}`;
      this.#slots.media.replaceChildren(new ImageCarousel(photo.images, photo.title).render());
      this.#slots.details.replaceChildren(this.#renderDetails(photo));
      this.#loadMoreFromOwner(photo);
    } catch (error) {
      this.#showPageError(translateError(error));
    }
  }

  #loadLikes() {
    return this.#loadBlock(
      this.#slots.likes,
      () => likeService.getLikeInfo(this.#photoId),
      (info) => new LikeBlock(info, (nextLiked) => this.#toggleLike(nextLiked)).render()
    );
  }

  #loadComments() {
    return this.#loadBlock(
      this.#slots.comments,
      () => commentService.getComments(this.#photoId),
      (comments) => new CommentList(comments, (text) => this.#addComment(text)).render()
    );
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
  async #loadMoreFromOwner(photo) {
    try {
      const photos = await photoService.getMorePhotosFromOwner(photo.owner.id, photo.id);
      if (photos.length > 0) {
        this.#renderMoreFromOwner(photos);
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
    const saveButton = new SaveButton({
      className: "photo-details__save",
      isSaved: this.#actions.isSaved(photo),
      onToggle: (nextSaved) => this.#actions.setSaved(photo, nextSaved),
    });
    element.querySelector(".photo-details__toolbar").append(saveButton.render());

    element
      .querySelector(".photo-details__share")
      .addEventListener("click", () => this.#actions.share(photo));

    return element;
  }

  #renderMoreFromOwner(photos) {
    const section = document.createElement("section");
    section.className = "photo-page__more";
    section.innerHTML = `<h2 class="photo-page__more-title">${UI_TEXTS.photo.moreFromOwner}</h2>`;

    // Сетка должна попасть в страницу до добавления карточек: колонки считаются по её ширине
    const grid = new PhotoGrid();
    section.append(grid.element);
    this.#slots.more.replaceChildren(section);
    grid.addPhotos(photos, this.#actions.cardHandlers);
  }

  // Возвращает true, если лайк сохранён; без входа ведёт на страницу входа
  async #toggleLike(nextLiked) {
    const user = await this.#shell.requireLogin();
    if (!user) {
      return false;
    }
    return this.#runAction(() => likeService.setLiked(this.#photoId, nextLiked));
  }

  // После добавления список комментариев загружается заново
  async #addComment(text) {
    const user = await this.#shell.requireLogin();
    if (!user) {
      return;
    }

    const isAdded = await this.#runAction(() => commentService.addComment(this.#photoId, text));
    if (isAdded) {
      await this.#loadComments();
    }
  }

  // Выполняет действие пользователя. Возвращает true при успехе,
  // при ошибке показывает уведомление и возвращает false
  async #runAction(action) {
    try {
      await action();
      return true;
    } catch (error) {
      const appError = translateError(error);
      appError.logDetails();
      this.#shell.toast.showError(appError);
      return false;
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

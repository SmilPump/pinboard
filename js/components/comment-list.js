import { APP_CONFIG } from "../config/app-config.js";
import { UI_TEXTS } from "../config/ui-texts.js";
import { formatRelativeDate } from "../core/utils/date-format.js";
import { escapeHtml } from "../core/utils/html-escape.js";

// Комментарии к фото: заголовок с числом, список и поле ввода
export class CommentList {
  #comments;
  #onSubmit;

  // comments: список { text, createdAt, author }.
  // onSubmit(text) отправляет комментарий; пока он выполняется, кнопка отключена
  constructor(comments, onSubmit) {
    this.#comments = comments;
    this.#onSubmit = onSubmit;
  }

  render() {
    const element = document.createElement("section");
    element.className = "comment-list";
    element.innerHTML = `
      <h2 class="comment-list__title">${this.#renderTitle()}</h2>
      ${this.#renderItems()}
      <form class="comment-list__form">
        <input class="comment-list__input" type="text" name="text" autocomplete="off"
               maxlength="${APP_CONFIG.limits.commentMaxLength}"
               placeholder="${UI_TEXTS.comments.placeholder}"
               aria-label="${UI_TEXTS.comments.inputLabel}">
        <button type="submit" class="comment-list__submit">${UI_TEXTS.comments.post}</button>
      </form>`;

    element
      .querySelector(".comment-list__form")
      .addEventListener("submit", (event) => this.#handleSubmit(event));

    return element;
  }

  #renderTitle() {
    const count = this.#comments.length;
    if (count === 0) {
      return UI_TEXTS.comments.title;
    }
    const label = count === 1 ? UI_TEXTS.comments.countOne : UI_TEXTS.comments.countMany;
    return `${count} ${label}`;
  }

  #renderItems() {
    if (this.#comments.length === 0) {
      return `<p class="comment-list__empty">${UI_TEXTS.comments.empty}</p>`;
    }

    const items = this.#comments.map((comment) => `
      <li class="comment-list__item">
        <img class="comment-list__avatar" src="${escapeHtml(comment.author.avatarUrl)}" alt="">
        <div>
          <p>
            <span class="comment-list__author">${escapeHtml(comment.author.username)}</span>
            ${escapeHtml(comment.text)}
          </p>
          <p class="comment-list__date">${formatRelativeDate(comment.createdAt)}</p>
        </div>
      </li>`);

    return `<ul class="comment-list__items">${items.join("")}</ul>`;
  }

  async #handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const text = new FormData(form).get("text").trim();
    if (!text) {
      return;
    }

    const submitButton = form.querySelector(".comment-list__submit");
    submitButton.disabled = true;
    try {
      await this.#onSubmit(text);
    } finally {
      submitButton.disabled = false;
    }
  }
}

import { UI_TEXTS } from "../config/ui-texts.js";
import { formatCount } from "../core/utils/number-format.js";
import { Icon } from "./icon.js";

const HEART_ICON_PATH =
  "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z";

// Сердечко и счётчик лайков. 
export class LikeBlock {
  #state;
  #onToggle;
  #button = null;
  #countElement = null;

  // info: { count, isLikedByCurrentUser }.
  // onToggle(nextLiked) возвращает true, если изменение сохранено
  constructor(info, onToggle) {
    this.#state = { ...info };
    this.#onToggle = onToggle;
  }

  render() {
    const element = document.createElement("div");
    element.className = "like-block";
    element.innerHTML = `
      <button type="button" class="like-block__button">
        ${Icon.render(HEART_ICON_PATH)}
        <span class="visually-hidden">${UI_TEXTS.photo.like}</span>
      </button>
      <span class="like-block__count"></span>`;

    this.#button = element.querySelector(".like-block__button");
    this.#countElement = element.querySelector(".like-block__count");
    this.#button.addEventListener("click", () => this.#toggle());

    this.#update();
    return element;
  }

  async #toggle() {
    const previousState = this.#state;
    const nextLiked = !previousState.isLikedByCurrentUser;

    this.#state = {
      count: previousState.count + (nextLiked ? 1 : -1),
      isLikedByCurrentUser: nextLiked,
    };
    this.#update();
    this.#button.disabled = true;

    let isSaved = false;
    try {
      isSaved = await this.#onToggle(nextLiked);
    } finally {
      if (!isSaved) {
        this.#state = previousState;
        this.#update();
      }
      this.#button.disabled = false;
    }
  }

  #update() {
    this.#button.setAttribute("aria-pressed", String(this.#state.isLikedByCurrentUser));
    this.#countElement.textContent = formatCount(this.#state.count);
  }
}
import { UI_TEXTS } from "../config/ui-texts.js";
import { escapeHtml } from "../core/utils/html-escape.js";
import { Icon } from "./icon.js";

const PREVIOUS_ICON_PATH = "M15 18l-6-6 6-6";
const NEXT_ICON_PATH = "M9 18l6-6-6-6";

// Просмотр картинок одного фото: стрелки, точки и клавиши со стрелками.
// Если картинка одна, управления нет
export class ImageCarousel {
  #images;
  #altText;
  #currentIndex = 0;
  #imageElement = null;
  #previousButton = null;
  #nextButton = null;
  #dots = [];

  // images: список { url, width, height }, altText: описание для программ чтения с экрана
  constructor(images, altText) {
    this.#images = images;
    this.#altText = altText;
  }

  render() {
    const cover = this.#images[0];
    const element = document.createElement("div");
    element.className = "image-carousel";

    // aspect-ratio занимает место под картинку до её загрузки
    element.innerHTML = `
      <div class="image-carousel__viewport"
           style="aspect-ratio: ${Number(cover.width)} / ${Number(cover.height)}">
        <img class="image-carousel__image" alt="${escapeHtml(this.#altText)}">
      </div>`;

    this.#imageElement = element.querySelector(".image-carousel__image");

    if (this.#images.length > 1) {
      this.#addControls(element.querySelector(".image-carousel__viewport"));
    }

    this.#show(0);
    return element;
  }

  #addControls(viewport) {
    this.#previousButton = this.#createArrow("previous", PREVIOUS_ICON_PATH, UI_TEXTS.photo.previousImage, -1);
    this.#nextButton = this.#createArrow("next", NEXT_ICON_PATH, UI_TEXTS.photo.nextImage, 1);

    const dotsElement = document.createElement("div");
    dotsElement.className = "image-carousel__dots";
    this.#dots = this.#images.map((_, index) => this.#createDot(index));
    dotsElement.append(...this.#dots);

    viewport.append(this.#previousButton, this.#nextButton, dotsElement);
    document.addEventListener("keydown", (event) => this.#handleKey(event));
  }

  // step: на сколько картинок сдвигаться по нажатию (-1 назад, 1 вперёд)
  #createArrow(direction, iconPath, label, step) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `image-carousel__arrow image-carousel__arrow--${direction}`;
    button.innerHTML = `${Icon.render(iconPath)}<span class="visually-hidden">${label}</span>`;
    button.addEventListener("click", () => this.#show(this.#currentIndex + step));
    return button;
  }

  #createDot(index) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "image-carousel__dot";
    dot.setAttribute("aria-label", `${UI_TEXTS.photo.goToImage} ${index + 1}`);
    dot.addEventListener("click", () => this.#show(index));
    return dot;
  }

  // Стрелки клавиатуры не должны листать картинки, пока человек печатает в поле
  #handleKey(event) {
    if (event.target.closest("input, textarea")) {
      return;
    }
    if (event.key === "ArrowLeft") {
      this.#show(this.#currentIndex - 1);
    }
    if (event.key === "ArrowRight") {
      this.#show(this.#currentIndex + 1);
    }
  }

  #show(index) {
    if (index < 0 || index >= this.#images.length) {
      return;
    }

    this.#currentIndex = index;
    this.#imageElement.src = this.#images[index].url;

    if (this.#dots.length === 0) {
      return;
    }

    this.#previousButton.hidden = index === 0;
    this.#nextButton.hidden = index === this.#images.length - 1;
    this.#dots.forEach((dot, dotIndex) => {
      if (dotIndex === index) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  }
}

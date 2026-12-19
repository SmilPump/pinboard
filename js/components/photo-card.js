import { UI_TEXTS } from "../config/ui-texts.js";
import { escapeHtml } from "../core/utils/html-escape.js";
import { Icon } from "./icon.js";

const SHARE_ICON_PATH = "M12 15V4M8 8l4-4 4 4M5 14v6h14v-6";

// Карточка одного фото в ленте
export class PhotoCard {
  // handlers.onSave и handlers.onShare получают фото, по которому нажали кнопку
  static render(photo, handlers) {
    const cover = photo.images[0];
    const element = document.createElement("article");
    element.className = "photo-card";

    //avatar and foto size
    element.innerHTML = `
      <div class="photo-card__cover">
        <a class="photo-card__link" href="photo.html?id=${encodeURIComponent(photo.id)}">
          <img class="photo-card__image" src="${escapeHtml(cover.url)}"
               alt="${escapeHtml(photo.title)}"
               width="${Number(cover.width)}" height="${Number(cover.height)}" loading="lazy">
        </a>
        <div class="photo-card__actions">
          <button type="button" class="photo-card__save">${UI_TEXTS.actions.save}</button>
          <button type="button" class="photo-card__share">
            ${Icon.render(SHARE_ICON_PATH)}
            <span class="visually-hidden">${UI_TEXTS.actions.share}</span>
          </button>
        </div>
      </div>
      <h3 class="photo-card__title">${escapeHtml(photo.title)}</h3>
      <p class="photo-card__author">
        <img class="photo-card__avatar" src="${escapeHtml(photo.owner.avatarUrl)}" alt="">
        <span>${escapeHtml(photo.owner.username)}</span>
      </p>`;

    element
      .querySelector(".photo-card__save")
      .addEventListener("click", () => handlers.onSave(photo));
    element
      .querySelector(".photo-card__share")
      .addEventListener("click", () => handlers.onShare(photo));

    return element;
  }
}

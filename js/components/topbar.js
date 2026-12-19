import { UI_TEXTS } from "../config/ui-texts.js";
import { Icon } from "./icon.js";

const PROFILE_ICON_PATH = "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0";

// Верхняя строка: поиск и ссылка на профиль
export class Topbar {
  #onSearchSubmit;

  // onSearchSubmit вызывается с непустым текстом запроса
  constructor(onSearchSubmit) {
    this.#onSearchSubmit = onSearchSubmit;
  }

  render() {
    const header = document.createElement("header");
    header.className = "app-topbar";
    header.innerHTML = `
      <form class="app-topbar__search" role="search">
        <input class="app-topbar__search-input" type="search" name="query"
               placeholder="${UI_TEXTS.topbar.searchPlaceholder}"
               aria-label="${UI_TEXTS.topbar.searchLabel}">
      </form>
      <a class="app-topbar__profile" href="profile.html"
         title="${UI_TEXTS.topbar.profileLabel}">
        ${Icon.render(PROFILE_ICON_PATH)}
        <span class="visually-hidden">${UI_TEXTS.topbar.profileLabel}</span>
      </a>`;

    header
      .querySelector(".app-topbar__search")
      .addEventListener("submit", (event) => this.#handleSubmit(event));

    return header;
  }

  #handleSubmit(event) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("query").trim();
    if (query) {
      this.#onSearchSubmit(query);
    }
  }
}

import { UI_TEXTS } from "../config/ui-texts.js";
import { buildLoginUrl } from "../core/utils/navigation.js";
import { AccountMenu } from "./account-menu.js";

// Верхняя строка: поиск и блок аккаунта
export class Topbar {
  #onSearchSubmit;
  #onLogout;
  #accountSlot = document.createElement("div");

  // onSearchSubmit получает непустой запрос, onLogout вызывается по кнопке выхода
  constructor({ onSearchSubmit, onLogout }) {
    this.#onSearchSubmit = onSearchSubmit;
    this.#onLogout = onLogout;
  }

  render() {
    const header = document.createElement("header");
    header.className = "app-topbar";
    header.innerHTML = `
      <form class="app-topbar__search" role="search">
        <input class="app-topbar__search-input" type="search" name="query"
               placeholder="${UI_TEXTS.topbar.searchPlaceholder}"
               aria-label="${UI_TEXTS.topbar.searchLabel}">
      </form>`;
      
      // На странице поиска поле показывает текущий запрос
    if (location.pathname.endsWith("search.html")) {
      header.querySelector(".app-topbar__search-input").value =
        new URLSearchParams(location.search).get("q") ?? "";
    }

    header
      .querySelector(".app-topbar__search")
      .addEventListener("submit", (event) => this.#handleSubmit(event));

    this.#accountSlot.className = "app-topbar__account";
    header.append(this.#accountSlot);
    return header;
  }

  // user: профиль вошедшего или null. До вызова блок аккаунта пуст
  showAccount(user) {
    this.#accountSlot.replaceChildren(
      user ? new AccountMenu(user, this.#onLogout).render() : this.#createLoginLink()
    );
  }

  #createLoginLink() {
    const link = document.createElement("a");
    link.className = "app-topbar__login";
    link.href = buildLoginUrl();
    link.textContent = UI_TEXTS.auth.logIn;
    return link;
  }

  #handleSubmit(event) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("query").trim();
    if (query) {
      this.#onSearchSubmit(query);
    }
  }
}

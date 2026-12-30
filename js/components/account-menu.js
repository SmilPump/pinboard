import { UI_TEXTS } from "../config/ui-texts.js";
import { escapeHtml } from "../core/utils/html-escape.js";

// Кнопка с аватаром и выпадающее меню: профиль и выход
export class AccountMenu {
  #user;
  #onLogout;
  #root = document.createElement("div");
  #button = null;
  #panel = null;

  // user: профиль вошедшего, onLogout вызывается по кнопке выхода
  constructor(user, onLogout) {
    this.#user = user;
    this.#onLogout = onLogout;
  }

  render() {
    this.#root.className = "account-menu";
    this.#root.innerHTML = `
      <button type="button" class="account-menu__button"
              aria-haspopup="true" aria-expanded="false">
        <img class="account-menu__avatar" src="${escapeHtml(this.#user.avatarUrl)}" alt="">
        <span class="visually-hidden">${UI_TEXTS.auth.accountMenu}</span>
      </button>
      <div class="account-menu__panel" hidden>
        <p class="account-menu__name">${escapeHtml(this.#user.username)}</p>
        <a class="account-menu__item" href="profile.html">${UI_TEXTS.navigation.profile}</a>
        <button type="button" class="account-menu__item account-menu__logout">
          ${UI_TEXTS.auth.logOut}
        </button>
      </div>`;

    this.#button = this.#root.querySelector(".account-menu__button");
    this.#panel = this.#root.querySelector(".account-menu__panel");

    this.#button.addEventListener("click", () => this.#setOpen(this.#panel.hidden));
    this.#root
      .querySelector(".account-menu__logout")
      .addEventListener("click", () => this.#onLogout());

    document.addEventListener("click", (event) => {
      if (!this.#root.contains(event.target)) {
        this.#setOpen(false);
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !this.#panel.hidden) {
        this.#setOpen(false);
        this.#button.focus();
      }
    });

    return this.#root;
  }

  #setOpen(isOpen) {
    this.#panel.hidden = !isOpen;
    this.#button.setAttribute("aria-expanded", String(isOpen));
  }
}

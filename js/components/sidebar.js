import { UI_TEXTS } from "../config/ui-texts.js";
import { Icon } from "./icon.js";

// href страниц из плана проекта: часть из них появится в следующих частях
const NAVIGATION_ITEMS = Object.freeze([
  { href: "index.html", label: UI_TEXTS.navigation.home, iconPath: "M3 11l9-8 9 8v10H3z" },
  { href: "boards.html", label: UI_TEXTS.navigation.boards, iconPath: "M3 3h8v18H3zM13 3h8v8h-8zM13 13h8v8h-8z" },
  { href: "upload.html", label: UI_TEXTS.navigation.create, iconPath: "M12 5v14M5 12h14" },
  { href: "notifications.html", label: UI_TEXTS.navigation.notifications, iconPath: "M6 9a6 6 0 0112 0c0 6 2 7 2 7H4s2-1 2-7zM10 20a2 2 0 004 0" },
  { href: "messages.html", label: UI_TEXTS.navigation.messages, iconPath: "M4 5h16v11H9l-5 4z" },
  { href: "settings.html", label: UI_TEXTS.navigation.settings, iconPath: "M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3", isBottom: true },
]);

// Боковая панель навигации
export class Sidebar {
  #currentPage;

  // currentPage: имя файла открытой страницы, например "index.html"
  constructor(currentPage) {
    this.#currentPage = currentPage;
  }

  render() {
    const nav = document.createElement("nav");
    nav.className = "app-sidebar";
    nav.setAttribute("aria-label", UI_TEXTS.navigation.main);
    nav.innerHTML = NAVIGATION_ITEMS.map((item) => this.#renderLink(item)).join("");
    return nav;
  }

  #renderLink(item) {
    const bottomClass = item.isBottom ? " app-sidebar__link--bottom" : "";
    const currentAttribute = item.href === this.#currentPage ? ' aria-current="page"' : "";

    return `
      <a class="app-sidebar__link${bottomClass}" href="${item.href}"
         title="${item.label}"${currentAttribute}>
        ${Icon.render(item.iconPath)}
        <span class="visually-hidden">${item.label}</span>
      </a>`;
  }
}

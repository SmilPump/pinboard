import { Sidebar } from "./sidebar.js";
import { Topbar } from "./topbar.js";
import { Toast } from "./toast.js";

const DEFAULT_PAGE = "index.html";

// Общий каркас страницы. На странице должен быть <main id="app-content">
export class AppShell {
  #contentElement;
  #toast;

  constructor() {
    this.#contentElement = document.getElementById("app-content");
    this.#toast = new Toast();
  }

  // Область, куда страница выводит свой контент
  get content() {
    return this.#contentElement;
  }

  get toast() {
    return this.#toast;
  }

  // Вставляет боковую панель и верхнюю строку перед <main>
  mount() {
    // Корневой адрес "/" открывает главную страницу
    const currentPage = location.pathname.split("/").pop() || DEFAULT_PAGE;
    const sidebar = new Sidebar(currentPage).render();
    const topbar = new Topbar((query) => this.#openSearch(query)).render();

    document.body.prepend(sidebar, topbar);
  }

  #openSearch(query) {
    location.href = `search.html?q=${encodeURIComponent(query)}`;
  }
}

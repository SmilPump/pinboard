import { translateError } from "../core/errors/error-translator.js";
import { buildLoginUrl, getReturnUrl } from "../core/utils/navigation.js";
import { authService } from "../services/auth-service.js";
import { Sidebar } from "./sidebar.js";
import { Toast } from "./toast.js";
import { Topbar } from "./topbar.js";

const DEFAULT_PAGE = "index.html";

// Общий каркас страницы. На странице должен быть <main id="app-content">
export class AppShell {
  #contentElement;
  #toast;
  #topbar = null;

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

  // Вставляет боковую панель и верхнюю строку перед <main>, затем подгружает данные аккаунта
  mount() {
    // Корневой адрес "/" открывает главную страницу
    const currentPage = location.pathname.split("/").pop() || DEFAULT_PAGE;
    const sidebar = new Sidebar(currentPage).render();

    this.#topbar = new Topbar({
      onSearchSubmit: (query) => this.#openSearch(query),
      onLogout: () => this.#logOut(),
    });

    document.body.prepend(sidebar, this.#topbar.render());
    this.#showAccount();
  }

  // Для страниц только для вошедших: без входа ведёт на login.html. Возвращает профиль
  async requireLogin() {
    const user = await authService.getCurrentUser();
    if (!user) {
      location.replace(buildLoginUrl());
    }
    return user;
  }

  // Для страниц входа и регистрации: вошедшего ведёт дальше. Возвращает true, если переход начат
  async leaveIfLoggedIn() {
    try {
      if (await authService.getCurrentUser()) {
        location.replace(getReturnUrl());
        return true;
      }
    } catch (error) {
      // Сбой проверки не мешает показать форму
      translateError(error).logDetails();
    }
    return false;
  }

  async #showAccount() {
    try {
      this.#topbar.showAccount(await authService.getCurrentUser());
    } catch (error) {
      translateError(error).logDetails();
      this.#topbar.showAccount(null);
    }
  }

  async #logOut() {
    try {
      await authService.signOut();
      location.reload();
    } catch (error) {
      this.#toast.showError(translateError(error));
    }
  }

  #openSearch(query) {
    location.href = `search.html?q=${encodeURIComponent(query)}`;
  }
}

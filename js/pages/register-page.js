import { UI_TEXTS } from "../config/ui-texts.js";
import { AppShell } from "../components/app-shell.js";
import { AuthForm } from "../components/auth-form.js";
import { Loader } from "../components/loader.js";
import { installGlobalErrorHandler } from "../core/errors/global-error-handler.js";
import { escapeHtml } from "../core/utils/html-escape.js";
import { getReturnUrl } from "../core/utils/navigation.js";
import { validateSignUpFields } from "../core/utils/validators.js";
import { authService } from "../services/auth-service.js";

// Страница регистрации
class RegisterPage {
  #shell = new AppShell();
  #container = document.createElement("div");

  async start() {
    this.#shell.mount();
    installGlobalErrorHandler((error) => this.#shell.toast.showError(error));

    this.#container.className = "auth-page";
    this.#container.append(Loader.render());
    this.#shell.content.append(this.#container);

    if (await this.#shell.leaveIfLoggedIn()) {
      return;
    }
    this.#container.replaceChildren(this.#createForm().render());
  }

  #createForm() {
    return new AuthForm({
      title: UI_TEXTS.auth.signUpTitle,
      fields: [
        { name: "email", label: UI_TEXTS.auth.email, type: "email", autocomplete: "email" },
        { name: "username", label: UI_TEXTS.auth.username, type: "text", autocomplete: "username" },
        { name: "password", label: UI_TEXTS.auth.password, type: "password", autocomplete: "new-password" },
      ],
      submitLabel: UI_TEXTS.auth.signUp,
      validate: validateSignUpFields,
      fieldByErrorKey: {
        USERNAME_TAKEN: "username",
        EMAIL_TAKEN: "email",
        INVALID_EMAIL: "email",
        WEAK_PASSWORD: "password",
      },
      // Параметр return переносится на страницу входа
      footer: {
        text: UI_TEXTS.auth.haveAccount,
        linkText: UI_TEXTS.auth.logIn,
        href: `login.html${location.search}`,
      },
      onSubmit: (values) => this.#signUp(values),
    });
  }

  // Без профиля в ответе нужно подтвердить почту: сессии ещё нет
  async #signUp(values) {
    const user = await authService.signUp(values);
    if (user) {
      location.replace(getReturnUrl());
      return;
    }
    this.#showConfirmEmailNotice();
  }

  #showConfirmEmailNotice() {
    const notice = document.createElement("section");
    notice.className = "auth-card";
    notice.innerHTML = `
      <p class="auth-notice">${UI_TEXTS.auth.confirmEmailNotice}</p>
      <p class="auth-card__footer">
        <a href="login.html${escapeHtml(location.search)}">${UI_TEXTS.auth.logIn}</a>
      </p>`;
    this.#container.replaceChildren(notice);
  }
}

new RegisterPage().start();

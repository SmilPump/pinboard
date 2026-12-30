import { UI_TEXTS } from "../config/ui-texts.js";
import { AppShell } from "../components/app-shell.js";
import { AuthForm } from "../components/auth-form.js";
import { Loader } from "../components/loader.js";
import { installGlobalErrorHandler } from "../core/errors/global-error-handler.js";
import { getReturnUrl } from "../core/utils/navigation.js";
import { validateSignInFields } from "../core/utils/validators.js";
import { authService } from "../services/auth-service.js";

// Страница входа
class LoginPage {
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
      title: UI_TEXTS.auth.logInTitle,
      fields: [
        { name: "email", label: UI_TEXTS.auth.email, type: "email", autocomplete: "email" },
        { name: "password", label: UI_TEXTS.auth.password, type: "password", autocomplete: "current-password" },
      ],
      submitLabel: UI_TEXTS.auth.logIn,
      validate: validateSignInFields,
      fieldByErrorKey: { INVALID_EMAIL: "email" },
      // Параметр return переносится на страницу регистрации
      footer: {
        text: UI_TEXTS.auth.noAccount,
        linkText: UI_TEXTS.auth.signUp,
        href: `register.html${location.search}`,
      },
      onSubmit: (values) => this.#signIn(values),
    });
  }

  async #signIn(values) {
    await authService.signIn(values);
    location.replace(getReturnUrl());
  }
}

new LoginPage().start();

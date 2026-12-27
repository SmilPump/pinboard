import { AppError } from "../core/errors/app-error.js";
import { translateError } from "../core/errors/error-translator.js";
import { dataSource } from "../data/data-source.js";

// Правила входа и регистрации. Профиль вошедшего хранится до выхода или обновления страницы
class AuthService {
  #repository;
  #userPromise = null; // профиль или null, если не вошёл

  constructor(repository) {
    this.#repository = repository;
  }

  // Профиль вошедшего пользователя или null
  getCurrentUser() {
    if (!this.#userPromise) {
      this.#userPromise = this.#repository.getCurrentUser().catch((error) => {
        this.#userPromise = null;
        throw translateError(error);
      });
    }
    return this.#userPromise;
  }

  // Возвращает профиль или null, если нужно подтвердить почту
  async signUp({ email, username, password }) {
    try {
      if (!(await this.#repository.isUsernameAvailable(username))) {
        throw new AppError("USERNAME_TAKEN");
      }
      return this.#remember(await this.#repository.signUp({ email, username, password }));
    } catch (error) {
      throw translateError(error);
    }
  }

  async signIn({ email, password }) {
    try {
      return this.#remember(await this.#repository.signIn({ email, password }));
    } catch (error) {
      throw translateError(error);
    }
  }

  async signOut() {
    try {
      await this.#repository.signOut();
      this.#remember(null);
    } catch (error) {
      throw translateError(error);
    }
  }

  #remember(user) {
    this.#userPromise = Promise.resolve(user);
    return user;
  }
}

export const authService = new AuthService(dataSource.auth);

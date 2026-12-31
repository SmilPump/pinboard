import { AppError } from "../../core/errors/app-error.js";
import { simulateNetwork } from "./mock-network.js";
import { MockStorage } from "./mock-storage.js";
import { SAMPLE_PROFILES } from "./sample-data.js";

export const USERS_KEY = "users";
const SESSION_KEY = "sessionUserId";
export const DEFAULT_AVATAR_URL = "assets/images/default-avatar.svg";

// Заглушка входа: аккаунты хранятся в браузере.
// Пароль лежит открытым текстом, только для разработки
export class MockAuthRepository {
  #storage = new MockStorage();

  // Сессия читается из браузера, задержка сети не нужна
  async getCurrentUser() {
    const userId = this.#storage.read(SESSION_KEY, null);
    const user = this.#readUsers().find((item) => item.id === userId);
    return user ? this.#toProfile(user) : null;
  }

  async isUsernameAvailable(username) {
    await simulateNetwork();
    return !this.#isUsernameTaken(username);
  }

  async signUp({ email, username, password }) {
    await simulateNetwork();

    const users = this.#readUsers();
    const normalizedEmail = email.toLowerCase();

    if (users.some((user) => user.email === normalizedEmail)) {
      throw new AppError("EMAIL_TAKEN");
    }
    if (this.#isUsernameTaken(username)) {
      throw new AppError("USERNAME_TAKEN");
    }

    const user = { id: crypto.randomUUID(), email: normalizedEmail, username, password };
    this.#storage.write(USERS_KEY, [...users, user]);
    this.#storage.write(SESSION_KEY, user.id);
    return this.#toProfile(user);
  }

  async signIn({ email, password }) {
    await simulateNetwork();

    const normalizedEmail = email.toLowerCase();
    const user = this.#readUsers().find(
      (item) => item.email === normalizedEmail && item.password === password
    );

    if (!user) {
      throw new AppError("INVALID_CREDENTIALS");
    }

    this.#storage.write(SESSION_KEY, user.id);
    return this.#toProfile(user);
  }

  async signOut() {
    this.#storage.remove(SESSION_KEY);
  }

  #readUsers() {
    return this.#storage.read(USERS_KEY, []);
  }

  // Имена сравниваются без учёта регистра, как уникальный индекс в базе.
  // Занятыми считаются и имена демо-авторов
  #isUsernameTaken(username) {
    const lowerName = username.toLowerCase();
    return [...SAMPLE_PROFILES, ...this.#readUsers()]
      .some((item) => item.username.toLowerCase() === lowerName);
  }

  #toProfile(user) {
    return { id: user.id, username: user.username, avatarUrl: DEFAULT_AVATAR_URL };
  }
}

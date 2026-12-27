import { AppError } from "../../core/errors/app-error.js";

const KEY_PREFIX = "pinboard:";

// Хранилище заглушек в localStorage: данные остаются после обновления страницы
export class MockStorage {
  read(key, fallback) {
    try {
      const raw = localStorage.getItem(KEY_PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  write(key, value) {
    try {
      localStorage.setItem(KEY_PREFIX + key, JSON.stringify(value));
    } catch (error) {
      throw new AppError("UNEXPECTED_ERROR", error);
    }
  }

  remove(key) {
    localStorage.removeItem(KEY_PREFIX + key);
  }
}

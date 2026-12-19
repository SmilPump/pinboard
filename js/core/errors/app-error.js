import { APP_CONFIG } from "../../config/app-config.js";
import { ERROR_CATALOG } from "./error-catalog.js";

// Единственный тип ошибки, который доходит до интерфейса
export class AppError extends Error {
  // Технические подробности, снаружи класса недоступны
  #details;

  // Неизвестный ключ превращается в UNEXPECTED_ERROR
  constructor(key, details = null) {
    const resolvedKey = Object.hasOwn(ERROR_CATALOG, key) ? key : "UNEXPECTED_ERROR";
    const entry = ERROR_CATALOG[resolvedKey];

    super(entry.message);
    this.name = "AppError";
    this.key = resolvedKey;
    this.code = entry.code;
    this.title = entry.title;
    this.#details = details;
  }

  // Пишет подробности в консоль только в режиме разработки
  logDetails() {
    if (!APP_CONFIG.isDevelopment) {
      return;
    }
    console.error(`[${this.code}] ${this.key}`, this.#details);
  }
}

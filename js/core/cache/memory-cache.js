// Кэш в памяти с временем жизни записей
export class MemoryCache {
  #timeToLiveMs;
  #entries = new Map(); // ключ -> { value, expiresAt }
  #pendingLoads = new Map(); // ключ -> Promise незавершённой загрузки

  constructor(timeToLiveMs) {
    this.#timeToLiveMs = timeToLiveMs;
  }

  // Возвращает undefined, если записи нет или она просрочена.
  // Значение undefined в кэше хранить нельзя: его не отличить от отсутствия записи
  get(key) {
    const entry = this.#entries.get(key);
    if (!entry) {
      return undefined;
    }
    if (Date.now() >= entry.expiresAt) {
      this.#entries.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key, value) {
    this.#entries.set(key, { value, expiresAt: Date.now() + this.#timeToLiveMs });
  }

  // Методы сброса убирают и незавершённые загрузки: иначе устаревший результат
  // попал бы в кэш уже после сброса
  delete(key) {
    this.#entries.delete(key);
    this.#pendingLoads.delete(key);
  }

  // Удаляет все ключи с общим началом, например "photos:feed"
  deleteByPrefix(prefix) {
    for (const store of [this.#entries, this.#pendingLoads]) {
      for (const key of store.keys()) {
        if (key.startsWith(prefix)) {
          store.delete(key);
        }
      }
    }
  }

  clear() {
    this.#entries.clear();
    this.#pendingLoads.clear();
  }

  // Берёт значение из кэша или вызывает load() и сохраняет результат.
  // Параллельные запросы с одним ключом делят одну загрузку.
  // Если load() завершилась ошибкой, в кэш ничего не попадает
  async getOrLoad(key, load) {
    const cached = this.get(key);
    if (cached !== undefined) {
      return cached;
    }

    if (this.#pendingLoads.has(key)) {
      return this.#pendingLoads.get(key);
    }

    const promise = load()
      .then((value) => {
        // Загрузка могла быть отменена сбросом, тогда результат не сохраняем
        if (this.#pendingLoads.get(key) === promise) {
          this.set(key, value);
        }
        return value;
      })
      .finally(() => {
        if (this.#pendingLoads.get(key) === promise) {
          this.#pendingLoads.delete(key);
        }
      });

    this.#pendingLoads.set(key, promise);
    return promise;
  }
}

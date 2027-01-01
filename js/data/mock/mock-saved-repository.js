import { simulateNetwork } from "./mock-network.js";
import { MockStorage } from "./mock-storage.js";

const SAVED_KEY = "saved";

// Заглушка хранилища сохранённых фото: записи лежат в браузере
export class MockSavedRepository {
  #storage = new MockStorage();

  // Id фото, сохранённых пользователем
  async getSavedPhotoIds(userId) {
    await simulateNetwork();

    return this.#read()
      .filter((item) => item.userId === userId)
      .map((item) => item.photoId);
  }

  // Повторное сохранение игнорируется
  async addSaved({ userId, photoId }) {
    await simulateNetwork();

    const items = this.#read();
    if (items.some((item) => item.userId === userId && item.photoId === photoId)) {
      return;
    }
    this.#storage.write(SAVED_KEY, [...items, { userId, photoId }]);
  }

  async removeSaved({ userId, photoId }) {
    await simulateNetwork();

    const items = this.#read()
      .filter((item) => !(item.userId === userId && item.photoId === photoId));
    this.#storage.write(SAVED_KEY, items);
  }

  #read() {
    return this.#storage.read(SAVED_KEY, []);
  }
}

import { simulateNetwork } from "./mock-network.js";
import { MockStorage } from "./mock-storage.js";
import { SAMPLE_LIKES } from "./sample-data.js";

const LIKES_KEY = "likes";

// Заглушка хранилища лайков: лайки пользователей лежат в браузере поверх демо-данных
export class MockLikeRepository {
  #storage = new MockStorage();

  // { count, isLikedByCurrentUser }; userId равен null, если пользователь не вошёл
  async getLikeInfo(photoId, userId) {
    await simulateNetwork();

    const likes = [...SAMPLE_LIKES, ...this.#readStoredLikes()]
      .filter((like) => like.photoId === photoId);

    return {
      count: likes.length,
      isLikedByCurrentUser: likes.some((like) => like.userId === userId),
    };
  }

  // Повторный лайк того же пользователя Ignor
  async addLike({ userId, photoId }) {
    await simulateNetwork();

    const likes = this.#readStoredLikes();
    if (likes.some((like) => like.userId === userId && like.photoId === photoId)) {
      return;
    }
    this.#storage.write(LIKES_KEY, [...likes, { userId, photoId }]);
  }

  async removeLike({ userId, photoId }) {
    await simulateNetwork();

    const likes = this.#readStoredLikes()
      .filter((like) => !(like.userId === userId && like.photoId === photoId));
    this.#storage.write(LIKES_KEY, likes);
  }

  #readStoredLikes() {
    return this.#storage.read(LIKES_KEY, []);
  }
}
import { simulateNetwork } from "./mock-network.js";
import { findMockProfile } from "./mock-profiles.js";
import { MockStorage } from "./mock-storage.js";
import { SAMPLE_COMMENTS } from "./sample-data.js";

const COMMENTS_KEY = "comments";

// Заглушка хранилища комментариев: новые комментарии лежат в браузере поверх демо-данных
export class MockCommentRepository {
  #storage = new MockStorage();

  // Комментарии фото вместе с авторами, новые первыми
  async getComments(photoId) {
    await simulateNetwork();

    return [...SAMPLE_COMMENTS, ...this.#storage.read(COMMENTS_KEY, [])]
      .filter((comment) => comment.photoId === photoId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((comment) => ({
        id: comment.id,
        text: comment.text,
        createdAt: comment.createdAt,
        author: findMockProfile(comment.authorId),
      }));
  }

  async addComment({ photoId, authorId, text }) {
    await simulateNetwork();

    const comment = {
      id: crypto.randomUUID(),
      photoId,
      authorId,
      text,
      createdAt: new Date().toISOString(),
    };
    this.#storage.write(COMMENTS_KEY, [...this.#storage.read(COMMENTS_KEY, []), comment]);
  }
}

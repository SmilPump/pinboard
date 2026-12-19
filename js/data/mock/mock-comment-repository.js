import { simulateNetwork } from "./mock-network.js";
import { SAMPLE_COMMENTS, SAMPLE_PROFILES } from "./sample-data.js";

// Заглушка хранилища комментариев
export class MockCommentRepository {
  // Возвращает комментарии фото вместе с авторами, новые первыми
  async getComments(photoId) {
    await simulateNetwork();

    return SAMPLE_COMMENTS
      .filter((comment) => comment.photoId === photoId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((comment) => ({
        id: comment.id,
        text: comment.text,
        createdAt: comment.createdAt,
        author: SAMPLE_PROFILES.find((profile) => profile.id === comment.authorId),
      }));
  }
}

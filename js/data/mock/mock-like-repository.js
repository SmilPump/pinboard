import { simulateNetwork } from "./mock-network.js";
import { SAMPLE_LIKES } from "./sample-data.js";

// Заглушка хранилища лайков
export class MockLikeRepository {
  // Возвращает { count, isLikedByCurrentUser }.
  // TODO: в части 5 появится текущий пользователь, и флаг станет настоящим
  async getLikeInfo(photoId) {
    await simulateNetwork();

    const count = SAMPLE_LIKES.filter((like) => like.photoId === photoId).length;
    return { count, isLikedByCurrentUser: false };
  }
}

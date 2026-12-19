import { APP_CONFIG } from "../config/app-config.js";
import { MockCommentRepository } from "./mock/mock-comment-repository.js";
import { MockLikeRepository } from "./mock/mock-like-repository.js";
import { MockPhotoRepository } from "./mock/mock-photo-repository.js";

//место, где выбирается источник данных.
// TODO: supabase
const DATA_SOURCES = {
  mock: {
    photos: new MockPhotoRepository(),
    likes: new MockLikeRepository(),
    comments: new MockCommentRepository(),
  },
};

export const dataSource = DATA_SOURCES[APP_CONFIG.dataSource];

if (!dataSource) {
  throw new Error(`Unknown data source: ${APP_CONFIG.dataSource}`);
}

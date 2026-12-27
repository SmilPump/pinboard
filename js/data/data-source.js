import { APP_CONFIG } from "../config/app-config.js";
import { MockCommentRepository } from "./mock/mock-comment-repository.js";
import { MockLikeRepository } from "./mock/mock-like-repository.js";
import { MockPhotoRepository } from "./mock/mock-photo-repository.js";
import { SupabaseCommentRepository } from "./supabase/supabase-comment-repository.js";
import { SupabaseLikeRepository } from "./supabase/supabase-like-repository.js";
import { SupabasePhotoRepository } from "./supabase/supabase-photo-repository.js";

// Источник данных выбирается настройкой dataSource
const DATA_SOURCE_FACTORIES = {
  mock: () => ({
    photos: new MockPhotoRepository(),
    likes: new MockLikeRepository(),
    comments: new MockCommentRepository(),
  }),
  supabase: () => ({
    photos: new SupabasePhotoRepository(),
    likes: new SupabaseLikeRepository(),
    comments: new SupabaseCommentRepository(),
  }),
};

const createDataSource = DATA_SOURCE_FACTORIES[APP_CONFIG.dataSource];

if (!createDataSource) {
  throw new Error(`Unknown data source: ${APP_CONFIG.dataSource}`);
}

export const dataSource = createDataSource();

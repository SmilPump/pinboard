import { APP_CONFIG } from "../config/app-config.js";
import { MockAuthRepository } from "./mock/mock-auth-repository.js";
import { MockCommentRepository } from "./mock/mock-comment-repository.js";
import { MockLikeRepository } from "./mock/mock-like-repository.js";
import { MockPhotoRepository } from "./mock/mock-photo-repository.js";
import { MockSavedRepository } from "./mock/mock-saved-repository.js";
import { SupabaseAuthRepository } from "./supabase/supabase-auth-repository.js";
import { SupabaseCommentRepository } from "./supabase/supabase-comment-repository.js";
import { SupabaseLikeRepository } from "./supabase/supabase-like-repository.js";
import { SupabasePhotoRepository } from "./supabase/supabase-photo-repository.js";
import { SupabaseSavedRepository } from "./supabase/supabase-saved-repository.js";

// Источник данных выбирается настройкой dataSource
const DATA_SOURCE_FACTORIES = {
  mock: () => ({
    auth: new MockAuthRepository(),
    photos: new MockPhotoRepository(),
    likes: new MockLikeRepository(),
    comments: new MockCommentRepository(),
    saved: new MockSavedRepository(),
  }),
  supabase: () => ({
    auth: new SupabaseAuthRepository(),
    photos: new SupabasePhotoRepository(),
    likes: new SupabaseLikeRepository(),
    comments: new SupabaseCommentRepository(),
    saved: new SupabaseSavedRepository(),
  }),
};

const createDataSource = DATA_SOURCE_FACTORIES[APP_CONFIG.dataSource];

if (!createDataSource) {
  throw new Error(`Unknown data source: ${APP_CONFIG.dataSource}`);
}

export const dataSource = createDataSource();

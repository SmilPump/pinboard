// Глобальные настройки приложения (иммутабельны)
export const APP_CONFIG = Object.freeze({
  // Источник данных: "mock" | "supabase"
  dataSource: "supabase",

  // Включает технические детали ошибок в консоли
  isDevelopment: true,

  feed: Object.freeze({
    pageSize: 20,
  }),

  upload: Object.freeze({
    maxFileSizeBytes: 5 * 1024 * 1024,
    allowedMimeTypes: Object.freeze(["image/jpeg", "image/png", "image/webp"]),
    maxImagesPerPhoto: 5,
    maxImageSidePx: 1600, // ресайз по длинной стороне перед загрузкой
    outputQuality: 0.85, // качество JPEG после уменьшения, от 0 до 1
  }),

  limits: Object.freeze({
    titleMaxLength: 100,
    descriptionMaxLength: 500,
    commentMaxLength: 300,
    usernameMinLength: 3,
    usernameMaxLength: 30,
    passwordMinLength: 8,
  }),

  search: Object.freeze({
    debounceMs: 400,
    maxQueryLength: 100,
  }),

  cache: Object.freeze({
    timeToLiveMs: 5 * 60 * 1000,
  }),

  photoPage: Object.freeze({
  moreFromOwnerLimit: 6,
  }),

  storage: Object.freeze({
    bucket: "photos",
  }),

  // Настройки заглушек данных
  mock: Object.freeze({
    networkDelayMs: 300,
    simulateFailure: false, // true: любая загрузка завершается ошибкой E-3001
    uploadMaxSidePx: 800,
    uploadQuality: 0.7,
  }),

  // publishable key. i url
  supabase: Object.freeze({
    libraryVersion: "2.110.0",
    url: "https://psflquknyhxpkiksyrgh.supabase.co",
    publishableKey: "sb_publishable_DDMFrqidtJRdE_9IS9_rYg_7PchHRCa",
  }),
});

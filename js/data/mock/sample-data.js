const DEFAULT_AVATAR = "assets/images/default-avatar.svg";
const SAMPLES_PATH = "assets/images/samples";


export const SAMPLE_PROFILES = Object.freeze([
  { id: "user-1", username: "anna", avatarUrl: DEFAULT_AVATAR },
  { id: "user-2", username: "oleg", avatarUrl: DEFAULT_AVATAR },
  { id: "user-3", username: "mila", avatarUrl: DEFAULT_AVATAR },
  { id: "user-4", username: "ivan", avatarUrl: DEFAULT_AVATAR },
]);

// Новые фото идут первыми: дата создания убывает
export const SAMPLE_PHOTOS = Object.freeze([
  { id: "photo-1", ownerId: "user-1", title: "Neon raccoon", description: "Digital art in blue and violet.", createdAt: "2026-12-18T10:00:00Z" },
  { id: "photo-2", ownerId: "user-2", title: "Lion portrait", description: "A close look at the king of the savanna.", createdAt: "2026-12-17T16:30:00Z" },
  { id: "photo-3", ownerId: "user-3", title: "Wolf on a rock", description: "Waiting at sunset.", createdAt: "2026-12-16T09:15:00Z" },
  { id: "photo-4", ownerId: "user-4", title: "Hidden waterfall", description: "A forest canyon after the rain.", createdAt: "2026-12-15T12:45:00Z" },
  { id: "photo-5", ownerId: "user-1", title: "Turquoise coast", description: "Clear water between the rocks.", createdAt: "2026-12-14T08:20:00Z" },
  { id: "photo-6", ownerId: "user-2", title: "Wildflower field", description: "Summer evening in the countryside.", createdAt: "2026-12-13T18:10:00Z" },
  { id: "photo-7", ownerId: "user-3", title: "Curious kitten", description: "", createdAt: "2026-12-12T14:00:00Z" },
  { id: "photo-8", ownerId: "user-4", title: "Light burst", description: "An abstract explosion of color.", createdAt: "2026-12-11T20:35:00Z" },
  { id: "photo-9", ownerId: "user-1", title: "Spring bouquet", description: "Tulips, roses and gerberas.", createdAt: "2026-12-10T11:05:00Z" },
  { id: "photo-10", ownerId: "user-2", title: "Raccoon in the leaves", description: "", createdAt: "2026-12-09T15:50:00Z" },
  { id: "photo-11", ownerId: "user-3", title: "Mountain lake", description: "Morning reflection.", createdAt: "2026-12-08T07:25:00Z" },
  { id: "photo-12", ownerId: "user-4", title: "Ladybug", description: "A macro shot.", createdAt: "2026-12-07T13:40:00Z" },
  { id: "photo-13", ownerId: "user-1", title: "Frozen texture", description: "Ice close up.", createdAt: "2026-12-06T19:00:00Z" },
]);

// Размеры картинок сетке
export const SAMPLE_PHOTO_IMAGES = Object.freeze([
  { id: "image-1", photoId: "photo-1", url: `${SAMPLES_PATH}/photo-01.jpg`, width: 422, height: 727, position: 0 },
  { id: "image-2", photoId: "photo-2", url: `${SAMPLES_PATH}/photo-02.jpg`, width: 300, height: 300, position: 0 },
  { id: "image-3", photoId: "photo-3", url: `${SAMPLES_PATH}/photo-03.jpg`, width: 370, height: 540, position: 0 },
  { id: "image-4", photoId: "photo-4", url: `${SAMPLES_PATH}/photo-04.jpg`, width: 429, height: 715, position: 0 },
  { id: "image-5", photoId: "photo-5", url: `${SAMPLES_PATH}/photo-05.jpg`, width: 547, height: 365, position: 0 },
  { id: "image-6", photoId: "photo-6", url: `${SAMPLES_PATH}/photo-06.jpg`, width: 316, height: 632, position: 0 },
  { id: "image-7", photoId: "photo-7", url: `${SAMPLES_PATH}/photo-07.jpg`, width: 565, height: 353, position: 0 },
  { id: "image-8", photoId: "photo-8", url: `${SAMPLES_PATH}/photo-08.jpg`, width: 738, height: 414, position: 0 },
  { id: "image-9", photoId: "photo-9", url: `${SAMPLES_PATH}/photo-09.jpg`, width: 458, height: 670, position: 0 },
  { id: "image-10", photoId: "photo-10", url: `${SAMPLES_PATH}/photo-10.jpg`, width: 280, height: 498, position: 0 },
  { id: "image-11", photoId: "photo-11", url: `${SAMPLES_PATH}/photo-11.jpg`, width: 669, height: 457, position: 0 },
  { id: "image-12", photoId: "photo-12", url: `${SAMPLES_PATH}/photo-12.jpg`, width: 272, height: 185, position: 0 },
  { id: "image-13", photoId: "photo-13", url: `${SAMPLES_PATH}/photo-13.jpg`, width: 275, height: 183, position: 0 },
  { id: "image-14", photoId: "photo-1", url: `${SAMPLES_PATH}/photo-10.jpg`, width: 280, height: 498, position: 1 },
  { id: "image-15", photoId: "photo-4", url: `${SAMPLES_PATH}/photo-06.jpg`, width: 316, height: 632, position: 1 },
  { id: "image-16", photoId: "photo-4", url: `${SAMPLES_PATH}/photo-11.jpg`, width: 669, height: 457, position: 2 },
  { id: "image-17", photoId: "photo-9", url: `${SAMPLES_PATH}/photo-12.jpg`, width: 272, height: 185, position: 1 },
]);

// Каждая запись это один лайк: пользователь поставил лайк фото
export const SAMPLE_LIKES = Object.freeze([
  { userId: "user-2", photoId: "photo-1" },
  { userId: "user-3", photoId: "photo-1" },
  { userId: "user-4", photoId: "photo-1" },
  { userId: "user-1", photoId: "photo-2" },
  { userId: "user-3", photoId: "photo-2" },
  { userId: "user-1", photoId: "photo-3" },
  { userId: "user-1", photoId: "photo-4" },
  { userId: "user-2", photoId: "photo-4" },
  { userId: "user-3", photoId: "photo-4" },
  { userId: "user-4", photoId: "photo-4" },
  { userId: "user-2", photoId: "photo-5" },
  { userId: "user-3", photoId: "photo-9" },
  { userId: "user-4", photoId: "photo-9" },
  { userId: "user-1", photoId: "photo-11" },
  { userId: "user-2", photoId: "photo-11" },
]);

export const SAMPLE_COMMENTS = Object.freeze([
  { id: "comment-1", photoId: "photo-1", authorId: "user-2", text: "The colors are incredible.", createdAt: "2026-12-18T12:10:00Z" },
  { id: "comment-2", photoId: "photo-1", authorId: "user-3", text: "Looks like a poster from a game.", createdAt: "2026-12-18T15:42:00Z" },
  { id: "comment-3", photoId: "photo-1", authorId: "user-4", text: "Where can I find more of this artist?", createdAt: "2026-12-19T08:05:00Z" },
  { id: "comment-4", photoId: "photo-2", authorId: "user-1", text: "Those eyes are unreal.", createdAt: "2026-12-17T18:20:00Z" },
  { id: "comment-5", photoId: "photo-2", authorId: "user-4", text: "Great detail on the mane.", createdAt: "2026-12-18T09:30:00Z" },
  { id: "comment-6", photoId: "photo-4", authorId: "user-1", text: "I want to go there.", createdAt: "2026-12-15T14:00:00Z" },
  { id: "comment-7", photoId: "photo-4", authorId: "user-2", text: "Is this a national park?", createdAt: "2026-12-15T16:25:00Z" },
  { id: "comment-8", photoId: "photo-4", authorId: "user-3", text: "So green and peaceful.", createdAt: "2026-12-16T07:45:00Z" },
  { id: "comment-9", photoId: "photo-4", authorId: "user-1", text: "Beautiful shot.", createdAt: "2026-12-17T10:15:00Z" },
  { id: "comment-10", photoId: "photo-9", authorId: "user-2", text: "Perfect colors for spring.", createdAt: "2026-12-10T17:30:00Z" },
]);


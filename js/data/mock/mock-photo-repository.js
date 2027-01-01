import { AppError } from "../../core/errors/app-error.js";
import { simulateNetwork } from "./mock-network.js";
import { findMockProfile } from "./mock-profiles.js";
import { MockStorage } from "./mock-storage.js";
import { SAMPLE_PHOTOS, SAMPLE_PHOTO_IMAGES } from "./sample-data.js";

const UPLOADS_KEY = "uploads";

function sortNewestFirst(photos) {
  return [...photos].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function readAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

// Заглушка хранилища фото, методы и формат ответа как у Supabase.
// Загруженные пользователем фото лежат в браузере поверх демо-данных
export class MockPhotoRepository {
  #storage = new MockStorage();

  // Возвращает { photos, hasMore }, новые фото идут первыми
  async getPhotos({ offset, limit }) {
    await simulateNetwork();

    const { photos, images } = this.#readAll();
    const newestFirst = sortNewestFirst(photos);
    const page = newestFirst.slice(offset, offset + limit);

    return {
      photos: page.map((sample) => this.#buildPhoto(sample, images)),
      hasMore: offset + limit < newestFirst.length,
    };
  }

  // Если фото нет, выбрасывает PHOTO_NOT_FOUND
  async getPhotoById(id) {
    await simulateNetwork();

    const { photos, images } = this.#readAll();
    const sample = photos.find((photo) => photo.id === id);
    if (!sample) {
      throw new AppError("PHOTO_NOT_FOUND");
    }
    return this.#buildPhoto(sample, images);
  }

  // Другие фото автора, новые первыми
  async getPhotosByOwner({ ownerId, excludePhotoId, limit }) {
    await simulateNetwork();

    const { photos, images } = this.#readAll();
    const ownerPhotos = photos.filter(
      (photo) => photo.ownerId === ownerId && photo.id !== excludePhotoId
    );
    return sortNewestFirst(ownerPhotos)
      .slice(0, limit)
      .map((sample) => this.#buildPhoto(sample, images));
  }

  // Поиск по названию и описанию без учёта регистра; формат ответа как у getPhotos
  async searchPhotos({ query, offset, limit }) {
    await simulateNetwork();

    const needle = query.toLowerCase();
    const { photos, images } = this.#readAll();
    const matches = sortNewestFirst(
      photos.filter(
        (photo) =>
          photo.title.toLowerCase().includes(needle) ||
          photo.description.toLowerCase().includes(needle)
      )
    );

    return {
      photos: matches.slice(offset, offset + limit).map((sample) => this.#buildPhoto(sample, images)),
      hasMore: offset + limit < matches.length,
    };
  }

  // images: список { blob, width, height }. Возвращает id нового фото
  async createPhoto({ ownerId, title, description, images }) {
    await simulateNetwork();

    const photoId = crypto.randomUUID();
    const imageRows = await Promise.all(
      images.map(async (image, position) => ({
        id: crypto.randomUUID(),
        photoId,
        url: await readAsDataUrl(image.blob),
        width: image.width,
        height: image.height,
        position,
      }))
    );

    const uploads = this.#readUploads();
    const photo = { id: photoId, ownerId, title, description, createdAt: new Date().toISOString() };

    try {
      this.#storage.write(UPLOADS_KEY, {
        photos: [...uploads.photos, photo],
        images: [...uploads.images, ...imageRows],
      });
    } catch (error) {
      // Место в браузере кончилось
      throw new AppError("UPLOAD_FAILED", error);
    }
    return photoId;
  }

  // Удаляет только загруженные пользователем фото, демо-фото не удаляется 
  async deletePhoto(photoId) {
    await simulateNetwork();

    const uploads = this.#readUploads();
    if (!uploads.photos.some((photo) => photo.id === photoId)) {
      throw new AppError("ACCESS_DENIED");
    }

    this.#storage.write(UPLOADS_KEY, {
      photos: uploads.photos.filter((photo) => photo.id !== photoId),
      images: uploads.images.filter((image) => image.photoId !== photoId),
    });
  }

  #readUploads() {
    return this.#storage.read(UPLOADS_KEY, { photos: [], images: [] });
  }

  #readAll() {
    const uploads = this.#readUploads();
    return {
      photos: [...SAMPLE_PHOTOS, ...uploads.photos],
      images: [...SAMPLE_PHOTO_IMAGES, ...uploads.images],
    };
  }

  // фото вместе с автором и картинками, как  запрос к базе
  #buildPhoto(sample, images) {
    return {
      id: sample.id,
      title: sample.title,
      description: sample.description,
      createdAt: sample.createdAt,
      owner: findMockProfile(sample.ownerId),
      images: images
        .filter((image) => image.photoId === sample.id)
        .sort((a, b) => a.position - b.position),
    };
  }
}

import { AppError } from "../../core/errors/app-error.js";
import { simulateNetwork } from "./mock-network.js";
import { SAMPLE_PHOTOS, SAMPLE_PHOTO_IMAGES, SAMPLE_PROFILES } from "./sample-data.js";

function sortNewestFirst(photos) {
  return [...photos].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// Заглушка хранилища фото. Методы и формат ответа такие же, как будут у Supabase
export class MockPhotoRepository {
  // Возвращает { photos, hasMore }, новые фото идут первыми
  async getPhotos({ offset, limit }) {
    await simulateNetwork();

    const newestFirst = sortNewestFirst(SAMPLE_PHOTOS);
    const page = newestFirst.slice(offset, offset + limit);

    return {
      photos: page.map((sample) => this.#buildPhoto(sample)),
      hasMore: offset + limit < newestFirst.length,
    };
  }

  // Если фото нет, выбрасывает PHOTO_NOT_FOUND
  async getPhotoById(id) {
    await simulateNetwork();

    const sample = SAMPLE_PHOTOS.find((photo) => photo.id === id);
    if (!sample) {
      throw new AppError("PHOTO_NOT_FOUND");
    }
    return this.#buildPhoto(sample);
  }

  // Другие фото автора, новые первыми
  async getPhotosByOwner({ ownerId, excludePhotoId, limit }) {
    await simulateNetwork();

    const ownerPhotos = SAMPLE_PHOTOS.filter(
      (photo) => photo.ownerId === ownerId && photo.id !== excludePhotoId
    );
    return sortNewestFirst(ownerPhotos)
      .slice(0, limit)
      .map((sample) => this.#buildPhoto(sample));
  }

  // Собирает фото вместе с автором и картинками, как это сделает запрос к базе
  #buildPhoto(sample) {
    const images = SAMPLE_PHOTO_IMAGES
      .filter((image) => image.photoId === sample.id)
      .sort((a, b) => a.position - b.position);

    return {
      id: sample.id,
      title: sample.title,
      description: sample.description,
      createdAt: sample.createdAt,
      owner: SAMPLE_PROFILES.find((profile) => profile.id === sample.ownerId),
      images,
    };
  }
}
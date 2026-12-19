import { simulateNetwork } from "./mock-network.js";
import { SAMPLE_PHOTOS, SAMPLE_PHOTO_IMAGES, SAMPLE_PROFILES } from "./sample-data.js";

// Заглушка хранилища фото
export class MockPhotoRepository {
  // Возвращает { photos, hasMore }, новые фото идут первыми
  async getPhotos({ offset, limit }) {
    await simulateNetwork();

    const newestFirst = [...SAMPLE_PHOTOS].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const page = newestFirst.slice(offset, offset + limit);

    return {
      photos: page.map((sample) => this.#buildPhoto(sample)),
      hasMore: offset + limit < newestFirst.length,
    };
  }

  // Собирает фото вместе с автором и картинками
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

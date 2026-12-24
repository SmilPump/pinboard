import { debounce } from "../core/utils/debounce.js";
import { PhotoCard } from "./photo-card.js";

const MIN_COLUMN_WIDTH_PX = 220;
const COLUMN_GAP_PX = 16; // равен --space-3 в base.css
const CAPTION_HEIGHT_PX = 56; // название и автор под картинкой
const RESIZE_DELAY_MS = 150;

// Сетка фото в несколько колонок. Каждая новая карточка попадает в самую короткую колонку
export class PhotoGrid {
  #element = document.createElement("div");
  #items = []; // все карточки: { element, aspectRatio }
  #columns = []; // колонки: { element, height }
  #columnWidth = 0;

  constructor() {
    this.#element.className = "photo-grid";
    window.addEventListener("resize", debounce(() => this.#handleResize(), RESIZE_DELAY_MS));
  }

  // Элемент нужно вставить в страницу до первого добавления: число колонок считается по его ширине
  get element() {
    return this.#element;
  }

  // Создаёт карточки для фото и раскладывает их по колонкам.
  // handlers: { onSave, onShare }, как у PhotoCard
  addPhotos(photos, handlers) {
    this.addItems(
      photos.map((photo) => {
        const cover = photo.images[0];
        return {
          element: PhotoCard.render(photo, handlers),
          aspectRatio: cover.height / cover.width,
        };
      })
    );
  }

  // item: { element: карточка, aspectRatio: высота картинки / ширина картинки }
  addItems(items) {
    if (this.#columns.length === 0) {
      this.#buildColumns();
    }

    for (const item of items) {
      this.#items.push(item);
      this.#place(item);
    }
  }

  // При смене ширины окна карточки раскладываются заново, если число колонок изменилось
  #handleResize() {
    if (this.#items.length > 0 && this.#countColumns() !== this.#columns.length) {
      this.#buildColumns();
      this.#items.forEach((item) => this.#place(item));
    }
  }

  #countColumns() {
    const width = this.#element.clientWidth;
    return Math.max(1, Math.floor((width + COLUMN_GAP_PX) / (MIN_COLUMN_WIDTH_PX + COLUMN_GAP_PX)));
  }

  #buildColumns() {
    const count = this.#countColumns();
    const totalGap = COLUMN_GAP_PX * (count - 1);
    this.#columnWidth = (this.#element.clientWidth - totalGap) / count;

    this.#columns = Array.from({ length: count }, () => {
      const element = document.createElement("div");
      element.className = "photo-grid__column";
      return { element, height: 0 };
    });

    this.#element.replaceChildren(...this.#columns.map((column) => column.element));
  }

  // Высота считается заранее по пропорциям картинки, не дожидаясь её загрузки
  #place(item) {
    const shortest = this.#columns.reduce((a, b) => (b.height < a.height ? b : a));
    shortest.element.append(item.element);
    shortest.height += this.#columnWidth * item.aspectRatio + CAPTION_HEIGHT_PX + COLUMN_GAP_PX;
  }
}

import { APP_CONFIG } from "../../config/app-config.js";
import { AppError } from "../errors/app-error.js";

const OUTPUT_MIME_TYPE = "image/jpeg";

// Проверяет формат и размер файла; иначе выбрасывает FILE_NOT_SUPPORTED
export function validateImageFile(file) {
  const { allowedMimeTypes, maxFileSizeBytes } = APP_CONFIG.upload;
  const isAllowed = allowedMimeTypes.includes(file.type);
  const hasValidSize = file.size > 0 && file.size <= maxFileSizeBytes;

  if (!isAllowed || !hasValidSize) {
    throw new AppError("FILE_NOT_SUPPORTED", { name: file.name, type: file.type, size: file.size });
  }
}

// Уменьшает картинку по длинной стороне и сохраняет как JPEG.
// Возвращает { blob, width, height }; метаданные снимка при этом пропадают
export async function prepareImage(file, { maxSidePx, quality }) {
  validateImageFile(file);

  const bitmap = await decodeImage(file);
  try {
    const scale = Math.min(1, maxSidePx / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    // Белая подложка: у PNG и WebP может быть прозрачность, в JPEG она стала бы чёрной
    const context = canvas.getContext("2d");
    context.fillStyle = "#FFFFFF";
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);

    return { blob: await canvasToBlob(canvas, quality), width, height };
  } finally {
    bitmap.close();
  }
}

// Фото с поворотом в метаданных разворачивается как в просмотрщике
async function decodeImage(file) {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch (error) {
    throw new AppError("FILE_NOT_SUPPORTED", error);
  }
}

function canvasToBlob(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new AppError("UPLOAD_FAILED"))),
      OUTPUT_MIME_TYPE,
      quality
    );
  });
}

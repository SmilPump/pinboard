import { AppError } from "./app-error.js";

// Коды PostgreSQL в ключи каталога
const ERROR_KEY_BY_POSTGRES_CODE = Object.freeze({
  23505: "ALREADY_SAVED", // нарушена уникальность
  42501: "ACCESS_DENIED", // недостаточно прав
});

// HTTP-статусы в ключи каталога
const ERROR_KEY_BY_HTTP_STATUS = Object.freeze({
  401: "SESSION_EXPIRED",
  403: "ACCESS_DENIED",
  404: "PHOTO_NOT_FOUND",
});

// Тексты сетевого сбоя в Chrome, Firefox и Safari
const NETWORK_FAILURE_PATTERN = /failed to fetch|networkerror|load failed/i;

// Превращает любую ошибку в AppError.
// overrides заменяет общий ключ точным, например { ALREADY_SAVED: "USERNAME_TAKEN" }
export function translateError(error, overrides = {}) {
  if (error instanceof AppError) {
    return error;
  }

  const key = detectErrorKey(error);
  return new AppError(overrides[key] ?? key, error);
}

function detectErrorKey(error) {
  if (!navigator.onLine || isNetworkFailure(error)) {
    return "NETWORK_UNAVAILABLE";
  }

  // Supabase Auth кладёт HTTP-статус в error.status, Storage в error.statusCode
  const httpStatus = error?.status ?? error?.statusCode;

  return (
    ERROR_KEY_BY_POSTGRES_CODE[error?.code] ??
    ERROR_KEY_BY_HTTP_STATUS[httpStatus] ??
    "UNEXPECTED_ERROR"
  );
}

function isNetworkFailure(error) {
  return error instanceof TypeError && NETWORK_FAILURE_PATTERN.test(error.message);
}

import { AppError } from "./app-error.js";

// Коды ошибок Supabase Auth в ключи каталога
const ERROR_KEY_BY_AUTH_CODE = Object.freeze({
  invalid_credentials: "INVALID_CREDENTIALS",
  email_not_confirmed: "EMAIL_NOT_CONFIRMED",
  user_already_exists: "EMAIL_TAKEN",
  email_exists: "EMAIL_TAKEN",
  weak_password: "WEAK_PASSWORD",
  email_address_invalid: "INVALID_EMAIL",
  over_request_rate_limit: "TOO_MANY_REQUESTS",
  over_email_send_rate_limit: "TOO_MANY_REQUESTS",
  session_expired: "SESSION_EXPIRED",
  session_not_found: "SESSION_EXPIRED",
  refresh_token_not_found: "SESSION_EXPIRED",
});

// Коды PostgreSQL в ключи каталога
const ERROR_KEY_BY_POSTGRES_CODE = Object.freeze({
  23505: "ALREADY_SAVED", // нарушена уникальность
  42501: "ACCESS_DENIED", // недостаточно прав
  23514: "INVALID_INPUT", // нарушено ограничение check (длина текста)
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

  // У ошибок входа и хранилища статус лежит в разных полях
  const httpStatus = error?.status ?? error?.statusCode;

  return (
    ERROR_KEY_BY_AUTH_CODE[error?.code] ??
    ERROR_KEY_BY_POSTGRES_CODE[error?.code] ??
    ERROR_KEY_BY_HTTP_STATUS[httpStatus] ??
    "UNEXPECTED_ERROR"
  );
}

// Supabase Auth оборачивает сетевой сбой в AuthRetryableFetchError
function isNetworkFailure(error) {
  const isFetchTypeError = error instanceof TypeError && NETWORK_FAILURE_PATTERN.test(error.message);
  return isFetchTypeError || error?.name === "AuthRetryableFetchError";
}

// Группы кодов: 1 сеть, 2 вход, 3 данные, 4 файлы, 5 права, 9 прочее
function defineError(code, title, message) {
  return Object.freeze({ code, title, message });
}

export const ERROR_CATALOG = Object.freeze({
  NETWORK_UNAVAILABLE: defineError(
    "E-1001",
    "No connection",
    "Check your internet connection and try again."
  ),
  AUTH_REQUIRED: defineError(
    "E-2001",
    "Sign in required",
    "Please sign in to continue."
  ),
  SESSION_EXPIRED: defineError(
    "E-2002",
    "Session expired",
    "Your session has expired. Please sign in again."
  ),
  DATA_LOAD_FAILED: defineError(
    "E-3001",
    "Couldn't load data",
    "Something went wrong while loading. Please try again later."
  ),
  PHOTO_NOT_FOUND: defineError(
    "E-3404",
    "Photo not found",
    "This photo doesn't exist or has been removed."
  ),
  ALREADY_SAVED: defineError(
    "E-3409",
    "Already saved",
    "You have already saved this photo."
  ),
  FILE_NOT_SUPPORTED: defineError(
    "E-4001",
    "Unsupported file",
    "Use a JPG, PNG or WebP image up to the allowed size."
  ),
  UPLOAD_FAILED: defineError(
    "E-4002",
    "Upload failed",
    "We couldn't upload your photo. Please try again."
  ),
  ACCESS_DENIED: defineError(
    "E-5001",
    "Access denied",
    "You don't have permission to do this."
  ),
  UNEXPECTED_ERROR: defineError(
    "E-9000",
    "Unexpected error",
    "Something went wrong. Please try again later."
  ),
});

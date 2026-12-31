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
  TOO_MANY_REQUESTS: defineError(
    "E-1002",
    "Too many attempts",
    "Please wait a moment and try again."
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
  INVALID_CREDENTIALS: defineError(
    "E-2003",
    "Wrong email or password",
    "Check your email and password and try again."
  ),
  EMAIL_NOT_CONFIRMED: defineError(
    "E-2004",
    "Email not confirmed",
    "Please confirm your email address, then log in."
  ),
  EMAIL_TAKEN: defineError(
    "E-2005",
    "Email already registered",
    "An account with this email already exists. Try logging in."
  ),
  USERNAME_TAKEN: defineError(
    "E-2006",
    "Username taken",
    "This username is already in use. Please choose another."
  ),
  WEAK_PASSWORD: defineError(
    "E-2007",
    "Weak password",
    "Choose a stronger password and try again."
  ),
  INVALID_EMAIL: defineError(
    "E-2008",
    "Invalid email",
    "This email address can't be used. Try another one."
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
  INVALID_INPUT: defineError(
    "E-3422",
    "Invalid input",
    "Please check what you entered and try again."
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

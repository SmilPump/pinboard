import { APP_CONFIG } from "../../config/app-config.js";
import { UI_TEXTS } from "../../config/ui-texts.js";
import { fillTemplate } from "./text-template.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[A-Za-z0-9_]+$/;

function validateEmail(email) {
  return EMAIL_PATTERN.test(email) ? null : UI_TEXTS.validation.emailInvalid;
}

function validateUsername(username) {
  const { usernameMinLength, usernameMaxLength } = APP_CONFIG.limits;

  if (username.length < usernameMinLength || username.length > usernameMaxLength) {
    return fillTemplate(UI_TEXTS.validation.usernameLength, {
      min: usernameMinLength,
      max: usernameMaxLength,
    });
  }
  return USERNAME_PATTERN.test(username) ? null : UI_TEXTS.validation.usernameChars;
}

function validatePassword(password) {
  const min = APP_CONFIG.limits.passwordMinLength;
  return password.length >= min
    ? null
    : fillTemplate(UI_TEXTS.validation.passwordLength, { min });
}

function validateTitle(title) {
  const max = APP_CONFIG.limits.titleMaxLength;

  if (!title) {
    return UI_TEXTS.validation.titleRequired;
  }
  return title.length > max ? fillTemplate(UI_TEXTS.validation.titleLength, { max }) : null;
}

function validateDescription(description) {
  const max = APP_CONFIG.limits.descriptionMaxLength;
  return description.length > max
    ? fillTemplate(UI_TEXTS.validation.descriptionLength, { max })
    : null;
}

// Оставляет только поля с ошибкой: { имяПоля: текстОшибки }. Пустой объект значит, что ошибок нет
function collectErrors(messages) {
  const errors = {};
  for (const [field, message] of Object.entries(messages)) {
    if (message) {
      errors[field] = message;
    }
  }
  return errors;
}

export function validateSignInFields({ email, password }) {
  return collectErrors({
    email: validateEmail(email),
    password: password ? null : UI_TEXTS.validation.passwordRequired,
  });
}

export function validateSignUpFields({ email, username, password }) {
  return collectErrors({
    email: validateEmail(email),
    username: validateUsername(username),
    password: validatePassword(password),
  });
}

// fileCount: сколько файлов выбрано
export function validatePhotoFields({ title, description, fileCount }) {
  return collectErrors({
    files: fileCount === 0 ? UI_TEXTS.validation.filesRequired : null,
    title: validateTitle(title),
    description: validateDescription(description),
  });
}

import { translateError } from "./error-translator.js";

// Ловит необработанные ошибки. onError получает AppError и показывает его пользователю
export function installGlobalErrorHandler(onError) {
  function handle(rawError) {
    const error = translateError(rawError);
    error.logDetails();

    try {
      onError(error);
    } catch (displayError) {
      // Сбой показа не должен снова попадать в этот же обработчик
      console.error(displayError);
    }
  }

  window.addEventListener("error", (event) => {
    // event.error пуст, если браузер сообщает не об исключении, а о служебном
    // событии (например, ResizeObserver loop). Переводить и показывать нечего
    if (event.error) {
      handle(event.error);
    }
  });

  window.addEventListener("unhandledrejection", (event) => {
    event.preventDefault();
    handle(event.reason);
  });
}

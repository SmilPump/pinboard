// Откладывает вызов callback, пока новые вызовы не прекратятся на delayMs.
// У результата есть метод cancel() для отмены отложенного вызова
export function debounce(callback, delayMs) {
  let timerId = null;

  function debounced(...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => callback(...args), delayMs);
  }

  debounced.cancel = function () {
    clearTimeout(timerId);
    timerId = null;
  };

  return debounced;
}

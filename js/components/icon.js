// Иконки: линии толщиной 2 в рамке 24x24, цвет берут у текста (currentColor)
export class Icon {
  // path: значение атрибута d элемента <path>
  static render(path) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
      aria-hidden="true"><path d="${path}"/></svg>`;
  }
}

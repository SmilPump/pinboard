import { UI_TEXTS } from "../config/ui-texts.js";

// Кнопка Save / Saved. Вид меняется сразу, при отказе возвращается назад
export class SaveButton {
  #isSaved;
  #className;
  #onToggle;
  #button = null;

  // className задаёт место кнопки (карточка или страница фото);
  // onToggle(nextSaved) возвращает true, если изменение выполнено
  constructor({ isSaved, className, onToggle }) {
    this.#isSaved = isSaved;
    this.#className = className;
    this.#onToggle = onToggle;
  }

  render() {
    this.#button = document.createElement("button");
    this.#button.type = "button";
    this.#button.className = this.#className;
    this.#button.addEventListener("click", () => this.#toggle());

    this.#update();
    return this.#button;
  }

  async #toggle() {
    const previousState = this.#isSaved;
    this.#isSaved = !previousState;
    this.#update();
    this.#button.disabled = true;

    let isDone = false;
    try {
      isDone = await this.#onToggle(this.#isSaved);
    } finally {
      if (!isDone) {
        this.#isSaved = previousState;
        this.#update();
      }
      this.#button.disabled = false;
    }
  }

  #update() {
    this.#button.setAttribute("aria-pressed", String(this.#isSaved));
    this.#button.textContent = this.#isSaved ? UI_TEXTS.actions.saved : UI_TEXTS.actions.save;
  }
}

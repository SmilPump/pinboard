// Подставляет значения в {имя} внутри текста
export function fillTemplate(template, values) {
  return template.replace(/\{(\w+)\}/g, (_, name) => values[name]);
}

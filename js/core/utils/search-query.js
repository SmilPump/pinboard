import { APP_CONFIG } from "../../config/app-config.js";

// Оставляет буквы, цифры, пробелы и дефис. Остальные символы служебные
// для запроса к базе (запятая, скобки, % и _), поэтому заменяются пробелом
export function normalizeSearchQuery(rawQuery) {
  return rawQuery
    .slice(0, APP_CONFIG.search.maxQueryLength)
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

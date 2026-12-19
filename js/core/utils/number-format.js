const compactFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

// Сокращает большие числа: 1200 станет "1.2K"
export function formatCount(value) {
  return compactFormatter.format(value);
}

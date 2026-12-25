/** Цвет подсказывает содержимое ящика; новая категория получает общий. */
const colors: Partial<Record<string, string>> = {
  vegetables: "bg-crate-tomato",
  fruits: "bg-crate-berry",
  grains: "bg-crate-wheat",
  nuts: "bg-crate-nut",
  honey: "bg-crate-honey",
};

export const categoryColor = (slug: string): string =>
  colors[slug] ?? "bg-crate-other";

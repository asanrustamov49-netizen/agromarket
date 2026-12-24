const withPhoto = new Set(["vegetables", "fruits", "grains", "nuts", "honey"]);

/** Фото Unsplash лежат в проекте; у новой категории без своего фото — общее. */
export const categoryPhoto = (slug: string): string =>
  `/images/categories/${withPhoto.has(slug) ? slug : "other"}.jpg`;

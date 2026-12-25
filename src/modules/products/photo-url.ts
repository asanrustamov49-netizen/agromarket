/** У демо-товаров вместо файла — номер снимка на Unsplash (db/seeds/demo.sql). */
const demoKey = /^\d{10,13}-[0-9a-f]{12}$/;

export const photoUrl = (key: string): string =>
  demoKey.test(key)
    ? `https://images.unsplash.com/photo-${key}?w=900&q=70&fm=jpg`
    : `/photos/${key}`;

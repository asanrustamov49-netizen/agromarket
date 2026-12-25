/** Подсказки поиска: общий вид для сервера и окна поиска. */
export type SuggestedProduct = {
  id: string;
  name: string;
  region: string;
  price: string;
  unit: string;
  photo: string;
};

export type Suggestions = {
  categories: { slug: string; name: string; count: number }[];
  products: SuggestedProduct[];
};

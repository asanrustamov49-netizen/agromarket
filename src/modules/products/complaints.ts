/** Готовые причины: писать ничего не нужно. */
export const complaintReasons = {
  mismatch: "Фото или описание не совпадают с товаром",
  fraud: "Похоже на обман",
  forbidden: "Такое нельзя продавать",
  offensive: "Оскорбительное фото или текст",
} as const;

export type ComplaintReason = keyof typeof complaintReasons;

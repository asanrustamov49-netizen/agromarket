import { after, connection } from "next/server";
import { cancelOverdueOrders } from "../server/overdue";

/** Ничего не рисует: после ответа страницы отменяет просроченные заказы. */
export async function OverdueOrders() {
  await connection();
  after(cancelOverdueOrders);
  return null;
}

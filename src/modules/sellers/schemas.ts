import { z } from "zod";
import { requiredText } from "@/modules/users/schemas";

export const shopSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Укажите название")
    .max(60, "Не длиннее 60 символов"),
  regionCode: z.string().min(1, "Выберите область или город"),
  pickupPlace: requiredText(200, "Укажите, куда приехать за товаром"),
});

export type ShopInput = z.infer<typeof shopSchema>;
export type Shop = ShopInput & {
  id: string;
  /** Остановлен: товары скрыты от покупателей (D-27). */
  isSuspended: boolean;
  /** Остановил администратор, а не система за пропущенные заказы. */
  isSuspendedByAdmin: boolean;
};

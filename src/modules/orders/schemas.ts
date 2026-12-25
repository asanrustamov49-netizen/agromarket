import { z } from "zod";
import { requiredPhone, requiredText } from "@/modules/users/schemas";

export const checkoutSchema = z.object({
  key: z.uuid(),
  name: requiredText(100, "Укажите имя"),
  phone: requiredPhone,
});

export const orderIdSchema = z.uuid();

export type CheckoutInput = z.infer<typeof checkoutSchema>;

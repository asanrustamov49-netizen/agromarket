import { z } from "zod";
import { normalizePhone } from "./phone";

const phoneError = "Проверьте номер. Пример: 0555 123 456";

export const requiredText = (max: number, message: string) =>
  z.string().trim().min(1, message).max(max, `Не длиннее ${max} символов`);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Не длиннее ${max} символов`)
    .default("")
    .transform((value) => value || null);

export const profileSchema = z.object({
  name: requiredText(100, "Укажите имя"),
  phone: z
    .string()
    .trim()
    .transform((value, context) => {
      if (!value) return null;
      const phone = normalizePhone(value);
      if (!phone) {
        context.addIssue(phoneError);
        return z.NEVER;
      }
      return phone;
    }),
});

export const requiredPhone = z.string().transform((value, context) => {
  const phone = normalizePhone(value);
  if (phone) return phone;
  context.addIssue(phoneError);
  return z.NEVER;
});

export const addressSchema = z.object({
  regionCode: z.string().min(1, "Выберите область или город"),
  locality: optionalText(100),
  street: requiredText(200, "Укажите улицу и дом"),
  instructions: optionalText(500),
});

export const addressIdSchema = z.uuid();

export type ProfileInput = z.infer<typeof profileSchema>;
export type AddressInput = z.infer<typeof addressSchema>;

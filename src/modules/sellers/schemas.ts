import { z } from "zod";

export const shopSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Укажите название")
    .max(60, "Не длиннее 60 символов"),
  regionCode: z.string().min(1, "Выберите область или город"),
});

export type ShopInput = z.infer<typeof shopSchema>;
export type Shop = ShopInput & { id: string };

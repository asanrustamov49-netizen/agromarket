import { z } from "zod";
import { closedGoodsError } from "./closed-goods";
import { units, type Unit } from "./units";

/** Выше этой цены за единицу сайт переспрашивает: обычно это лишние нули. */
export const UNUSUAL_PRICE = 10_000;
export const MAX_PHOTO_BYTES = 1_500_000;

const isJpeg = async (file: File) => {
  const [a, b, c] = new Uint8Array(await file.slice(0, 3).arrayBuffer());
  return a === 0xff && b === 0xd8 && c === 0xff;
};

const decimal = (pattern: RegExp, message: string) =>
  z
    .string()
    .transform((value) => value.replace(/\s/g, "").replace(",", "."))
    .pipe(z.string().regex(pattern, { message, abort: true }));

const price = decimal(/^\d{1,7}(\.\d{1,2})?$/, "Укажите цену цифрами").refine(
  (value) => Number(value) > 0,
  "Цена должна быть больше нуля",
);

const stock = decimal(/^\d{1,7}(\.\d)?$/, "Укажите количество цифрами");

const isWholeStep = (value: string, unit: Unit) =>
  Number(value) % units[unit].step === 0;

const stepError = (unit: Unit) =>
  unit === "kg"
    ? "Можно с шагом 0,5 кг, например 12,5"
    : "Штуки бывают только целыми";

const unit = z.enum(["kg", "pcs"]);

export const productSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Укажите название")
      .max(60, "Не длиннее 60 символов")
      .superRefine((value, context) => {
        const error = closedGoodsError(value);
        if (error) context.addIssue(error);
      }),
    categorySlug: z.string().min(1, "Выберите категорию"),
    unit,
    price,
    stock,
    description: z
      .string()
      .trim()
      .max(1000, "Не длиннее 1000 символов")
      .default("")
      .transform((value) => value || null),
    photo: z
      .instanceof(File, { message: "Добавьте фото товара" })
      .refine((file) => file.size > 0, "Добавьте фото товара")
      .refine((file) => file.size <= MAX_PHOTO_BYTES, "Фото слишком большое")
      .refine(isJpeg, "Не получилось открыть фото. Выберите другое"),
  })
  .refine((product) => Number(product.stock) > 0, {
    path: ["stock"],
    message: "Укажите, сколько товара есть",
  })
  .refine((product) => isWholeStep(product.stock, product.unit), {
    path: ["stock"],
    error: ({ input }) => stepError((input as { unit: Unit }).unit),
  });

export type ProductInput = z.infer<typeof productSchema>;

/** Цена и остаток меняются сразу; ноль означает «нет в наличии». */
export const offerSchema = (productUnit: Unit) =>
  z.object({ price, stock }).refine(
    (offer) => isWholeStep(offer.stock, productUnit),
    { path: ["stock"], message: stepError(productUnit) },
  );

export const productIdSchema = z.uuid();

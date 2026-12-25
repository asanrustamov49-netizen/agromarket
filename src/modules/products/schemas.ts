import { z } from "zod";
import { complaintReasons, type ComplaintReason } from "./complaints";
import { closedGoodsError } from "./closed-goods";
import { isWholeStep, stepError, type Unit } from "./units";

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

/** Количество товара: остаток, минимум или позиция корзины. */
export const amountSchema = decimal(
  /^\d{1,7}(\.\d)?$/,
  "Укажите количество цифрами",
);
const stock = amountSchema;

const unit = z.enum(["kg", "pcs"]);

const name = z
  .string()
  .trim()
  .min(2, "Укажите название")
  .max(60, "Не длиннее 60 символов")
  .superRefine((value, context) => {
    const error = closedGoodsError(value);
    if (error) context.addIssue(error);
  });

const description = z
  .string()
  .trim()
  .max(1000, "Не длиннее 1000 символов")
  .default("")
  .transform((value) => value || null);

const photo = z
  .instanceof(File, { message: "Добавьте фото товара" })
  .refine((file) => file.size > 0, "Добавьте фото товара")
  .refine((file) => file.size <= MAX_PHOTO_BYTES, "Фото слишком большое")
  .refine(isJpeg, "Не получилось открыть фото. Выберите другое");

export const productSchema = z
  .object({
    name,
    categorySlug: z.string().min(1, "Выберите категорию"),
    unit,
    price,
    stock,
    description,
    photo,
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
  z
    .object({ price, stock })
    .refine((offer) => isWholeStep(offer.stock, productUnit), {
      path: ["stock"],
      message: stepError(productUnit),
    });

/** Пустой минимум снимает ограничение, пустое фото оставляет прежнее. */
export const detailsSchema = (productUnit: Unit) =>
  z.object({
    name,
    description,
    minOrder: z
      .string()
      .trim()
      .transform((value) => value || null)
      .pipe(
        stock
          .refine((value) => Number(value) > 0, "Укажите больше нуля")
          .refine(
            (value) => isWholeStep(value, productUnit),
            stepError(productUnit),
          )
          .nullable(),
      ),
    photo: z.preprocess(
      (file) => (file instanceof File && file.size === 0 ? undefined : file),
      photo.optional(),
    ),
  });

export type DetailsInput = z.infer<ReturnType<typeof detailsSchema>>;

export const productIdSchema = z.uuid();

export const complaintReasonSchema = z.enum(
  Object.keys(complaintReasons) as ComplaintReason[],
);

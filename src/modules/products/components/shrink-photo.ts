import { MAX_PHOTO_BYTES } from "../schemas";

const MAX_SIDE = 1600;

/**
 * Уменьшает снимок прямо в телефоне: быстрее отправка и меньше места.
 * Перерисовка заодно убирает из файла скрытые данные — место и время съёмки.
 */
export async function shrinkPhoto(source: File): Promise<File> {
  const picture = await createImageBitmap(source);
  const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const context = canvas.getContext("2d")!;
  // Прозрачный фон в JPEG стал бы чёрным.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();

  for (const quality of [0.8, 0.6, 0.4]) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (blob && blob.size <= MAX_PHOTO_BYTES) {
      return new File([blob], "photo.jpg", { type: "image/jpeg" });
    }
  }
  throw new Error("Не удалось уменьшить фото");
}

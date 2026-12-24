import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const folder = path.join(process.cwd(), ".data", "photos");

/**
 * Папка на диске — только для разработки: на Vercel диск не сохраняется.
 * Постоянное хранилище выбирает владелец (D-20), замена нужна только здесь.
 */
export const canStorePhotos = process.env.NODE_ENV !== "production";

function filePath(key: string): string {
  if (!canStorePhotos) {
    throw new Error("Хранилище фотографий не настроено (D-20)");
  }
  if (!/^[0-9a-f-]{36}\.jpg$/.test(key)) throw new Error("Неверный ключ фото");
  return path.join(folder, key);
}

export async function putPhoto(key: string, bytes: Uint8Array): Promise<void> {
  const file = filePath(key);
  await mkdir(folder, { recursive: true });
  await writeFile(file, bytes, { flag: "wx" });
}

export async function getPhoto(key: string): Promise<Uint8Array> {
  return readFile(filePath(key));
}

export async function deletePhoto(key: string): Promise<void> {
  await rm(filePath(key), { force: true });
}

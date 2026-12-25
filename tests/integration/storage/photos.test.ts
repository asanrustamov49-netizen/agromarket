import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { deletePhoto, getPhoto, putPhoto } from "@/lib/storage";

test("фото сохраняется байт в байт и удаляется", async () => {
  const key = `${randomUUID()}.jpg`;
  const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0x00, 0x5c, 0x27]);

  await putPhoto(key, bytes);
  expect(new Uint8Array((await getPhoto(key))!)).toEqual(bytes);
  await deletePhoto(key);
  expect(await getPhoto(key)).toBeUndefined();
});

test("база не принимает чужой ключ и слишком большой файл", async () => {
  await expect(putPhoto("../a.jpg", new Uint8Array(1))).rejects.toThrow();
  await expect(
    putPhoto(`${randomUUID()}.jpg`, new Uint8Array(1572865)),
  ).rejects.toThrow();
});

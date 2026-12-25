import { getPhoto } from "@/lib/storage";

/** Имена файлов даёт сервер. Остальное не доходит до базы. */
const photoName = /^[0-9a-f-]{36}\.jpg$/;

export async function GET(
  _: Request,
  { params }: RouteContext<"/photos/[name]">,
) {
  const { name } = await params;
  const bytes = photoName.test(name) ? await getPhoto(name) : undefined;
  if (!bytes) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(bytes), {
    headers: {
      "content-type": "image/jpeg",
      "x-content-type-options": "nosniff",
      // Файл не меняется: у нового фото новый ключ.
      "cache-control": "public, max-age=31536000, immutable",
    },
  });
}

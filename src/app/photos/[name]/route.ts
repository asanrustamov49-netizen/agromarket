import { getPhoto } from "@/lib/storage";

export async function GET(
  _: Request,
  { params }: RouteContext<"/photos/[name]">,
) {
  const bytes = await getPhoto((await params).name).catch(() => undefined);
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

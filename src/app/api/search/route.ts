import type { NextRequest } from "next/server";
import { parseListing } from "@/modules/catalog/listing-params";
import { suggest } from "@/modules/catalog/server/suggest";

export async function GET(request: NextRequest) {
  const { search } = parseListing({
    search: request.nextUrl.searchParams.get("search") ?? "",
  });
  return Response.json(await suggest(search));
}

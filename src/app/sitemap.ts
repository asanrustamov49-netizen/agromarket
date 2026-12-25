import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { siteUrl } from "@/lib/env/site-url";
import { catalogHref } from "@/modules/catalog/listing-params";
import { listPublicPages } from "@/modules/catalog/server/sitemap";
import { listOpenCategories } from "@/modules/categories/server/categories";

const absolute = (path: string) => new URL(path, siteUrl).href;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const [categories, pages] = await Promise.all([
    listOpenCategories(),
    listPublicPages(),
  ]);
  return [
    { url: absolute("/") },
    { url: absolute("/catalog") },
    { url: absolute("/privacy") },
    ...categories.map(({ slug }) => ({
      url: absolute(catalogHref({ category: slug })),
    })),
    ...pages.map(({ path, updatedAt }) => ({
      url: absolute(path),
      lastModified: updatedAt,
    })),
  ];
}

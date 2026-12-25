import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env/site-url";

/** Личные страницы в поиске не нужны. «/seller» без «$» закрыл бы и магазины «/sellers». */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/account",
        "/api/",
        "/cart",
        "/favorites",
        "/notifications",
        "/orders",
        "/reset-password",
        "/seller$",
        "/seller/",
      ],
    },
    sitemap: new URL("/sitemap.xml", siteUrl).href,
  };
}

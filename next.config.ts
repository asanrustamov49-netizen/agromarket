import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Страницы собираются заранее, поэтому одноразовых меток (nonce) у скриптов нет
 * и встроенные скрипты Next.js разрешены. Чужие адреса закрыты все.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  // Браузер учитывает этот заголовок только на https.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

/**
 * Описание и канонический адрес обычно приходят в конце страницы. Перечисленные
 * роботы получают их сразу в <head>: список Next.js плюс Googlebot, который
 * читает канонический адрес только оттуда. Настройка заменяет список целиком.
 */
const headMetadataBots =
  /Googlebot|[\w-]-Google|Google-[\w-]|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight/i;

const nextConfig: NextConfig = {
  htmlLimitedBots: headMetadataBots,
  poweredByHeader: false,
  headers: async () => [{ source: "/(.*)", headers: securityHeaders }],
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Фото товара до 1,5 МБ (MAX_PHOTO_BYTES) и остальные поля формы.
    serverActions: { bodySizeLimit: "2mb" },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Фото демо-товаров и образцы на /design. Остальное лежит у нас.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/photo-*",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

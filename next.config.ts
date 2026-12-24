import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Фото товара до 1,5 МБ (MAX_PHOTO_BYTES) и остальные поля формы.
    serverActions: { bodySizeLimit: "2mb" },
  },
  images: {
    // Только образцы на странице /design: фото сайта лежат в public/images.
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

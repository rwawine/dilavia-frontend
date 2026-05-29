/**
 * robots.txt от Next.js — единственный источник правды.
 * Не использовать next-sitemap (он генерирует конфликтующий public/robots.txt).
 */
import type { MetadataRoute } from "next";
import { APP_CONFIG } from "@/config/app.config";

const BASE_URL = APP_CONFIG.baseUrl.replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/api/",
          "/cart",
          "/favorites",
          "/ui-showcase",
          "/404",
          "/*?utm_",
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}

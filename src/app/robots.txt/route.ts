/**
 * robots.txt — единственный источник правды.
 * Route handler вместо robots.ts: Next.js MetadataRoute.Robots не умеет Clean-param,
 * а он нужен Яндексу, чтобы не считать дублями URL с метками рекламы.
 * Не использовать next-sitemap (он генерирует конфликтующий public/robots.txt).
 */
import { APP_CONFIG } from "@/config/app.config";

const BASE_URL = APP_CONFIG.baseUrl.replace(/\/$/, "");

const DISALLOW = [
  "/admin",
  "/api/",
  "/cart",
  "/favorites",
  "/ui-showcase",
  "/404",
  "/*?utm_",
];

/** Метки, не меняющие содержимое страницы; Яндекс склеивает такие URL с чистым. */
const CLEAN_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "yclid",
  "gclid",
  "fbclid",
  "_openstat",
];

const group = (userAgent: string, extra: string[] = []) =>
  [
    `User-Agent: ${userAgent}`,
    "Allow: /",
    ...DISALLOW.map((path) => `Disallow: ${path}`),
    ...extra,
  ].join("\n");

export function GET() {
  // У Яндекса собственная группа, поэтому правила повторяются: группа «*» к нему не применяется.
  const body = [
    group("*"),
    group("Yandex", [`Clean-param: ${CLEAN_PARAMS.join("&")}`]),
    `Host: ${BASE_URL}`,
    `Sitemap: ${BASE_URL}/sitemap.xml`,
    "",
  ].join("\n\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}

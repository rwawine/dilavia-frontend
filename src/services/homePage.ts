/**
 * Сервис главной страницы (Strapi single-type `home-page`).
 * Возвращает состав/порядок/видимость секций (dynamic zone) + SEO + H1.
 *
 * Источник правды — админка. Если CMS недоступна или секции не заполнены,
 * фронт использует аварийную раскладку по умолчанию (см. app/page.tsx).
 */

import { getOne } from "@/lib/strapi/client";
import type { HomePageData } from "./strapi/types";
import { REVALIDATE } from "@/shared/config/revalidate";

/**
 * LEAN populate для dynamic zone `sections` (объектная форма).
 * Каждый тип компонента перечислен явно в `on` — иначе Strapi исключает
 * неперечисленные блоки. Поля у relation'ов/медиа scoped, чтобы не раздувать payload.
 */
const POPULATE = {
  populate: {
    seo: { populate: ["shareImage", "metaSocial"] },
    sections: {
      on: {
        "sections.hero-banner": { populate: "*" },
        "sections.product-slider": {
          populate: {
            category: { fields: ["slug", "title"] },
            // Для selectionType=manual: scoped-поля, достаточные для mapProduct.
            products: {
              fields: ["name", "slug", "availability", "manufacturing", "popularity"],
              populate: {
                images: { fields: ["url"] },
                price: { fields: ["current", "old"] },
                categoryPage: { fields: ["slug", "title"] },
                subcategoryPage: { fields: ["slug", "title"] },
              },
            },
          },
        },
        "sections.categories-grid": {
          populate: {
            categories: {
              fields: ["slug", "title", "shortDescription"],
              populate: {
                coverImage: { fields: ["url"] },
                parent: { fields: ["slug"] },
              },
            },
          },
        },
        "sections.advantages": {
          populate: { items: { populate: { icon: { fields: ["url"] } } } },
        },
        "sections.promo-banner": { populate: ["image", "cta"] },
        "sections.about-teaser": { populate: ["image", "cta"] },
        "sections.faq": { populate: ["items"] },
        "sections.cta-block": { populate: ["cta"] },
        "sections.benefits": { populate: "*" },
        "sections.reviews": { populate: "*" },
        "sections.marquee": { populate: "*" },
        "sections.seo-text": { populate: "*" },
      },
    },
  },
} as const;

export async function getHomePage(): Promise<HomePageData | null> {
  return getOne<HomePageData>("/home-page", {
    params: POPULATE as unknown as Record<string, unknown>,
    next: { revalidate: REVALIDATE.SHORT, tags: ["home-page"] },
  });
}

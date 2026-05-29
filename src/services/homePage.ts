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
 * LEAN populate для dynamic zone `sections`.
 * Каждый тип компонента перечислен явно (иначе `on` исключает неперечисленные).
 * У product-slider тянем у категории только slug+title (не seoText/faq) —
 * это убирает over-populate и держит payload минимальным.
 */
const POPULATE = [
  "populate[sections][on][sections.hero-banner][populate]=*",
  "populate[sections][on][sections.product-slider][populate][category][fields][0]=slug",
  "populate[sections][on][sections.product-slider][populate][category][fields][1]=title",
  "populate[sections][on][sections.benefits][populate]=*",
  "populate[sections][on][sections.reviews][populate]=*",
  "populate[sections][on][sections.marquee][populate]=*",
  "populate[sections][on][sections.seo-text][populate]=*",
  "populate[seo][populate]=*",
].join("&");

export async function getHomePage(): Promise<HomePageData | null> {
  return getOne<HomePageData>(`/home-page?${POPULATE}`, {
    next: { revalidate: REVALIDATE.SHORT, tags: ["home-page"] },
  });
}

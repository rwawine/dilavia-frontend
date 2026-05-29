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

const POPULATE = "populate[sections][populate]=*&populate[seo][populate]=*";

export async function getHomePage(): Promise<HomePageData | null> {
  return getOne<HomePageData>(`/home-page?${POPULATE}`, {
    next: { revalidate: REVALIDATE.SHORT, tags: ["home-page"] },
  });
}

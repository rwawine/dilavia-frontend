/**
 * Универсальная коллекция статичных страниц.
 * Используем кастомный эндпоинт /pages/by-type/:type для известных страниц
 * (contacts, delivery, privacy и т.п.) и обычный /pages?filters[slug] для произвольных.
 */

import { strapiFetch } from "./strapi/client";
import type { PageData, PageType } from "./strapi/types";
import { REVALIDATE } from "@/shared/config/revalidate";

const FULL_POPULATE =
  "populate[blocks][populate]=*&populate[seo][populate]=*&populate[cover]=true";

export async function getPageByType(type: PageType): Promise<PageData | null> {
  const res = await strapiFetch<PageData>(`/pages/by-type/${type}`, undefined, {
    next: { revalidate: REVALIDATE.MEDIUM, tags: [`page:${type}`] },
  });
  return res?.data ?? null;
}

export async function getPageBySlug(slug: string): Promise<PageData | null> {
  const res = await strapiFetch<PageData[]>(
    `/pages?filters[slug][$eq]=${encodeURIComponent(slug)}&${FULL_POPULATE}`,
    undefined,
    { next: { revalidate: REVALIDATE.MEDIUM, tags: [`page:${slug}`] } },
  );
  if (!res?.data?.length) return null;
  return res.data[0];
}

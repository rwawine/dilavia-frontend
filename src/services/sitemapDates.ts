/**
 * Реальные даты изменения (updatedAt) товаров и категорий для sitemap.xml.
 * Раньше у всех URL lastmod = момент генерации, и Google игнорирует такой
 * сигнал. Лёгкие запросы: только slug + updatedAt.
 */
import { getSafe } from "@/lib/strapi/client";
import { REVALIDATE } from "@/shared/config/revalidate";

interface DatedRow {
  slug?: string | null;
  updatedAt?: string | null;
}

async function fetchDates(
  endpoint: "/products" | "/category-pages",
  tags: string[],
): Promise<Map<string, Date>> {
  const res = await getSafe<DatedRow[]>(endpoint, {
    params: {
      fields: ["slug", "updatedAt"],
      pagination: { pageSize: 500 },
    },
    next: { revalidate: REVALIDATE.LONG, tags },
  });
  const map = new Map<string, Date>();
  for (const row of res?.data ?? []) {
    if (!row.slug || !row.updatedAt) continue;
    const date = new Date(row.updatedAt);
    if (!Number.isNaN(date.getTime())) map.set(row.slug, date);
  }
  return map;
}

export const fetchProductDates = () =>
  fetchDates("/products", ["products", "sitemap"]);

export const fetchCategoryDates = () =>
  fetchDates("/category-pages", ["category-pages", "sitemap"]);

/** Самая поздняя дата из набора (или undefined, если набор пуст). */
export function latestDate(dates: Iterable<Date | undefined>): Date | undefined {
  let latest: Date | undefined;
  for (const d of dates) {
    if (d && (!latest || d > latest)) latest = d;
  }
  return latest;
}

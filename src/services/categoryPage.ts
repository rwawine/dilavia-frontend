/**
 * Сервис category-page (Strapi).
 * Возвращает SEO-данные категорий каталога: H1, текст, FAQ, фильтры, мета.
 * Заменяет хардкод из src/data/filterConfig.json.
 */

import { strapiFetch } from "@/services/strapi/client";
import type { CategoryPage } from "@/services/strapi/types";
import { REVALIDATE } from "@/shared/config/revalidate";
import {
  findRootCategoryInConfig,
  findSubcategoryInConfig,
  getAllRootCategoriesFromConfig,
} from "@/lib/catalog/filter-config-fallback";

const POPULATE_ALL =
  "populate[faq]=true&populate[coverImage]=true&populate[seo][populate]=*&populate[parent]=true&populate[children]=true";

/**
 * Все категории (для меню, sitemap, статической генерации).
 * Объединяет CMS и filterConfig.json: записи из CMS приоритетны (по slug),
 * остальное добирается из локального конфига.
 */
export async function fetchCategoryPages(): Promise<CategoryPage[]> {
  const res = await strapiFetch<CategoryPage[]>(
    `/category-pages?${POPULATE_ALL}&sort=sortOrder:asc&pagination[pageSize]=100`,
    undefined,
    { next: { revalidate: REVALIDATE.LONG, tags: ["category-pages"] } },
  );
  const fromCms = res?.data ?? [];
  return mergeWithConfigFallback(fromCms);
}

/** Только корневые категории (parent=null) — для меню и /catalog. */
export async function fetchRootCategoryPages(): Promise<CategoryPage[]> {
  const res = await strapiFetch<CategoryPage[]>(
    `/category-pages?${POPULATE_ALL}&filters[parent][id][$null]=true&sort=sortOrder:asc&pagination[pageSize]=100`,
    undefined,
    { next: { revalidate: REVALIDATE.LONG, tags: ["category-pages"] } },
  );
  const fromCms = res?.data ?? [];
  // Добавляем корневые из конфига, которых нет в CMS.
  const cmsSlugs = new Set(fromCms.map((c) => c.slug));
  const fromConfig = getAllRootCategoriesFromConfig().filter(
    (c) => !cmsSlugs.has(c.slug),
  );
  return [...fromCms, ...fromConfig];
}

/**
 * Найти страницу по slug. Сначала пытаемся CMS, при отсутствии — fallback
 * на filterConfig.json (для корневых категорий типа /catalog/kresla).
 */
export async function fetchCategoryPageBySlug(
  slug: string,
): Promise<CategoryPage | null> {
  const res = await strapiFetch<CategoryPage[]>(
    `/category-pages?${POPULATE_ALL}&filters[slug][$eq]=${encodeURIComponent(slug)}&pagination[pageSize]=1`,
    undefined,
    {
      next: {
        revalidate: REVALIDATE.LONG,
        tags: ["category-pages", `category-page:${slug}`],
      },
    },
  );
  if (res?.data?.[0]) return res.data[0];
  // CMS пуст по этому slug — пробуем filterConfig.
  return findRootCategoryInConfig(slug) ?? findSubcategoryInConfig(slug);
}

function mergeWithConfigFallback(fromCms: CategoryPage[]): CategoryPage[] {
  const cmsSlugs = new Set(fromCms.map((c) => c.slug));
  const fallbackRoots = getAllRootCategoriesFromConfig().filter(
    (c) => !cmsSlugs.has(c.slug),
  );
  return [...fromCms, ...fallbackRoots];
}

/**
 * Найти страницу по slug с учётом parent (для вложенных путей).
 * Пример: parentSlug="divany", slug="uglovye" — вернёт угловые диваны.
 */
export async function fetchCategoryPageByPath(
  segments: string[],
): Promise<CategoryPage | null> {
  if (segments.length === 0) return null;
  const lastSlug = segments[segments.length - 1];

  // Для подкатегорий с двумя сегментами сначала пробуем точный fallback
  // (parentSlug, slug) — он надёжнее, чем чейзинг через parent в CMS.
  if (segments.length === 2) {
    const fallback = findSubcategoryInConfig(segments[1], segments[0]);
    const candidate = await fetchCategoryPageBySlug(lastSlug);
    // CMS приоритетна; если у CMS-кандидата корректный parent — возвращаем его.
    if (candidate?.parent?.slug === segments[0]) return candidate;
    if (fallback) return fallback;
    return null;
  }

  const candidate = await fetchCategoryPageBySlug(lastSlug);
  if (!candidate) return null;
  if (segments.length === 1) {
    return candidate.parent ? null : candidate;
  }

  // Проверяем что вся цепочка parent'ов совпадает с переданными segments.
  let cursor: CategoryPageRef | null | undefined = candidate.parent ?? null;
  for (let i = segments.length - 2; i >= 0; i--) {
    if (!cursor || cursor.slug !== segments[i]) return null;
    if (i > 0) {
      const parentDoc = await fetchCategoryPageBySlug(cursor.slug!);
      cursor = parentDoc?.parent ?? null;
    }
  }
  return candidate;
}

type CategoryPageRef = NonNullable<CategoryPage["parent"]>;

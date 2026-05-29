/**
 * Сервис category-page (Strapi) — ЕДИНСТВЕННЫЙ источник данных категорий
 * каталога: H1, тексты, FAQ, фильтры, мета, дерево parent/children.
 *
 * Запросы строятся ОБЪЕКТНЫМИ params через единый клиент (@/lib/strapi/client) —
 * canonical-builder сам формирует корректный Strapi-query (никаких сырых строк
 * и смешения форм populate, которое раньше давало 400).
 */

import { cache } from "react";
import { getSafe } from "@/lib/strapi/client";
import type { CategoryPage } from "@/services/strapi/types";
import { REVALIDATE } from "@/shared/config/revalidate";

interface CategoryProductCounts {
  /** slug корневой категории → кол-во товаров. */
  roots: Record<string, number>;
  /** slug подкатегории → кол-во товаров. */
  subs: Record<string, number>;
}

/**
 * Кол-во опубликованных товаров по корневым категориям и подкатегориям —
 * ОДИН лёгкий запрос (documentId + categoryPage.slug + subcategoryPage.slug).
 * Нужен, чтобы НЕ показывать пустые категории/подкатегории в меню и каталоге.
 */
export const fetchCategoryProductCounts = cache(
  async (): Promise<CategoryProductCounts> => {
    const res = await getSafe<
      {
        categoryPage?: { slug?: string } | null;
        subcategoryPage?: { slug?: string } | null;
      }[]
    >("/products", {
      params: {
        fields: ["documentId"],
        populate: {
          categoryPage: { fields: ["slug"] },
          subcategoryPage: { fields: ["slug"] },
        },
        pagination: { pageSize: 500 },
      },
      next: { revalidate: REVALIDATE.LONG, tags: ["products", "category-pages"] },
    });
    const roots: Record<string, number> = {};
    const subs: Record<string, number> = {};
    for (const p of res?.data ?? []) {
      const r = p.categoryPage?.slug;
      const s = p.subcategoryPage?.slug;
      if (r) roots[r] = (roots[r] ?? 0) + 1;
      if (s) subs[s] = (subs[s] ?? 0) + 1;
    }
    return { roots, subs };
  },
);

/**
 * LIST/SITEMAP populate — максимально лёгкий: только то, что нужно для URL
 * и сортировки. Без faq/seo/seoText/children.
 */
const LIST_POPULATE = {
  fields: ["slug", "title", "sortOrder"],
  populate: { parent: { fields: ["slug"] } },
} as const;

/**
 * Базовый populate ЛЕНДИНГА одной категории. parent/children — scoped
 * (children без seoText: только slug/title/shortDescription/sortOrder + обложка).
 */
const PAGE_POPULATE = {
  faq: true,
  coverImage: true,
  seo: { populate: "*" },
  parent: { fields: ["slug", "title"] },
  children: {
    fields: ["slug", "title", "shortDescription", "sortOrder"],
    populate: { coverImage: { fields: ["url"] } },
  },
} as const;

/**
 * Populate ТОЛЬКО для лендинга одной категории (fetchCategoryPageBySlug/ByPath).
 * Добавляет featuredProducts + relatedCategories со СТРОГО scoped полями.
 */
const LANDING_POPULATE = {
  ...PAGE_POPULATE,
  featuredProducts: {
    fields: ["slug", "name"],
    populate: {
      price: { fields: ["current", "old"] },
      images: { fields: ["url"] },
      categoryPage: { fields: ["slug"] },
    },
  },
  relatedCategories: {
    fields: ["slug", "title", "shortDescription"],
    populate: {
      coverImage: { fields: ["url"] },
      parent: { fields: ["slug"] },
    },
  },
} as const;

/** Узел меню каталога — только то, что нужно навигации (без faq/seo/seoText). */
export interface CategoryMenuNode {
  slug: string;
  title: string;
  sortOrder?: number;
  showInMenu?: boolean;
  shortDescription?: string;
  coverImage?: { url?: string } | null;
  children?: CategoryMenuNode[];
}

/**
 * LEAN-дерево для мега-меню/мобильного меню: корневые категории + их дети.
 * Тянем только slug/title/sortOrder/showInMenu/shortDescription (+ url обложки).
 */
const MENU_PARAMS = {
  fields: ["title", "slug", "sortOrder", "showInMenu", "shortDescription"],
  populate: {
    coverImage: { fields: ["url"] },
    children: { fields: ["title", "slug", "sortOrder", "showInMenu", "shortDescription"] },
  },
  filters: { parent: { id: { $null: true } } },
  sort: "sortOrder:asc",
  pagination: { pageSize: 100 },
} as const;

export async function fetchCategoryMenu(): Promise<CategoryMenuNode[]> {
  const [res, counts] = await Promise.all([
    getSafe<CategoryMenuNode[]>("/category-pages", {
      params: MENU_PARAMS,
      next: { revalidate: REVALIDATE.LONG, tags: ["category-pages"] },
    }),
    fetchCategoryProductCounts(),
  ]);
  const roots = (res?.data ?? [])
    .filter((c) => c.showInMenu !== false)
    // Показываем ТОЛЬКО категории с товарами: пустые не попадают в меню/обзор.
    .filter((c) => (counts.roots[c.slug] ?? 0) > 0);
  // Дети: видимые + непустые, отсортированы.
  for (const root of roots) {
    root.children = (root.children ?? [])
      .filter((c) => c.showInMenu !== false)
      .filter((c) => (counts.subs[c.slug] ?? 0) > 0)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }
  return roots.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

/** Все категории (для меню, sitemap, статической генерации). */
export async function fetchCategoryPages(): Promise<CategoryPage[]> {
  const res = await getSafe<CategoryPage[]>("/category-pages", {
    params: { ...LIST_POPULATE, sort: "sortOrder:asc", pagination: { pageSize: 100 } },
    next: { revalidate: REVALIDATE.LONG, tags: ["category-pages"] },
  });
  return res?.data ?? [];
}

/** Только корневые категории (parent=null) — для меню и /catalog. */
export async function fetchRootCategoryPages(): Promise<CategoryPage[]> {
  const res = await getSafe<CategoryPage[]>("/category-pages", {
    params: {
      ...LIST_POPULATE,
      filters: { parent: { id: { $null: true } } },
      sort: "sortOrder:asc",
      pagination: { pageSize: 100 },
    },
    next: { revalidate: REVALIDATE.LONG, tags: ["category-pages"] },
  });
  return res?.data ?? [];
}

/** Найти страницу категории по slug. */
export async function fetchCategoryPageBySlug(
  slug: string,
): Promise<CategoryPage | null> {
  const res = await getSafe<CategoryPage[]>("/category-pages", {
    params: {
      populate: LANDING_POPULATE,
      filters: { slug: { $eq: slug } },
      pagination: { pageSize: 1 },
    },
    next: {
      revalidate: REVALIDATE.LONG,
      tags: ["category-pages", `category-page:${slug}`],
    },
  });
  return res?.data?.[0] ?? null;
}

/**
 * Найти страницу по пути сегментов (для вложенных URL).
 * Пример: ["divany", "uglovye"] — вернёт «Угловые диваны», проверив, что
 * parent найденной страницы соответствует переданным сегментам.
 */
export async function fetchCategoryPageByPath(
  segments: string[],
): Promise<CategoryPage | null> {
  if (segments.length === 0) return null;
  const lastSlug = segments[segments.length - 1];

  const candidate = await fetchCategoryPageBySlug(lastSlug);
  if (!candidate) return null;

  if (segments.length === 1) {
    return candidate.parent ? null : candidate;
  }

  // Проверяем, что цепочка parent'ов совпадает с переданными сегментами.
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

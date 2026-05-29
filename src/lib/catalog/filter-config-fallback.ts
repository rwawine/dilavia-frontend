/**
 * Fallback: построить объект CategoryPage из filterConfig.json,
 * если соответствующая запись отсутствует в Strapi.
 * Это страховка от рассинхронизации CMS и кода, чтобы старые URL
 * (/catalog/kresla, /catalog/divany/uglovye) продолжали работать,
 * пока админ не заполнит CMS.
 *
 * Источник: src/data/filterConfig.json (тот же, что использовался
 * в проекте до миграции на category-page).
 */

import filterConfigRaw from "@/data/filterConfig.json";
import type { CategoryPage } from "@/services/strapi/types";

interface RawFaqItem {
  question: string;
  answer: string;
}

interface RawCategoryConfig {
  slug: string;
  title?: string;
  h1?: string;
  description?: string;
  seoText?: string;
  faq?: RawFaqItem[];
}

interface RawSubcategoryConfig extends RawCategoryConfig {
  parentCategory?: string;
}

interface RawFilterConfig {
  catalog: {
    categories: Record<string, RawCategoryConfig>;
    subcategories: Record<string, RawSubcategoryConfig>;
  };
}

const cfg = filterConfigRaw as unknown as RawFilterConfig;

/**
 * В filterConfig.json `title` — это SEO-meta-title (длинная фраза),
 * а не короткое имя для меню. Берём короткое имя из этого маппинга,
 * иначе из h1 (вырезая хвост типа «… в Минске от производителя»).
 */
const SHORT_NAMES: Record<string, string> = {
  // root
  sofa: "Диваны",
  bed: "Кровати",
  armchair: "Кресла",
  // subcategories
  "straight-sofa": "Прямые диваны",
  "corner-sofa": "Угловые диваны",
  "u-shaped-sofa": "П-образные диваны",
  "kids-bed": "Детские кровати",
};

function deriveShortName(code: string, raw: RawCategoryConfig): string {
  if (SHORT_NAMES[code]) return SHORT_NAMES[code];
  if (raw.h1) {
    // Берём кусок до первого « в », «—» или «,» — чаще всего это и есть имя.
    const cut = raw.h1.split(/\s+в\s+|\s+—\s+|,/)[0]?.trim();
    if (cut && cut.length <= 40) return cut;
  }
  return raw.slug;
}

/**
 * Текст → блоки Strapi (Slate-like). Разбивает по двойным переносам строк.
 */
function textToBlocks(text: string): Array<Record<string, unknown>> {
  return text
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => ({
      type: "paragraph",
      children: [{ type: "text", text: p }],
    }));
}

function answerToBlocks(answer: string): Array<Record<string, unknown>> {
  return [{ type: "paragraph", children: [{ type: "text", text: answer }] }];
}

function configToCategoryPage(
  code: string,
  raw: RawCategoryConfig,
  parentCode?: string,
): CategoryPage {
  const isSubcategory = !!parentCode;
  const parentRaw = parentCode
    ? cfg.catalog.categories[parentCode]
    : undefined;

  // Маппинг внутренних кодов filterConfig → значения, ожидаемые продуктами в Strapi.
  // По нашим наблюдениям product.category.code чаще всего совпадает с этими кодами.
  const categoryCode = isSubcategory ? parentCode : code;
  const shortName = deriveShortName(code, raw);

  return {
    title: shortName,
    slug: raw.slug,
    h1: raw.h1 ?? shortName,
    shortDescription: raw.description ?? null,
    seoText: raw.seoText ? textToBlocks(raw.seoText) : null,
    categoryCode: categoryCode ?? null,
    subcategoryCode: isSubcategory ? code : null,
    parent:
      isSubcategory && parentRaw
        ? {
            slug: parentRaw.slug,
            title: deriveShortName(parentCode!, parentRaw),
            categoryCode: parentCode ?? null,
          }
        : null,
    faq:
      raw.faq?.map((f) => ({
        question: f.question,
        answer: answerToBlocks(f.answer),
      })) ?? null,
    filtersConfig: null,
    coverImage: null,
    sortOrder: 0,
    showInMenu: true,
    seo: {
      // Длинный SEO-title из filterConfig попадает сюда (для <title>).
      metaTitle: raw.title ?? undefined,
      metaDescription: raw.description ?? undefined,
      metaRobots: "index, follow",
    },
  };
}

/**
 * Ищет корневую категорию по slug (например, "kresla") в filterConfig.
 * Возвращает CategoryPage-объект или null.
 */
export function findRootCategoryInConfig(slug: string): CategoryPage | null {
  for (const [code, raw] of Object.entries(cfg.catalog?.categories ?? {})) {
    if (raw.slug === slug) {
      return configToCategoryPage(code, raw);
    }
  }
  return null;
}

/**
 * Ищет подкатегорию по slug, опционально с проверкой родителя.
 */
export function findSubcategoryInConfig(
  slug: string,
  parentSlug?: string,
): CategoryPage | null {
  for (const [code, raw] of Object.entries(
    cfg.catalog?.subcategories ?? {},
  )) {
    if (raw.slug !== slug) continue;
    if (parentSlug) {
      const parent = raw.parentCategory
        ? cfg.catalog.categories[raw.parentCategory]
        : undefined;
      if (parent?.slug !== parentSlug) continue;
    }
    return configToCategoryPage(code, raw, raw.parentCategory);
  }
  return null;
}

/**
 * Все корневые категории как CategoryPage[] — для меню/sitemap/первого
 * редиректа /catalog → /catalog/<first>.
 */
export function getAllRootCategoriesFromConfig(): CategoryPage[] {
  return Object.entries(cfg.catalog?.categories ?? {}).map(([code, raw]) =>
    configToCategoryPage(code, raw),
  );
}

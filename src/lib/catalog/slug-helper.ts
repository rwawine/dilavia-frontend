/**
 * Структурный маппинг код категории ↔ slug (например "sofa" ↔ "divany").
 *
 * ВАЖНО: это НЕ источник редактируемого контента. Тексты, H1, описания и FAQ
 * категорий берутся ИСКЛЮЧИТЕЛЬНО из коллекции `category-page` в Strapi
 * (см. src/services/categoryPage.ts). Здесь filterConfig.json используется
 * только как статическая карта slug-ов — синхронно, в т.ч. в клиентских
 * компонентах. Это аварийный fallback структуры URL; при расхождении
 * приоритет всегда у category-page (catalog/[category]/page.tsx читает CMS).
 */
import filterConfigRaw from "@/data/filterConfig.json";
import { FilterConfig } from "@/types/catalog";

const filterConfig = filterConfigRaw as unknown as FilterConfig;

/**
 * Finds the category code by its slug.
 * Example: "divany" -> "sofa"
 */
export function getCategoryCodeBySlug(slug: string): string | undefined {
    const categories = filterConfig?.catalog?.categories;
    if (!categories) return undefined;

    // First, try to find by slug
    for (const [code, config] of Object.entries(categories)) {
        if (config.slug === slug) {
            return code;
        }
    }

    // Fallback: check if slug matches a category code directly (case-insensitive)
    const slugLower = slug.toLowerCase();
    for (const code of Object.keys(categories)) {
        if (code.toLowerCase() === slugLower) {
            return code;
        }
    }

    return undefined;
}

/**
 * Finds the subcategory code by its slug.
 * Example: "pryamye" -> "straight-sofa"
 * Optionally checks parent category code to ensure hierarchy is correct.
 */
export function getSubcategoryCodeBySlug(slug: string, parentCategoryCode?: string): string | undefined {
    const subcategories = filterConfig?.catalog?.subcategories;
    if (!subcategories) return undefined;

    // First, try to find by slug
    for (const [code, config] of Object.entries(subcategories)) {
        if (config.slug === slug) {
            if (parentCategoryCode && config.parentCategory !== parentCategoryCode) {
                continue;
            }
            return code;
        }
    }

    // Fallback: check if slug matches a subcategory code directly (case-insensitive)
    const slugLower = slug.toLowerCase();
    for (const [code, config] of Object.entries(subcategories)) {
        if (code.toLowerCase() === slugLower) {
            if (parentCategoryCode && config.parentCategory !== parentCategoryCode) {
                continue;
            }
            return code;
        }
    }

    return undefined;
}

/**
 * Get slug for a category code.
 * Example: "sofa" -> "divany"
 */
export function getCategorySlug(code: string): string {
    return filterConfig?.catalog?.categories?.[code]?.slug || code;
}

/**
 * Get slug for a subcategory code.
 * Example: "straight-sofa" -> "pryamye"
 */
export function getSubcategorySlug(code: string): string {
    return filterConfig?.catalog?.subcategories?.[code]?.slug || code;
}

/**
 * Product API Module
 * Handles all product-related API operations
 */

import { cache } from "react";
import { get } from "@/lib/strapi/client";
import { logger } from "@/shared/lib/logger";
import { blocksToText, parseStrapiList } from "@/lib/api/helpers";
import { REVALIDATE } from "@/shared/config/revalidate";
import { APP_CONFIG } from "@/config/app.config";
import {
    ProductSchema,
    ApiProduct,
} from "@/shared/lib/validation/strapiSchemas";
import { Product } from "../model/types";

// ============================================================================
// Internal Mapper
// ============================================================================

/**
 * Maps API product response to domain Product type
 */
export function mapProduct(item: ApiProduct): Product {
    // Debug log for availability
    // console.log(`[mapProduct] Mapping ${item.slug}, availability:`, item.availability);

    // Map images
    let images: string[] = [];
    if (Array.isArray(item.images)) {
        images = (item.images as { url: string }[])
            .map((img: { url: string }) => img.url)
            .filter(Boolean);
    } else if (item.images && typeof item.images === "object") {
        images = [(item.images as { url: string }).url].filter(Boolean);
    }

    // Map price — поддерживаем и новый single-формат, и старый repeatable (для совместимости со старыми записями).
    const priceComponent = Array.isArray(item.price)
        ? item.price[0] ?? { current: 0 }
        : item.price ?? { current: 0 };
    const price = {
        current: priceComponent.current,
        old: priceComponent.old,
    };

    // Map dimensions
    const dimensions =
        item.dimension?.map((d: Record<string, unknown>) => ({
            id: (d.id as string | number | undefined)?.toString() || "",
            width: (d.width as number | null | undefined) ?? 0,
            length: (d.length as number | null | undefined) ?? 0,
            height: d.height as number,
            depth: d.depth as number,
            price: d.price as number,
            additionalOptions: d.additionalOptions as unknown[],
        })) || [];

    // Спальное место (компонент sleeping-place: ширина/длина).
    const sleepingRaw = (
        Array.isArray(item.sleepingPlace) ? item.sleepingPlace[0] : item.sleepingPlace
    ) as { width?: number | null; length?: number | null } | null | undefined;
    const sleepingPlace = sleepingRaw
        ? { width: sleepingRaw.width ?? null, length: sleepingRaw.length ?? null }
        : null;

    // Map materials
    const materials =
        item.material?.map((m: Record<string, unknown>) => ({
            name: m.name as string,
            type: m.type as string,
            color: m.color as string,
        })) || [];

    // SEO: пробрасываем компонент `shared.seo` из CMS как есть.
    // На фронте конвертацию в Next Metadata делает seoFromCms().
    const seoRaw = item.seo as
        | {
            metaTitle?: string | null;
            metaDescription?: string | null;
            keywords?: unknown;
            canonicalURL?: string | null;
            metaRobots?: string | null;
            preventIndexing?: boolean | null;
            shareImage?: { url?: string } | { url: string }[] | null;
            structuredDataJson?: Record<string, unknown> | null;
          }
        | null
        | undefined;
    const shareImageUrl = Array.isArray(seoRaw?.shareImage)
        ? seoRaw?.shareImage[0]?.url
        : seoRaw?.shareImage?.url;
    const seo = seoRaw
        ? {
            metaTitle: seoRaw.metaTitle ?? undefined,
            metaDescription: seoRaw.metaDescription ?? undefined,
            keywords: Array.isArray(seoRaw.keywords)
                ? (seoRaw.keywords as string[])
                : undefined,
            canonicalURL: seoRaw.canonicalURL ?? undefined,
            metaRobots: seoRaw.metaRobots ?? undefined,
            preventIndexing: seoRaw.preventIndexing ?? undefined,
            shareImage: shareImageUrl ? { url: shareImageUrl } : undefined,
            structuredDataJson:
                seoRaw.structuredDataJson &&
                typeof seoRaw.structuredDataJson === "object" &&
                !Array.isArray(seoRaw.structuredDataJson)
                    ? seoRaw.structuredDataJson
                    : undefined,
        }
        : undefined;

    // Категория/подкатегория — из relation на category-page.
    // slug = каноничный код (для URL/фильтров), title = отображаемое имя.
    const category = item.categoryPage
        ? {
            code: item.categoryPage.slug,
            name: item.categoryPage.title ?? item.categoryPage.slug,
        }
        : undefined;

    const subcategory = item.subcategoryPage
        ? {
            code: item.subcategoryPage.slug,
            name: item.subcategoryPage.title ?? item.subcategoryPage.slug,
        }
        : undefined;

    // Map installment plans
    const installmentPlans =
        item.installmentPlans?.map((plan: Record<string, unknown>) => ({
            bank: plan.bank as string,
            installment: (plan.installments as Record<string, unknown>[])?.[0] || {},
            credit: (plan.credits as Record<string, unknown>[])?.[0] || {},
        })) || [];

    // Description
    const description = Array.isArray(item.description)
        ? blocksToText(item.description)
        : typeof item.description === "string"
            ? item.description
            : "";

    return {
        id: item.documentId || item.id?.toString() || "",
        name: item.name,
        slug: item.slug,
        description: description,
        price: price,
        images: images,
        category: category,
        subcategory: subcategory,
        dimensions: dimensions,
        sleepingPlace: sleepingPlace,
        materials: materials,
        seo: seo,
        popularity: item.popularity,
        style: item.style,
        color: item.color,
        country: item.country,
        warranty: item.warranty,
        delivery: {
            available: APP_CONFIG.delivery.available,
            cost: APP_CONFIG.delivery.cost,
            time: item.manufacturing || APP_CONFIG.delivery.defaultTime,
        },
        installmentPlans: installmentPlans,
        availability: item.availability,
        manufacturing: item.manufacturing,
        features: item.features?.[0]?.features || [],
    } as Product;
}

// ============================================================================
// API Methods
// ============================================================================

/**
 * Fetches a single product by slug with FULL details
 */
export async function fetchProductBySlug(
    slug: string,
): Promise<Product | undefined> {
    // Единый объектный populate через canonical-builder клиента (toQueryString).
    // Раньше query строился руками — нельзя смешивать array-форму (populate[0]=seo)
    // с object-формой (populate[categoryPage][fields]), Strapi отдавал 400.
    try {
        const json = await get<unknown>("/products", {
            params: {
                filters: { slug: { $eq: slug } },
                populate: {
                    seo: true,
                    images: true,
                    price: true,
                    dimension: true,
                    sleepingPlace: true,
                    material: true,
                    installmentPlans: { populate: "*" },
                    features: true,
                    promotion: true,
                    // Relations на category-page (источник истины для категорий).
                    categoryPage: { fields: ["slug", "title"] },
                    subcategoryPage: { fields: ["slug", "title"] },
                },
            },
            next: { revalidate: REVALIDATE.LONG, tags: [`product:${slug}`, "products", "sitemap"] },
        });

        const { items } = parseStrapiList(ProductSchema, json);
        if (items.length === 0) return undefined;

        return mapProduct(items[0]);
    } catch (error) {
        logger.error(`Error fetching product ${slug}`, error);
        return undefined;
    }
}

/** Серверная сортировка каталога: ключ UI → Strapi sort-выражение. */
export type CatalogSort = "new" | "cheap" | "expensive" | "popularity";
const SORT_MAP: Record<CatalogSort, string> = {
    new: "createdAt:desc",
    cheap: "price.current:asc",
    expensive: "price.current:desc",
    popularity: "popularity:desc",
};

/** Общий набор полей/populate для карточек каталога (DRY, объектная форма). */
const LIST_FIELDS = [
    "name",
    "slug",
    "popularity",
    "documentId",
    "availability",
    "manufacturing",
];
const LIST_POPULATE = {
    price: { fields: ["current", "old"] },
    images: { fields: ["url"] },
    // Источник истины — relations на category-page.
    categoryPage: { fields: ["slug", "title"] },
    subcategoryPage: { fields: ["slug", "title"] },
    dimension: { populate: "*" },
    material: { fields: ["name", "type", "color"] },
} as const;

interface ProductQuery {
    /** Фильтр по slug категории/подкатегории (relation) ИЛИ legacy-имени. */
    category?: string;
    sort?: CatalogSort;
    page?: number;
    pageSize?: number;
}

export interface ProductPage {
    products: Product[];
    total: number;
    pageCount: number;
    page: number;
}

/**
 * Низкоуровневый запрос одной страницы товаров с СЕРВЕРНОЙ фильтрацией,
 * сортировкой и пагинацией. Фильтр по категории — через relation
 * `categoryPage.slug`/`subcategoryPage.slug` (единственный источник истины).
 */
export async function fetchProductsPage(query: ProductQuery = {}): Promise<ProductPage> {
    const { category, sort, page = 1, pageSize = 24 } = query;

    const params: Record<string, unknown> = {
        fields: LIST_FIELDS,
        populate: LIST_POPULATE,
        pagination: { page, pageSize },
    };
    if (category) {
        // Фильтр по relation-slug категории/подкатегории (единственный источник истины).
        // Legacy-relation `category` удалён из схемы product — фильтр по нему давал Strapi 400.
        params.filters = {
            $or: [
                { categoryPage: { slug: { $eqi: category } } },
                { subcategoryPage: { slug: { $eqi: category } } },
            ],
        };
    }
    if (sort) params.sort = [SORT_MAP[sort]];

    try {
        const json = await get<unknown>("/products", {
            params,
            next: { revalidate: REVALIDATE.LONG, tags: ["products", "sitemap"] },
        });
        const { items, meta } = parseStrapiList(ProductSchema, json);
        const pag = meta?.pagination;
        return {
            products: items.map(mapProduct),
            total: pag?.total ?? items.length,
            pageCount: pag?.pageCount ?? 1,
            page: pag?.page ?? page,
        };
    } catch (error) {
        logger.error("Error fetching products page", error);
        return { products: [], total: 0, pageCount: 0, page };
    }
}

/**
 * Все товары категории (по slug категории/подкатегории) — СЕРВЕРНАЯ фильтрация.
 * Заменяет анти-паттерн «выкачать весь каталог и фильтровать в памяти».
 * Набор ограничен размером категории, поэтому забираем его целиком (до 200).
 */
export async function fetchProductsByCategorySlug(
    slug: string,
    sort?: CatalogSort,
): Promise<Product[]> {
    const first = await fetchProductsPage({ category: slug, sort, page: 1, pageSize: 100 });
    if (first.pageCount <= 1) return first.products;
    // Остальные страницы — параллельно (раньше был последовательный await в цикле).
    const rest = await Promise.all(
        Array.from({ length: first.pageCount - 1 }, (_, i) =>
            fetchProductsPage({ category: slug, sort, page: i + 2, pageSize: 100 }),
        ),
    );
    return [first.products, ...rest.map((r) => r.products)].flat();
}

/** Бейдж главной (CMS) → серверный фильтр Strapi. */
export type ProductBadge = "Хит" | "Новинка" | "Скидка";
const BADGE_FILTERS: Record<ProductBadge, Record<string, unknown>> = {
    "Хит": { isHit: { $eq: true } },
    "Новинка": { isNew: { $eq: true } },
    // «Скидка» — есть старая цена (price.old заполнен).
    "Скидка": { price: { old: { $notNull: true } } },
};

/**
 * Товары по бейджу (для product-slider selectionType=by_badge на главной).
 * СЕРВЕРНАЯ фильтрация; до 24 карточек (слайдер не нуждается в большем).
 */
export async function fetchProductsByBadge(
    badge: ProductBadge,
    limit = 24,
): Promise<Product[]> {
    const filters = BADGE_FILTERS[badge];
    if (!filters) return [];
    try {
        const json = await get<unknown>("/products", {
            params: {
                fields: LIST_FIELDS,
                populate: LIST_POPULATE,
                filters,
                pagination: { page: 1, pageSize: limit },
            },
            next: { revalidate: REVALIDATE.LONG, tags: ["products"] },
        });
        const { items } = parseStrapiList(ProductSchema, json);
        return items.map(mapProduct);
    } catch (error) {
        logger.error(`Error fetching products by badge ${badge}`, error);
        return [];
    }
}

/** Cached: товары по бейджу. */
export const getProductsByBadge = cache(
    async (badge: ProductBadge, limit?: number): Promise<Product[]> => {
        return fetchProductsByBadge(badge, limit);
    },
);

/**
 * Fetches products with OPTIMIZED payload for lists/cards.
 * Если задан `category` — фильтрация на сервере (relation slug или legacy-имя).
 * Без аргумента возвращает весь каталог (используется sitemap; постранично).
 */
export async function fetchProducts(category?: string): Promise<Product[]> {
    const first = await fetchProductsPage({ category, page: 1, pageSize: 100 });
    if (first.pageCount <= 1) return first.products;
    // Первую страницу уже знаем pageCount → остальные тянем параллельно.
    const rest = await Promise.all(
        Array.from({ length: first.pageCount - 1 }, (_, i) =>
            fetchProductsPage({ category, page: i + 2, pageSize: 100 }),
        ),
    );
    return [first.products, ...rest.map((r) => r.products)].flat();
}

// ============================================================================
// Cached Wrappers
// React's cache() ensures the same fetch is only executed once per request
// ============================================================================

/**
 * Cached version of fetchProducts - deduplicates requests within a render pass
 */
export const getProducts = cache(async (category?: string): Promise<Product[]> => {
    return fetchProducts(category);
});

/** Cached: товары категории по slug (серверная фильтрация). */
export const getProductsByCategorySlug = cache(
    async (slug: string, sort?: CatalogSort): Promise<Product[]> => {
        return fetchProductsByCategorySlug(slug, sort);
    },
);

/** Cached: одна страница каталога (серверная фильтрация/сортировка/пагинация). */
export const getProductsPage = cache(
    async (query: ProductQuery): Promise<ProductPage> => {
        return fetchProductsPage(query);
    },
);

/**
 * Cached version of fetchProductBySlug
 */
export const getProductBySlug = cache(
    async (slug: string): Promise<Product | undefined> => {
        return fetchProductBySlug(slug);
    },
);

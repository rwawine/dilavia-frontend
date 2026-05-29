/**
 * Product API Module
 * Handles all product-related API operations
 */

import { cache } from "react";
import { fetchJson, getStrapiBaseUrl } from "@/lib/api/client";
import { logger } from "@/shared/lib/logger";
import { blocksToText, safeParse } from "@/lib/api/helpers";
import { REVALIDATE } from "@/shared/config/revalidate";
import {
    StrapiListResponseSchema,
    ProductSchema,
    ApiProduct,
} from "@/shared/lib/validation/strapiSchemas";
import { Product } from "../model/types";

const STRAPI_BASE_URL = getStrapiBaseUrl();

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
            width: d.width as number,
            length: d.length as number,
            height: d.height as number,
            depth: d.depth as number,
            price: d.price as number,
            additionalOptions: d.additionalOptions as unknown[],
        })) || [];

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
        }
        : undefined;

    // Map category/subcategory
    const category = item.category
        ? {
            code: item.category.code,
            name: item.category.name,
        }
        : undefined;

    const subcategory = item.subcategory
        ? {
            code: item.subcategory.code,
            name: item.subcategory.name,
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
        materials: materials,
        seo: seo,
        popularity: item.popularity,
        style: item.style,
        color: item.color,
        country: item.country,
        warranty: item.warranty,
        delivery: {
            available: true,
            cost: "По Республике Беларусь - бесплатно",
            time: item.manufacturing || "2-5 дней",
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
    const params = new URLSearchParams({
        "filters[slug][$eq]": slug,
        "populate[0]": "seo",
        "populate[1]": "category",
        "populate[2]": "subcategory",
        "populate[3]": "images",
        "populate[4]": "price",
        "populate[5]": "dimension",
        "populate[6]": "material",
        "populate[7]": "installmentPlans.installments",
        "populate[8]": "installmentPlans.credits",
        "populate[9]": "features",
        "populate[10]": "seo",
        "populate[11]": "promotion",
    });

    const url = `${STRAPI_BASE_URL}/products?${params.toString()}`;

    try {
        const json = await fetchJson<unknown>(url, {
            next: { revalidate: REVALIDATE.LONG, tags: [`product:${slug}`, "products", "sitemap"] },
        });

        const ProductListSchema = StrapiListResponseSchema(ProductSchema);
        const parsed = safeParse(ProductListSchema, json);

        if (!parsed || !parsed.data || parsed.data.length === 0) return undefined;

        return mapProduct(parsed.data[0]);
    } catch (error) {
        logger.error(`Error fetching product ${slug}`, error);
        return undefined;
    }
}

/**
 * Fetches products with OPTIMIZED payload for lists/cards
 * Supports optional category filtering on the server
 */
export async function fetchProducts(category?: string): Promise<Product[]> {
    let allProducts: ApiProduct[] = [];
    let page = 1;
    const pageSize = 100;
    let pageCount = 1;

    try {
        do {
            const params = new URLSearchParams();
            if (category) {
                params.append("filters[category][name][$containsi]", category);
            }
            params.append("fields[0]", "name");
            params.append("fields[1]", "slug");
            params.append("fields[2]", "popularity");
            params.append("fields[3]", "documentId");
            params.append("populate[price][fields][0]", "current");
            params.append("populate[price][fields][1]", "old");
            params.append("populate[images][fields][0]", "url");
            params.append("populate[category][fields][0]", "name");
            params.append("populate[category][fields][1]", "code");
            params.append("populate[subcategory][fields][0]", "name");
            params.append("populate[subcategory][fields][1]", "code");
            params.append("populate[dimension][populate]", "*");
            params.append("populate[material][fields][0]", "name");
            params.append("populate[material][fields][1]", "type");
            params.append("populate[material][fields][2]", "color");
            params.append("fields[4]", "availability");
            params.append("fields[5]", "manufacturing");
            params.set("pagination[page]", page.toString());
            params.set("pagination[pageSize]", pageSize.toString());

            const url = `${STRAPI_BASE_URL}/products?${params.toString()}`;

            const json = await fetchJson<unknown>(url, {
                next: { revalidate: REVALIDATE.LONG, tags: ["products", "sitemap"] },
            });

            // Validate page with Zod
            const ProductListSchema = StrapiListResponseSchema(ProductSchema);
            const parsed = safeParse(ProductListSchema, json);

            if (parsed && parsed.data) {
                allProducts = [...allProducts, ...parsed.data];
                pageCount = parsed.meta?.pagination?.pageCount || 1;
            } else {
                break;
            }

            page++;
        } while (page <= pageCount);
    } catch (error) {
        logger.error("Error fetching products", error);
    }

    return allProducts.map((item) => mapProduct(item));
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

/**
 * Cached version of fetchProductBySlug
 */
export const getProductBySlug = cache(
    async (slug: string): Promise<Product | undefined> => {
        return fetchProductBySlug(slug);
    },
);

/**
 * Blog API Module
 * Handles all blog-related API operations
 */

import { cache } from "react";
import { get } from "@/lib/strapi/client";
import { BlogPost, StrapiResponse } from "../model/types";
import type { BlogCategory } from "../model/categories";
import {
    StrapiListResponseSchema,
    BlogPostSchema,
} from "@/shared/lib/validation/strapiSchemas";
import { logger } from "@/shared/lib/logger";
import { REVALIDATE } from "@/shared/config/revalidate";

// Явный populate без конфликтов: shareImage через nested populate в seo.
const BLOG_POPULATE: Record<string, string> = {
    "populate[coverImage]": "true",
    "populate[seo][populate][shareImage]": "true",
    "populate[seo][populate][metaSocial][populate]": "*",
};

const BlogListSchema = StrapiListResponseSchema(BlogPostSchema);

function validateBlogList(json: unknown, url: string): StrapiResponse<BlogPost> {
    const result = BlogListSchema.safeParse(json);
    if (!result.success) {
        logger.warn(
            `[blogApi] Strapi response schema mismatch for ${url}: ${result.error.message}`,
        );
        // Возвращаем сырой ответ — фронт-типы лояльнее, чем строгая схема Zod.
        return json as StrapiResponse<BlogPost>;
    }
    return json as StrapiResponse<BlogPost>;
}

/**
 * Fetches blog posts with pagination
 */
export async function fetchBlogPosts(
    page = 1,
    pageSize = 25,
    category?: BlogCategory,
): Promise<StrapiResponse<BlogPost>> {
    const params = new URLSearchParams({
        "pagination[page]": page.toString(),
        "pagination[pageSize]": pageSize.toString(),
        sort: "publishedAt:desc",
        ...BLOG_POPULATE,
    });
    if (category) params.set("filters[category][$eq]", category);

    const path = `/blog-posts?${params.toString()}`;

    const json = await get<unknown>(path, {
        next: { revalidate: REVALIDATE.MEDIUM, tags: ["blog-posts", "sitemap"] },
    });

    return validateBlogList(json, path);
}

/**
 * Рубрики, в которых есть хотя бы одна опубликованная статья.
 * При ошибке запроса возвращает null — тогда показываем все рубрики.
 */
export async function fetchUsedBlogCategories(): Promise<Set<string> | null> {
    try {
        const json = await get<{ category?: string | null }[]>(
            "/blog-posts?fields[0]=category&pagination[pageSize]=100",
            { next: { revalidate: REVALIDATE.MEDIUM, tags: ["blog-posts"] } },
        );
        if (!json?.data) return null;
        return new Set(
            json.data.map((post) => post.category).filter((c): c is string => !!c),
        );
    } catch (error) {
        logger.warn("[blogApi] failed to fetch blog categories", error);
        return null;
    }
}

/**
 * Fetches a single blog post by its slug
 */
export async function fetchBlogPostBySlug(
    slug: string,
): Promise<BlogPost | null> {
    const params = new URLSearchParams({
        "filters[slug][$eq]": slug,
        ...BLOG_POPULATE,
    });

    const path = `/blog-posts?${params.toString()}`;

    const json = await get<unknown>(path, {
        next: { revalidate: REVALIDATE.MEDIUM, tags: ["blog-posts", "sitemap"] },
    });

    const validated = validateBlogList(json, path);
    return validated.data && validated.data.length > 0 ? validated.data[0] : null;
}

/**
 * Fetches all slugs for static path generation
 */
export async function fetchAllSlugs(): Promise<string[]> {
    const params = new URLSearchParams({
        "fields[0]": "slug",
        "pagination[pageSize]": "100",
    });

    const response = await get<BlogPost[]>(
        `/blog-posts?${params.toString()}`,
    );

    return response?.data?.map((post) => post.slug) ?? [];
}

// ============================================================================
// Cached Wrappers
// React's cache() ensures the same fetch is only executed once per request
// ============================================================================

/**
 * Cached version of fetchBlogPosts
 */
export const getBlogPosts = cache(
    async (page = 1, pageSize = 25): Promise<StrapiResponse<BlogPost>> => {
        return fetchBlogPosts(page, pageSize);
    },
);

/**
 * Cached version of fetchBlogPostBySlug
 */
export const getBlogPostBySlug = cache(
    async (slug: string): Promise<BlogPost | null> => {
        return fetchBlogPostBySlug(slug);
    },
);

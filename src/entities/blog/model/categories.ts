/**
 * Рубрики блога. Ключи совпадают с enum поля `category` у blog-post в Strapi.
 */
export const BLOG_CATEGORIES = [
    { value: "design", label: "Дизайн" },
    { value: "useful", label: "Полезное" },
    { value: "furniture_details", label: "Мебель в деталях" },
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number]["value"];

export function isBlogCategory(value: unknown): value is BlogCategory {
    return BLOG_CATEGORIES.some((c) => c.value === value);
}

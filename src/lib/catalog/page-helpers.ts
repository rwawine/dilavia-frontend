import { FilterState } from "@/types/catalog";

/**
 * Helper to convert searchParams to FilterState
 *
 * Примечание: SEO-данные категорий (title/H1/описание/FAQ) больше НЕ берутся
 * из filterConfig.json — единственный источник правды это коллекция
 * `category-page` в Strapi (см. src/services/categoryPage.ts).
 */
export function getFilterStateFromParams(searchParams: {
    [key: string]: string | string[] | undefined;
}): FilterState {
    const category = searchParams.category
        ? Array.isArray(searchParams.category)
            ? searchParams.category
            : [searchParams.category]
        : undefined;

    const subcategory = searchParams.subcategory
        ? Array.isArray(searchParams.subcategory)
            ? searchParams.subcategory
            : [searchParams.subcategory]
        : undefined;

    const minPrice = searchParams.minPrice
        ? Number(searchParams.minPrice)
        : undefined;
    const maxPrice = searchParams.maxPrice
        ? Number(searchParams.maxPrice)
        : undefined;

    const priceRange =
        minPrice !== undefined || maxPrice !== undefined
            ? ([minPrice || 0, maxPrice || 1000000] as [number, number])
            : undefined;

    const sortParam =
        typeof searchParams.sort === "string"
            ? searchParams.sort
            : Array.isArray(searchParams.sort)
                ? searchParams.sort[0]
                : undefined;

    let sortBy: FilterState["sortBy"] = "new";
    if (
        sortParam === "cheap" ||
        sortParam === "expensive" ||
        sortParam === "popularity" ||
        sortParam === "price-asc" ||
        sortParam === "price-desc"
    ) {
        sortBy = sortParam as FilterState["sortBy"];
    } else if (sortParam === "new") {
        sortBy = "new";
    }

    return {
        category,
        subcategory,
        priceRange,
        sortBy,
    };
}

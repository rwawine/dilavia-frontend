import { getProducts, getProductsByBadge } from "@/entities/product";
import type { Product, ProductBadge } from "@/entities/product";
import PopularProduct from "../PopularProduct";

interface ProductShowcaseWidgetProps {
    category?: string[];
    title?: string;
    description?: string;
    minRating?: number;
    titleTag?: "h1" | "h2" | "h3";
    priority?: boolean;
    /** Готовый список товаров (selectionType=manual). Если задан — фетч не выполняется. */
    products?: Product[];
    /** Бейдж для selectionType=by_badge. Имеет приоритет над category. */
    badge?: ProductBadge;
    /** Лимит карточек (для manual/by_badge). */
    limit?: number;
}

export async function ProductShowcaseWidget({
    category,
    title,
    description,
    minRating,
    titleTag,
    priority,
    products: manualProducts,
    badge,
    limit,
}: ProductShowcaseWidgetProps) {
    // Источник товаров по способу отбора:
    //  - manual   → готовый список из CMS (без фетча);
    //  - by_badge → серверный фильтр по бейджу;
    //  - иначе    → по категории (relation slug). React cache() дедуплицирует запросы.
    const products = manualProducts?.length
        ? (limit ? manualProducts.slice(0, limit) : manualProducts)
        : badge
            ? await getProductsByBadge(badge, limit)
            : await getProducts(category?.[0]);

    return (
        <PopularProduct
            products={products}
            category={category}
            title={title}
            description={description}
            minRating={minRating}
            titleTag={titleTag}
            priority={priority}
        />
    );
}

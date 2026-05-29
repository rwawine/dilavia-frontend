import { getProducts } from "@/entities/product";
import PopularProduct from "../PopularProduct";

interface ProductShowcaseWidgetProps {
    category?: string[];
    title?: string;
    description?: string;
    minRating?: number;
    titleTag?: "h1" | "h2" | "h3";
    priority?: boolean;
}

export async function ProductShowcaseWidget({
    category,
    title,
    description,
    minRating,
    titleTag,
    priority,
}: ProductShowcaseWidgetProps) {
    // Фильтрация по категории — на СЕРВЕРЕ (relation slug или legacy-имя через $or
    // внутри fetchProducts). Без повторной фильтрации в памяти. React cache()
    // дедуплицирует одинаковые запросы в рамках рендера.
    const products = await getProducts(category?.[0]);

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

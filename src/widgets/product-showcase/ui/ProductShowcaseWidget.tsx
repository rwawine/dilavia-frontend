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
    // deduplicate API calls using React cache() and filter on server if category provided
    const products = await getProducts(category?.[0]);

    // Optimize payload: Filter on server side before sending to client
    let filteredProducts = products;
    if (category && category.length > 0) {
        filteredProducts = products.filter((p) => {
            if (!p.category) return false;
            // Check if product category name matches one of the requested categories (case insensitive)
            const pCat = p.category.name.toLowerCase();
            return category.some((c) => pCat.includes(c.toLowerCase()));
        });
    }

    return (
        <PopularProduct
            products={filteredProducts}
            category={category}
            title={title}
            description={description}
            minRating={minRating}
            titleTag={titleTag}
            priority={priority}
        />
    );
}

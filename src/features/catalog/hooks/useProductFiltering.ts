import { useMemo } from "react";
import { Product } from "@/entities/product";
import { FilterState } from "@/types/catalog";
import { filterProducts } from "../lib/catalogUtils";

export function useProductFiltering(
    products: Product[],
    filters: FilterState,
    priceRange: [number, number],
) {
    return useMemo(() => {
        const currentUiState: FilterState = {
            ...filters,
            priceRange: priceRange,
        };

        const results = filterProducts(products, currentUiState);
        return results.length;
    }, [products, filters, priceRange]);
}

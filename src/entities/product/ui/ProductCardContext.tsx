"use client";

import { createContext, useContext } from "react";
import { Product } from "@/entities/product";
import { useProductGallery } from "./hooks/useProductGallery";
import { useProductPricing } from "./hooks/useProductPricing";
import { useProductCart } from "./hooks/useProductCart";

export interface ProductCardContextValue {
    product: Product;
    priority?: boolean;
    gallery: ReturnType<typeof useProductGallery>;
    pricing: ReturnType<typeof useProductPricing>;
    cart: ReturnType<typeof useProductCart>;
    mainImageAbsolute: string;
    isBestseller: boolean;
}

export const ProductCardContext = createContext<ProductCardContextValue | null>(null);

export function useProductCardContext() {
    const context = useContext(ProductCardContext);
    if (!context) {
        throw new Error("useProductCardContext must be used within a ProductCard");
    }
    return context;
}

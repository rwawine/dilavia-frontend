import { useState, useCallback } from "react";
import { Product, Dimension, AdditionalOption } from "@/entities/product";

export function useProductPricing(product: Product) {
    const dimensions: Dimension[] = Array.isArray(product?.dimensions)
        ? product.dimensions.filter(Boolean)
        : [];

    const [selectedDimension, setSelectedDimension] = useState<Dimension | undefined>(dimensions[0]);
    const [selectedAdditionalOptions, setSelectedAdditionalOptions] = useState<AdditionalOption[]>([]);

    const basePrice = selectedDimension?.price ?? product.price?.current ?? 0;
    const additionalOptionsPrice = selectedAdditionalOptions.reduce(
        (sum, option) => sum + option.price,
        0,
    );
    const currentPrice = basePrice + additionalOptionsPrice;
    const oldPrice = selectedDimension?.oldPrice ?? product.price?.old;

    const hasAdditionalOptions = dimensions.some(
        (dim) => dim.additionalOptions && dim.additionalOptions.length > 0,
    );
    const shouldShowOptions = dimensions.length > 1 || hasAdditionalOptions;

    const handleDimensionSelect = useCallback((dimension: Dimension): void => {
        setSelectedDimension(dimension);
        setSelectedAdditionalOptions([]);
    }, []);

    const handleAdditionalOptionsChange = useCallback((options: AdditionalOption[]): void => {
        setSelectedAdditionalOptions(options);
    }, []);

    return {
        dimensions,
        selectedDimension,
        selectedAdditionalOptions,
        currentPrice,
        oldPrice,
        shouldShowOptions,
        handlers: {
            handleDimensionSelect,
            handleAdditionalOptionsChange,
        }
    };
}

import { useState, useCallback, useEffect } from "react";
import { Product } from "@/entities/product";
import { FilterState, CategoryData } from "@/types/catalog";
import { useProductFiltering } from "./useProductFiltering";

interface UseCatalogFiltersProps {
    products: Product[];
    initialFilters: FilterState;
    isOpen: boolean;
    categoryStats: CategoryData[];
    priceBounds: [number, number];
    onApply: (filters: FilterState) => void;
    onReset: () => void;
    onClose: () => void;
}

export function useCatalogFilters({
    products,
    initialFilters,
    isOpen,
    categoryStats,
    priceBounds,
    onApply,
    onReset,
    onClose,
}: UseCatalogFiltersProps) {
    const [filters, setFilters] = useState<FilterState>(initialFilters);
    const [priceRange, setPriceRange] = useState<[number, number]>(
        initialFilters.priceRange || priceBounds,
    );

    // Use passed data instead of hooks
    const categories = categoryStats;
    const priceRangeData = priceBounds;
    const filteredCount = useProductFiltering(products, filters, priceRange);

    useEffect(() => {
        setFilters(initialFilters);
        setPriceRange(initialFilters.priceRange || priceRangeData);
    }, [initialFilters, priceRangeData, isOpen]);

    const handleCategoryChange = useCallback(
        (categoryCode: string) => {
            setFilters((f) => {
                const currentCategories = f.category || [];
                const isRemoving = currentCategories.includes(categoryCode);
                const newCategories = isRemoving
                    ? currentCategories.filter((c) => c !== categoryCode)
                    : [...currentCategories, categoryCode];

                let newSubcategories = f.subcategory || [];
                if (isRemoving) {
                    const subcategoriesToRemove =
                        categories
                            .find((c: CategoryData) => c.code === categoryCode)
                            ?.subcategories.map((s: { code: string }) => s.code) || [];
                    newSubcategories = newSubcategories.filter(
                        (sub: string) => !subcategoriesToRemove.includes(sub),
                    );
                }

                return {
                    ...f,
                    category: newCategories,
                    subcategory: newSubcategories,
                };
            });
        },
        [categories],
    );

    const handleSubcategoryChange = useCallback(
        (subcategoryCode: string) => {
            setFilters((f) => {
                const currentSubcategories = f.subcategory || [];
                const isAdding = !currentSubcategories.includes(subcategoryCode);

                const newSubcategories = isAdding
                    ? [...currentSubcategories, subcategoryCode]
                    : currentSubcategories.filter((s) => s !== subcategoryCode);

                const currentCategories = f.category || [];
                let newCategories = [...currentCategories];

                const parentCategory = categories.find((cat: CategoryData) =>
                    cat.subcategories.some((sub: { code: string }) => sub.code === subcategoryCode),
                );

                if (parentCategory) {
                    if (isAdding) {
                        if (!newCategories.includes(parentCategory.code)) {
                            newCategories.push(parentCategory.code);
                        }
                    } else {
                        const otherSubcatsSelected = parentCategory.subcategories.some(
                            (sub: { code: string }) => newSubcategories.includes(sub.code),
                        );

                        if (!otherSubcatsSelected) {
                            newCategories = newCategories.filter(
                                (c) => c !== parentCategory.code,
                            );
                        }
                    }
                }

                return {
                    ...f,
                    category: newCategories,
                    subcategory: newSubcategories,
                };
            });
        },
        [categories],
    );

    const handlePriceInput = useCallback(
        (idx: 0 | 1, value: string) => {
            const numValue = parseInt(value.replace(/[^\d]/g, ""), 10);
            if (isNaN(numValue)) return;

            setPriceRange((prev) => {
                const newRange: [number, number] = [...prev];
                if (idx === 0) {
                    newRange[0] = Math.max(
                        priceRangeData[0],
                        Math.min(numValue, prev[1] - 1),
                    );
                } else {
                    newRange[1] = Math.min(
                        priceRangeData[1],
                        Math.max(numValue, prev[0] + 1),
                    );
                }
                return newRange;
            });
        },
        [priceRangeData],
    );

    const handlePriceSlider = useCallback((idx: 0 | 1, value: number) => {
        setPriceRange((prev) => {
            const newRange: [number, number] = [...prev];
            if (idx === 0) {
                newRange[0] = Math.min(value, prev[1] - 100);
            } else {
                newRange[1] = Math.max(value, prev[0] + 100);
            }
            return newRange;
        });
    }, []);

    const handleApply = () => {
        onApply({ ...filters, priceRange });
        onClose();
    };

    const handleReset = () => {
        setFilters({ sortBy: "name" });
        setPriceRange(priceRangeData);
        onReset();
    };

    return {
        filters,
        priceRange,
        categories,
        priceRangeData,
        filteredCount,
        handleCategoryChange,
        handleSubcategoryChange,
        handlePriceInput,
        handlePriceSlider,
        handleApply,
        handleReset,
    };
}

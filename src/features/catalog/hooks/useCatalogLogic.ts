import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { FilterState } from "@/types/catalog";
import { Product } from "@/entities/product";
import { sortProducts } from "../lib/catalogUtils";
import { getCategorySlug, getSubcategorySlug } from "@/lib/catalog/slug-helper";

interface UseCatalogLogicProps {
    initialSort: "new" | "cheap" | "expensive";
    currentFilters: FilterState;
    filteredProducts: Product[];
}

export function useCatalogLogic({
    initialSort,
    currentFilters,
    filteredProducts,
}: UseCatalogLogicProps) {
    const [filtersOpen, setFiltersOpen] = useState(false);
    const router = useRouter();
    // const pathname = usePathname();
    const [sort, setSort] = useState<"new" | "cheap" | "expensive">(initialSort);
    const [isHydrated, setIsHydrated] = useState(false);

    // Hydration check
    useEffect(() => {
        setIsHydrated(true);
    }, []);

    // Initialize sort from URL or SessionStorage
    useEffect(() => {
        if (!isHydrated) return;

        const urlParams = new URLSearchParams(window.location.search);
        const urlSort = urlParams.get("sort");

        if (
            urlSort &&
            (urlSort === "new" || urlSort === "cheap" || urlSort === "expensive")
        ) {
            sessionStorage.setItem("catalogSort", urlSort);
            setSort(urlSort as "new" | "cheap" | "expensive");
        } else {
            const savedSort = sessionStorage.getItem("catalogSort");
            if (
                savedSort &&
                (savedSort === "new" ||
                    savedSort === "cheap" ||
                    savedSort === "expensive")
            ) {
                setSort(savedSort as "new" | "cheap" | "expensive");
            }
        }
    }, [isHydrated]);

    const handleApplyFilters = useCallback((newFilters: FilterState) => {
        const params = new URLSearchParams();
        let newPathname = "/catalog";

        const categories = newFilters.category || [];
        const subcategories = newFilters.subcategory || [];

        // Determine path based on selection
        if (categories.length === 1) {
            const catCode = categories[0];
            const catSlug = getCategorySlug(catCode);

            if (catSlug) {
                newPathname = `/catalog/${catSlug}`;

                // Check subcategories
                if (subcategories.length === 1) {
                    const subCode = subcategories[0];
                    const subSlug = getSubcategorySlug(subCode);
                    // Ideal: check if subcategory matches category, but slug helper usually safe
                    if (subSlug) {
                        newPathname += `/${subSlug}`;
                    } else {
                        params.append("subcategory", subCode);
                    }
                } else if (subcategories.length > 1) {
                    subcategories.forEach(sub => params.append("subcategory", sub));
                }
            } else {
                // Fallback
                categories.forEach(cat => params.append("category", cat));
                subcategories.forEach(sub => params.append("subcategory", sub));
            }
        } else {
            // Multiple or Zero Categories
            if (categories.length > 0) {
                categories.forEach(cat => params.append("category", cat));
            }
            if (subcategories.length > 0) {
                subcategories.forEach(sub => params.append("subcategory", sub));
            }
        }

        const sortToUse = sort || sessionStorage.getItem("catalogSort") || "new";
        params.set("sort", sortToUse);

        if (newFilters.priceRange) {
            params.set("minPrice", newFilters.priceRange[0].toString());
            params.set("maxPrice", newFilters.priceRange[1].toString());
        }

        const queryString = params.toString();
        // If sorting is 'new' (default), maybe we can omit it from URL? 
        // For now, keep it for consistency or standard behavior.

        const fullUrl = queryString ? `${newPathname}?${queryString}` : newPathname;

        router.push(fullUrl);
        setFiltersOpen(false);
    }, [router, sort]);

    const handleResetFilters = useCallback(() => {
        const params = new URLSearchParams();
        const sortToUse = sort || sessionStorage.getItem("catalogSort") || "new";
        params.set("sort", sortToUse);
        // Reset to base catalog or keep current category? 
        // Usually reset means reset ALL filters. So back to /catalog? 
        // If we want to keep category, we need to know "current context".
        // But "Reset" usually means "Clear All". 
        // Let's stick to /catalog for true reset.
        router.push(`/catalog?${params.toString()}`);
        setFiltersOpen(false);
    }, [router, sort]);

    const toggleFilters = useCallback(() => setFiltersOpen((v) => !v), []);

    const closeFilters = useCallback(() => setFiltersOpen(false), []);

    const activeFiltersCount = useMemo(() => {
        return Object.values(currentFilters).filter((value) => {
            if (Array.isArray(value)) return value.length > 0;
            if (typeof value === "object" && value !== null) return true;
            if (typeof value === "string") return value !== "name";
            return false;
        }).length;
    }, [currentFilters]);

    const sortedProducts = useMemo(() => {
        const productsToSort = [...filteredProducts];
        sortProducts(productsToSort, sort);
        return productsToSort;
    }, [filteredProducts, sort]);

    const handleSortChange = useCallback((newSort: string) => {
        if (!isHydrated) return;

        if (newSort === "new" || newSort === "cheap" || newSort === "expensive") {
            setSort(newSort as "new" | "cheap" | "expensive");
            sessionStorage.setItem("catalogSort", newSort);

            // Update URL with new sort, keeping other params
            const url = new URL(window.location.href);
            url.searchParams.set("sort", newSort);
            router.push(url.pathname + url.search);
        }
    }, [isHydrated, router]);

    return {
        state: {
            filtersOpen,
            sort,
            isHydrated,
            activeFiltersCount,
            sortedProducts,
        },
        actions: {
            handleApplyFilters,
            handleResetFilters,
            toggleFilters,
            closeFilters,
            handleSortChange,
        },
    };
}

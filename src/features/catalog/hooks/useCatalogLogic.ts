import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { FilterState } from "@/types/catalog";
import { Product } from "@/entities/product";
import { sortProducts } from "../lib/catalogUtils";

interface UseCatalogLogicProps {
    initialSort: "new" | "cheap" | "expensive";
    currentFilters: FilterState;
    filteredProducts: Product[];
    /** Базовый путь для сброса фильтров (например /catalog/divany). По умолчанию /catalog. */
    resetPath?: string;
}

export function useCatalogLogic({
    initialSort,
    currentFilters,
    filteredProducts,
    resetPath = "/catalog",
}: UseCatalogLogicProps) {
    const [filtersOpen, setFiltersOpen] = useState(false);
    const router = useRouter();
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

        const categories = newFilters.category || [];
        const subcategories = newFilters.subcategory || [];

        let newPathname: string;

        // Если выбрана ровно одна категория — идём на страницу этой категории.
        // Подкатегории передаём как query-параметры, чтобы фильтр подкатегорий
        // оставался виден в сайдбаре (в отличие от URL-навигации /catalog/cat/subcat).
        if (categories.length === 1 && categories[0]) {
            newPathname = `/catalog/${categories[0]}`;
            subcategories.forEach(sub => params.append("subcategory", sub));
        } else if (categories.length > 1) {
            // Несколько категорий — остаёмся на resetPath с query-параметрами
            newPathname = resetPath;
            categories.forEach(cat => params.append("category", cat));
            subcategories.forEach(sub => params.append("subcategory", sub));
        } else {
            // 0 категорий — остаёмся на текущей странице категории (resetPath)
            newPathname = resetPath;
            subcategories.forEach(sub => params.append("subcategory", sub));
        }

        const sortToUse = sort || sessionStorage.getItem("catalogSort") || "new";
        params.set("sort", sortToUse);

        if (newFilters.priceRange) {
            params.set("minPrice", newFilters.priceRange[0].toString());
            params.set("maxPrice", newFilters.priceRange[1].toString());
        }

        const queryString = params.toString();
        const fullUrl = queryString ? `${newPathname}?${queryString}` : newPathname;

        router.push(fullUrl);
        setFiltersOpen(false);
    }, [router, sort, resetPath]);

    const handleResetFilters = useCallback(() => {
        // Сбрасываем все фильтры, но остаёмся на текущей странице категории.
        // resetPath — базовый путь без query-параметров (напр. /catalog/divany).
        router.push(resetPath);
        setFiltersOpen(false);
    }, [router, resetPath]);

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

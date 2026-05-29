import { Product } from "@/entities/product";
import { FilterState } from "@/types/catalog";

/**
 * Filter products based on the provided filter state.
 * Implements a "Union" logic for categories and subcategories:
 * - Products matching selected subcategories are included.
 * - Products matching selected categories (which don't have specific subcategories selected) are included.
 * - Price filtering is applied as an intersection (AND).
 */
export function filterProducts(
  products: Product[],
  filters: FilterState,
): Product[] {
  const {
    category: selectedCategories = [],
    subcategory: selectedSubcategories = [],
    priceRange,
  } = filters;
  const minPrice = priceRange ? priceRange[0] : undefined;
  const maxPrice = priceRange ? priceRange[1] : undefined;

  let results: Product[] = [];

  // 1. Filter by Category/Subcategory Structure
  if (selectedCategories.length === 0 && selectedSubcategories.length === 0) {
    results = [...products];
  } else {
    // A. Collect products from explicitly selected subcategories
    const productsFromSubcategories = products.filter(
      (p) =>
        p.subcategory?.code &&
        selectedSubcategories.includes(p.subcategory.code),
    );

    // B. Identify "Whole Categories" (categories selected but NO subcategories selected for them)
    // We map each selected subcategory back to its parent category (via product data or just assumption)
    // Since we don't have the category tree here easily, we iterate products or assume data consistency.
    // Ideally, we'd check the config, but we can look at the products in the subcategories.

    // Let's rely on product data to find parents of selected subcategories
    const parentCategoriesOfSelectedSubcats = new Set<string>();

    // We can just iterate all products to build the map if needed, or just iterate the productsFromSubcategories?
    // No, we need to know the parent of the *selected* subcategory even if no products exist?
    // Actually, if no products exist, it doesn't matter.
    // But better: checks if a category is in `selectedCategories` AND is NOT a parent of any in `selectedSubcategories`.

    // To be precise:
    // If user checks "Category A" and "Subcategory A1", usually "Category A" is checked implicitly or explicitly.
    // If logic is "Show A1", then "Category A" being checked shouldn't show "A2, A3".
    // It implies "Review specific subcats".
    // So "Whole Category" logic only applies if NO subcategories of that category are selected.

    // We need to know which categories have at least one subcategory selected.
    // We can infer this from the products that match the selected subcategories.

    // However, if a subcategory is selected but has NO products, we might miss its parent.
    // But if it has no products, it affects nothing.

    products.forEach((p) => {
      if (
        p.subcategory?.code &&
        selectedSubcategories.includes(p.subcategory.code)
      ) {
        if (p.category?.code) {
          parentCategoriesOfSelectedSubcats.add(p.category.code);
        }
      }
    });

    const productsFromWholeCategories = products.filter((p) => {
      if (!p.category?.code) return false;
      // Must be in selected categories
      if (!selectedCategories.includes(p.category.code)) return false;

      // precise logic: If this category has ANY selected subcategories (in the global state),
      // then we generally do NOT show the "whole" category, only the subcategories.
      // Exception: What if user explicitly selected "Category A" (all) AND "Subcategory A1"?
      // Typically UI allows usually:
      // 1. Select Cat A -> Selects all subcats (or treats as "All").
      // 2. Select Subcat A1 -> Cat A enters "indeterminate" state.

      // Given the existing implementation in page.tsx:
      // const wholeCategoriesSelected = selectedCategories.filter(cat => !parentCategoriesOfSelectedSubcats.has(cat));
      // This implies: If I select "Cat A" and "Subcat A1", Cat A is NOT a "Whole Category". So only A1 is shown.
      // This effectively means "Category Checkbox" is just a helper to select all, or a state indicating "some subcats selected".

      // Using existing server logic:
      return !parentCategoriesOfSelectedSubcats.has(p.category.code);
    });

    // Merge and deduplicate
    const combined = [
      ...productsFromSubcategories,
      ...productsFromWholeCategories,
    ];
    const uniqueIds = new Set<string>();
    results = [];
    for (const p of combined) {
      if (!uniqueIds.has(p.id)) {
        uniqueIds.add(p.id);
        results.push(p);
      }
    }
  }

  // 2. Filter by Price
  if (minPrice !== undefined || maxPrice !== undefined) {
    results = results.filter((product) => {
      const price = product.price?.current || 0;
      if (minPrice !== undefined && price < minPrice) return false;
      if (maxPrice !== undefined && price > maxPrice) return false;
      return true;
    });
  }

  // 3. Sort
  if (filters.sortBy) {
    sortProducts(results, filters.sortBy);
  }

  return results;
}

export function sortProducts(products: Product[], sortBy: string) {
  switch (sortBy) {
    case "price-asc":
    case "cheap":
      products.sort((a, b) => a.price.current - b.price.current);
      break;
    case "price-desc":
    case "expensive":
      products.sort((a, b) => b.price.current - a.price.current);
      break;
    case "popularity":
      products.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
      break;
    case "name":
      products.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "new":
    default:
      products.sort((a, b) => {
        const idA = Number(a.id);
        const idB = Number(b.id);
        if (!isNaN(idA) && !isNaN(idB)) {
          return idB - idA;
        }
        return 0;
      });
      break;
  }
}

/**
 * Calculates category statistics (counts) from a list of products.
 * Pure function suitable for Server Components.
 */
export function calculateCategoryStats(products: Product[]): import("@/types/catalog").CategoryData[] {
  const categoryMap = new Map<string, import("@/types/catalog").CategoryData>();

  products.forEach((product) => {
    if (!product.category) return;

    const categoryCode = product.category.code;
    const subcategoryCode = product.subcategory?.code || "default";
    const subcategoryName = product.subcategory?.name || "Без подкатегории";

    if (!categoryMap.has(categoryCode)) {
      categoryMap.set(categoryCode, {
        code: categoryCode,
        name: product.category.name,
        subcategories: [],
        count: 0,
      });
    }

    const category = categoryMap.get(categoryCode)!;
    category.count++;

    const existingSubcategory = category.subcategories.find(
      (sub) => sub.code === subcategoryCode,
    );

    if (existingSubcategory) {
      existingSubcategory.count++;
    } else {
      category.subcategories.push({
        code: subcategoryCode,
        name: subcategoryName,
        count: 1,
      });
    }
  });

  return Array.from(categoryMap.values()).sort((a, b) => b.count - a.count);
}

/**
 * Calculates price bounds [min, max] from a list of products.
 * Pure function suitable for Server Components.
 */
export function calculatePriceBounds(products: Product[]): [number, number] {
  if (products.length === 0) return [0, 10000];

  let min = Infinity;
  let max = -Infinity;

  products.forEach((p) => {
    const price = p.price?.current || 0;
    if (price < min) min = price;
    if (price > max) max = price;
  });

  return [
    min === Infinity ? 0 : Math.floor(min / 100) * 100,
    max === -Infinity ? 10000 : Math.ceil(max / 100) * 100,
  ];
}

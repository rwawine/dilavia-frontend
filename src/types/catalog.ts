export interface FilterState {
  category?: string[];
  subcategory?: string[];
  priceRange?: [number, number];
  sortBy?:
    | "name"
    | "price-asc"
    | "price-desc"
    | "popularity"
    | "new"
    | "cheap"
    | "expensive";
}

export interface SubcategoryData {
  code: string;
  name: string;
  count: number;
}

export interface CategoryData {
  code: string;
  name: string;
  subcategories: SubcategoryData[];
  count: number;
}

/**
 * Configuration for catalog categories and subcategories
 * Used for SEO metadata and display titles
 */
export interface CategoryConfigItem {
  slug?: string;
  title?: string;
  description?: string;
  h1?: string;
  seoText?: string;
}

export interface SubcategoryConfigItem extends CategoryConfigItem {
  parentCategory?: string;
}

export interface FilterConfig {
  catalog?: {
    defaultTitle?: string;
    defaultDescription?: string;
    defaultSeoText?: string;
    categories?: Record<string, CategoryConfigItem>;
    subcategories?: Record<string, SubcategoryConfigItem>;
  };
}

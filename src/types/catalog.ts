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

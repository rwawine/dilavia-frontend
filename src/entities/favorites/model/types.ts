import type { Product } from "@/entities/product";

export interface FavoritesItem {
  product: Product;
  selectedDimension?: string; // ID of dimension
  selectedAdditionalOptions?: string[]; // IDs of options
}

export interface FavoritesData {
  items: FavoritesItem[];
}

export interface FavoritesActions {
  addToFavorites: (product: Product) => void;
  removeFromFavorites: (productId: string) => void;
  isInFavorites: (productId: string) => boolean;
  toggleFavorite: (product: Product) => void;
  clearFavorites: () => void;
}

export type FavoritesState = FavoritesData & FavoritesActions;

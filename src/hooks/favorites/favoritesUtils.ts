/**
 * Favorites utility functions
 * Helper functions for favorites state management
 */

import type { FavoritesState } from "@/entities/favorites";

// Storage key for localStorage
export const FAVORITES_STORAGE_KEY = "ssr-favorites";


/**
 * Loads favorites state from localStorage
 * @returns Favorites state or null if not found/invalid
 */
export function loadFavoritesFromStorage(): FavoritesState | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const savedFavorites = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!savedFavorites) {
      return null;
    }

    const parsed = JSON.parse(savedFavorites);
    if (!parsed || Object.keys(parsed).length === 0) {
      return null;
    }

    return parsed;
  } catch (error) {
    console.error("Error loading favorites from localStorage:", error);
    return null;
  }
}

/**
 * Saves favorites state to localStorage
 * @param state - Favorites state to save
 */
export function saveFavoritesToStorage(state: FavoritesState): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Error saving favorites to localStorage:", error);
  }
}

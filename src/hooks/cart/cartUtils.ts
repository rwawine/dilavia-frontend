/**
 * Cart utility functions
 * Pure functions for cart calculations and key generation
 */

import type { Product, Dimension, AdditionalOption } from "@/entities/product";
import type { CartItem, CartState } from "@/entities/cart";

export const CART_STORAGE_KEY = "ssr-cart";
export const MAX_QUANTITY = 99;
export const MIN_QUANTITY = 1;

/**
 * Generate unique key for a cart item based on product, dimension, and options
 */
export function getItemKey(
  productId: string,
  dimensionId?: string,
  additionalOptions?: AdditionalOption[],
): string {
  const optionsKey =
    additionalOptions && additionalOptions.length > 0
      ? additionalOptions
        .map((opt) => opt.name)
        .sort()
        .join("_")
      : "no-options";
  return dimensionId
    ? `${productId}-${dimensionId}-${optionsKey}`
    : `${productId}-${optionsKey}`;
}


/**
 * Calculate price for a cart item including additional options
 */
export function calculateItemPrice(
  product: Product,
  dimension?: Dimension,
  additionalOptions?: AdditionalOption[],
): number {
  let basePrice = 0;

  if (dimension?.price) {
    basePrice = dimension.price;
  } else if (product.price?.current) {
    basePrice = product.price.current;
  }

  const additionalOptionsPrice =
    additionalOptions?.reduce((sum, option) => sum + (option.price || 0), 0) ||
    0;

  return basePrice + additionalOptionsPrice;
}

/**
 * Calculate total price for all items in cart
 */
export function calculateTotalPrice(items: CartItem[]): number {
  return items.reduce(
    (sum, item) =>
      sum +
      calculateItemPrice(
        item.product,
        item.selectedDimension,
        item.selectedAdditionalOptions,
      ) *
      item.quantity,
    0,
  );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function calculateTotal(items: CartItem[]): number {
  return calculateTotalPrice(items);
}


/**
 * Clamp quantity within valid range
 */
export function clampQuantity(quantity: number): number {
  return Math.min(Math.max(quantity, MIN_QUANTITY), MAX_QUANTITY);
}

/**
 * Load cart state from localStorage
 */
export function loadCartFromStorage(): CartState | null {
  if (typeof window === "undefined") return null;

  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === "object") {
        return parsed as CartState;
      }
    }
  } catch (error) {
    console.error("Error loading cart from localStorage:", error);
  }
  return null;
}

/**
 * Save cart state to localStorage
 */
export function saveCartToStorage(state: CartState): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Error saving cart to localStorage:", error);
  }
}

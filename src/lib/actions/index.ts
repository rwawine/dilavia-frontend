/**
 * Actions Barrel Export
 * Unified export for all action modules
 *
 * Usage: import { submitContactForm, addToCart } from '@/lib/actions'
 */

// Core action creator
export { createAction, type ActionResult } from "./createAction";

// Contact actions
export { submitContactForm } from "./contactActions";

// Checkout actions
export { submitCheckoutForm } from "./checkoutActions";

// Review actions
export { submitReview } from "./reviewActions";

// Product actions
export {
  searchProducts,
  addToCart,
  addToFavorites,
  type SearchProductsData,
  type AddToCartData,
  type AddToFavoritesData,
} from "./productActions";

/**
 * Actions - Backward Compatibility Facade
 *
 * @deprecated This file is maintained for backward compatibility.
 * Please use the domain-specific action modules directly:
 * - `@/lib/actions/contactActions` - Contact form actions
 * - `@/lib/actions/checkoutActions` - Checkout actions
 * - `@/lib/actions/reviewActions` - Review actions
 * - `@/lib/actions/productActions` - Product search, cart, favorites
 *
 * Or use the barrel export: `import { submitContactForm, addToCart } from '@/lib/actions'`
 */

// Re-export all actions for backward compatibility
export {
  // Core
  createAction,
  type ActionResult,
  // Contact
  submitContactForm,
  // Checkout
  submitCheckoutForm,
  // Review
  submitReview,
  // Product
  searchProducts,
  addToCart,
  addToFavorites,
  type SearchProductsData,
  type AddToCartData,
  type AddToFavoritesData,
} from "./actions/index";

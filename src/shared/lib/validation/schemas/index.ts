/**
 * Schemas Barrel Export
 * Unified export for all validation schemas and types
 */

// Form schemas
export {
  contactFormSchema,
  checkoutFormSchema,
  type ContactFormData,
  type CheckoutFormData,
} from "./formSchemas";

// Catalog schemas
export {
  searchSchema,
  catalogFiltersSchema,
  paginationSchema,
  type SearchData,
  type CatalogFiltersData,
  type PaginationData,
} from "./catalogSchemas";

// Review schemas
export { reviewSchema, type ReviewData } from "./reviewSchemas";

// Common types
export type { ServerActionResponse } from "./types";

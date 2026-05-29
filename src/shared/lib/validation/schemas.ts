/**
 * Schemas - Backward Compatibility Facade
 *
 * @deprecated This file is maintained for backward compatibility.
 * Please use the validation module directly:
 * `import { contactFormSchema, reviewSchema } from '@/lib/validation'`
 */

// Re-export all schemas and types for backward compatibility
export {
  // Form schemas
  contactFormSchema,
  checkoutFormSchema,
  type ContactFormData,
  type CheckoutFormData,
  // Catalog schemas
  searchSchema,
  catalogFiltersSchema,
  paginationSchema,
  type SearchData,
  type CatalogFiltersData,
  type PaginationData,
  // Review schemas
  reviewSchema,
  type ReviewData,
  // Common types
  type ServerActionResponse,
} from "./schemas/index";

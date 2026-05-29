/**
 * Validation Layer Barrel Export
 * Unified export for all validation utilities, schemas, and types
 *
 * Usage: import { contactFormSchema, isValidEmail } from '@/lib/validation'
 */

// All schemas and types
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

// Validators
export {
  isValidEmail,
  isValidPhone,
  isValidBelarusianPhone,
  isValidRussianPhone,
} from "./validators";

// Strapi-specific schemas (kept separate for domain specificity)
export * from "./strapiSchemas";

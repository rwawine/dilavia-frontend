/**
 * SEO Utilities - Barrel Export
 * Re-exports all SEO functions for convenient imports
 */

// Keyword configurations
export {
  categoryKeywords,
  styleKeywords,
  materialKeywords,
  localKeywords,
  regionalKeywords,
  minskDistrictKeywords,
  lsiKeywords,
  priceKeywords,
  brandCategoryKeywords,
  voiceSearchKeywords,
} from "./keywords";

// Product generators (title, description, keywords)
export {
  generateProductTitle,
  generateProductDescription,
  generateProductKeywords,
} from "./generators";

// Next.js Metadata generators
export {
  generateProductMetadata,
  generateCategoryMetadata,
  generatePageMetadata,
} from "./metadata";

// Schema.org structured data generators
export {
  generateProductStructuredData,
  generateProductSchema,
  generateWebPageSchema,
  generateItemListSchema,
  generateFAQSchema,
  generateReviewSchema,
  generateAggregateRatingSchema,
  generateOrganizationSchema,
  generateBreadcrumbSchema,
  generateVideoObjectSchema,
} from "./schemas";

// SEO Manager utilities
export {
  generatePageMetadata as generateSeoMetadata,
  generateStructuredData,
  createSeoHook,
  validateSeoData,
} from "../seo-manager";

// SEO types
export type { SeoData, PageSeoData } from "../seo-manager";

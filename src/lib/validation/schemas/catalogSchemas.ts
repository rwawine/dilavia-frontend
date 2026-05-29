/**
 * Catalog Schemas
 * Validation schemas for search, filters, and pagination
 */

import { z } from "zod";

// ============================================================================
// Search
// ============================================================================

/**
 * Schema for search queries
 */
export const searchSchema = z.object({
  query: z.string().min(1, "Введите поисковый запрос"),
  category: z.string().optional(),
  priceMin: z.number().min(0).optional(),
  priceMax: z.number().min(0).optional(),
  sort: z
    .enum(["price_asc", "price_desc", "name_asc", "name_desc", "popularity"])
    .optional(),
});

export type SearchData = z.infer<typeof searchSchema>;

// ============================================================================
// Catalog Filters
// ============================================================================

/**
 * Schema for catalog filter options
 */
export const catalogFiltersSchema = z.object({
  categories: z.array(z.string()).optional(),
  priceRange: z
    .object({
      min: z.number().min(0),
      max: z.number().min(0),
    })
    .optional(),
  materials: z.array(z.string()).optional(),
  colors: z.array(z.string()).optional(),
  availability: z.enum(["in_stock", "on_order", "all"]).optional(),
});

export type CatalogFiltersData = z.infer<typeof catalogFiltersSchema>;

// ============================================================================
// Pagination
// ============================================================================

/**
 * Schema for pagination parameters
 */
export const paginationSchema = z.object({
  page: z.number().min(1, "Номер страницы должен быть больше 0"),
  limit: z.number().min(1).max(100, "Лимит должен быть от 1 до 100"),
  sort: z.string().optional(),
  order: z.enum(["asc", "desc"]).optional(),
});

export type PaginationData = z.infer<typeof paginationSchema>;

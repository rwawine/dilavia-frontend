/**
 * Review Schemas
 * Validation schemas for product reviews
 */

import { z } from "zod";

/**
 * Schema for product review submission
 */
export const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  title: z.string().min(5, "Заголовок должен содержать минимум 5 символов"),
  content: z.string().min(10, "Отзыв должен содержать минимум 10 символов"),
  productId: z.string().min(1, "ID продукта обязателен"),
});

export type ReviewData = z.infer<typeof reviewSchema>;

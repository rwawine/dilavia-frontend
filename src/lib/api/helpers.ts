/**
 * API Helper Utilities
 * Shared utilities for API modules
 */

import { z } from "zod";
import { logger } from "@/shared/lib/logger";
import { StrapiBlock } from "@/entities/blog";

/**
 * Converts Strapi Blocks to plain text
 * @param blocks - Array of Strapi block objects
 * @returns Plain text string
 */
export function blocksToText(
  blocks: StrapiBlock[] | Record<string, unknown>[],
): string {
  if (!blocks || !Array.isArray(blocks)) return "";
  return blocks
    .map((block) => {
      if (block.type === "paragraph" && block.children) {
        return (block.children as { text: string }[])
          .map((child) => child.text)
          .join("");
      }
      return "";
    })
    .join("\n\n");
}

/**
 * Safely parses data with Zod schema
 * @param schema - Zod schema for validation
 * @param data - Data to parse
 * @param fallback - Optional fallback value if parsing fails
 * @returns Parsed data or fallback/undefined
 */
export function safeParse<T>(
  schema: z.ZodSchema<T>,
  data: unknown,
  fallback?: T,
): T | undefined {
  const result = schema.safeParse(data);
  if (!result.success) {
    logger.error("Zod Validation Error", result.error);
    return fallback;
  }
  return result.data;
}

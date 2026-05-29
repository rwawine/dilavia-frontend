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

interface StrapiListMeta {
  pagination?: { page: number; pageSize: number; pageCount: number; total: number };
}

/**
 * Поэлементная валидация Strapi-списка: каждый элемент `data[]` парсится
 * отдельно, НЕвалидные пропускаются с логом — один битый элемент НЕ роняет
 * весь список (раньше z.array(...) был all-or-nothing → пустой каталог при
 * одной кривой карточке). Возвращает только валидные items + meta.pagination.
 */
export function parseStrapiList<T>(
  itemSchema: z.ZodSchema<T>,
  json: unknown,
): { items: T[]; meta?: StrapiListMeta } {
  const root = json as { data?: unknown; meta?: StrapiListMeta } | null | undefined;
  const data = root?.data;
  if (!Array.isArray(data)) return { items: [], meta: root?.meta };

  const items: T[] = [];
  let skipped = 0;
  for (const raw of data) {
    const r = itemSchema.safeParse(raw);
    if (r.success) items.push(r.data);
    else skipped += 1;
  }
  if (skipped > 0) {
    logger.warn(`[parseStrapiList] пропущено невалидных элементов: ${skipped}`);
  }
  return { items, meta: root?.meta };
}

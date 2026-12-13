import type { Dimension } from "@/entities/product";
import { toMm } from "@/lib/product-dimensions";

/**
 * Модели, у которых спальное место зависит от выбранного размера.
 * В CMS у такой модели несколько размеров (общая ширина × глубина и цена), а спальное место
 * считается как общая ширина минус два подлокотника.
 */
const VARIANTS: Record<string, { armrestMm: number; sleepLengthMm: number }> = {
  "pryamoi-divan-soho": { armrestMm: 150, sleepLengthMm: 2000 },
};

export function hasSleepingVariants(slug?: string | null): boolean {
  return !!slug && slug in VARIANTS;
}

/** Общая ширина (большая сторона) размера, мм. */
function totalMm(dim: Pick<Dimension, "width" | "length">): number | null {
  const sides = [toMm(dim.width), toMm(dim.length)].filter((v): v is number => v != null);
  return sides.length ? Math.max(...sides) : null;
}

/** Ширина спального места для выбранного размера, мм (или null, если модель не из списка). */
export function sleepingWidthMm(
  slug: string | null | undefined,
  dim: Pick<Dimension, "width" | "length"> | undefined,
): number | null {
  if (!slug || !dim || !(slug in VARIANTS)) return null;
  const total = totalMm(dim);
  if (total == null) return null;
  const w = total - VARIANTS[slug].armrestMm * 2;
  return w > 0 ? w : null;
}

/** Длина спального места, мм: у таких моделей она одинакова для всех размеров. */
export function sleepingLengthMm(slug: string | null | undefined): number | null {
  return slug && slug in VARIANTS ? VARIANTS[slug].sleepLengthMm : null;
}

/** Подпись размера в списке: «Спальное место 160 см · общая ширина 190 см». */
export function sleepingVariantLabel(
  slug: string | null | undefined,
  dim: Pick<Dimension, "width" | "length">,
): string | null {
  const sleep = sleepingWidthMm(slug, dim);
  const total = totalMm(dim);
  if (sleep == null || total == null) return null;
  return `Спальное место ${Math.round(sleep / 10)} см · общая ширина ${Math.round(total / 10)} см`;
}

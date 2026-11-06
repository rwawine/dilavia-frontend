import type { Dimension } from "@/entities/product";

/** Значения до этого порога считаем сантиметрами (в CMS они лежат вперемешку с мм). */
const CM_THRESHOLD = 400;

/** Приводит значение к миллиметрам: 90 → 900, 1600 → 1600. */
export function toMm(value: number | null | undefined): number | null {
  if (value == null || !Number.isFinite(value) || value <= 0) return null;
  return value < CM_THRESHOLD ? Math.round(value * 10) : Math.round(value);
}

export interface DimensionRow {
  key: "length" | "width" | "height" | "sleepLength" | "sleepWidth";
  label: string;
  /** Пояснение мелким шрифтом после подписи, например «вид сверху». */
  hint?: string;
  mm: number;
}

/**
 * Строки блока размеров. Длина — большая сторона, ширина — меньшая: в CMS
 * width/length у разных моделей записаны в разном порядке (1600×2800 и 260×170).
 */
export function buildDimensionRows(
  dim: Pick<Dimension, "width" | "length" | "height"> | null | undefined,
  sleeping?: { width?: number | null; length?: number | null } | null,
): DimensionRow[] {
  const sides = [toMm(dim?.width), toMm(dim?.length)].filter(
    (v): v is number => v != null,
  );
  const long = sides.length ? Math.max(...sides) : null;
  const short = sides.length > 1 ? Math.min(...sides) : null;

  const sleepSides = [toMm(sleeping?.width), toMm(sleeping?.length)].filter(
    (v): v is number => v != null,
  );
  const sleepLong = sleepSides.length ? Math.max(...sleepSides) : null;
  const sleepShort = sleepSides.length > 1 ? Math.min(...sleepSides) : null;

  const rows: (DimensionRow | null)[] = [
    long != null ? { key: "length", label: "Длина", mm: long } : null,
    short != null ? { key: "width", label: "Ширина", mm: short } : null,
    toMm(dim?.height) != null
      ? { key: "height", label: "Высота", mm: toMm(dim?.height) as number }
      : null,
    sleepLong != null
      ? {
          key: "sleepLength",
          label: "Длина спального места",
          hint: "вид сверху",
          mm: sleepLong,
        }
      : null,
    sleepShort != null
      ? {
          key: "sleepWidth",
          label: "Ширина спального места",
          hint: "вид сверху",
          mm: sleepShort,
        }
      : null,
  ];
  return rows.filter((r): r is DimensionRow => r !== null);
}

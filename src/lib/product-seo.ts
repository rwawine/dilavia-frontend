import type { Product } from "@/entities/product";
import { toMm } from "@/lib/product-dimensions";

const MAX_DESCRIPTION = 160;

/** Шаблон, который CMS подставляла по умолчанию: «Купить … в интернет-магазине Dilavia …». */
const CMS_TEMPLATE_RE = /^Купить .* в интернет-магазине Dilavia\./;

const formatPrice = (value: number) =>
  Math.round(value).toLocaleString("ru-RU").replace(/ /g, " ");

/**
 * Габариты в CMS введены вперемешку: где-то в мм (1700), где-то в см (170).
 * Приводим к мм (toMm) и показываем сантиметры.
 */
function sizeInCm(product: Pick<Product, "dimensions">): string | null {
  const dim = product.dimensions?.[0];
  const a = toMm(dim?.width);
  const b = toMm(dim?.length);
  if (!a || !b) return null;
  return `${Math.round(Math.min(a, b) / 10)}×${Math.round(Math.max(a, b) / 10)} см`;
}

/**
 * Meta description карточки из данных товара: тип, цвет, размер, механизм, цена и условия.
 * Укладывается в ~160 символов — хвост с условиями отбрасывается по частям.
 */
export function buildProductDescription(
  product: Pick<
    Product,
    "name" | "price" | "color" | "dimensions" | "mechanism"
  >,
): string {
  const head = [
    `${product.name} от производителя в Минске`,
    product.color ? `цвет ${product.color.toLowerCase()}` : null,
    sizeInCm(product),
    product.mechanism ? "раскладной" : null,
  ]
    .filter(Boolean)
    .join(", ");

  const price = product.price?.current
    ? ` Цена от ${formatPrice(product.price.current)} BYN.`
    : "";

  const tails = [
    " Гарантия 18 месяцев, изготовление до 35 рабочих дней, бесплатная доставка по Минску.",
    " Гарантия 18 месяцев, доставка по Минску бесплатно.",
    " Гарантия 18 месяцев.",
    "",
  ];
  const tail = tails.find(
    (t) => `${head}.${price}${t}`.length <= MAX_DESCRIPTION,
  );
  return `${head}.${price}${tail ?? ""}`;
}

/** Подставляет сгенерированное описание, если в CMS осталась шаблонная или пустая. */
export function resolveProductSeo(product: Product): Product["seo"] {
  const cms = product.seo?.metaDescription?.trim();
  if (cms && !CMS_TEMPLATE_RE.test(cms)) return product.seo;
  return { ...(product.seo ?? {}), metaDescription: buildProductDescription(product) };
}

/** Alt фото товара: название + цвет + номер ракурса (без выдуманных подписей к кадрам). */
export function buildProductImageAlt(
  name: string,
  color: string | null | undefined,
  index: number,
  total: number,
): string {
  const tone = color ? `, цвет ${color.toLowerCase()}` : "";
  if (index === 0) return `${name}${tone}`;
  return `${name}${tone} — ракурс ${index + 1} из ${total}`;
}

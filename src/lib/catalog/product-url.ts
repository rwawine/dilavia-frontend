/**
 * Канонический URL товара: /catalog/<category-slug>/<product-slug>.
 * Использует существующий маппинг кодов категорий → slug-ов из filterConfig.json
 * (тот же источник, что и в /catalog/<slug>).
 *
 * Fallback: если для категории товара не нашли slug, возвращаем `/catalog/<product.slug>` —
 * сервер 308-редиректит это на каноническую форму в [category]/page.tsx.
 */

import { getCategorySlug } from "./slug-helper";

interface ProductLike {
  slug?: string;
  category?: { code?: string; name?: string } | null;
}

export function getProductUrl(product: ProductLike): string {
  if (!product?.slug) return "/catalog";
  const code = product.category?.code;
  if (!code) return `/catalog/${product.slug}`;
  const categorySlug = getCategorySlug(code);
  if (!categorySlug || categorySlug === code) {
    // Маппинг не нашёлся (категория не в filterConfig).
    // Возвращаем без category-сегмента — сервер 308-редиректит на канонический.
    return `/catalog/${product.slug}`;
  }
  return `/catalog/${categorySlug}/${product.slug}`;
}

/**
 * Канонический URL товара: /catalog/<category-slug>/<product-slug>.
 *
 * После перехода категорий на relations (`product.categoryPage`) поле
 * `product.category.code` уже содержит slug категории (например, "divany").
 * Маппинг через filterConfig больше не нужен — используем slug напрямую.
 *
 * Fallback: если у товара нет категории — возвращаем `/catalog/<product.slug>`,
 * сервер 308-редиректит это на каноническую форму в [category]/page.tsx.
 */

interface ProductLike {
  slug?: string;
  category?: { code?: string; name?: string } | null;
}

export function getProductUrl(product: ProductLike): string {
  if (!product?.slug) return "/catalog";
  const categorySlug = product.category?.code;
  if (!categorySlug) return `/catalog/${product.slug}`;
  return `/catalog/${categorySlug}/${product.slug}`;
}

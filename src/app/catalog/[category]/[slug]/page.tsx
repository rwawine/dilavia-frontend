import { buildProductDescription, resolveProductSeo } from "@/lib/product-seo";
import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import CatalogClientV2 from "../../CatalogClientV2";
import ProductDetail from "../../[productId]/ProductDetail";
import {
  getProductsByCategorySlug,
  fetchProductBySlug,
  fetchProducts,
} from "@/entities/product";
import {
  filterProducts,
  calculateCategoryStats,
  calculatePriceBounds,
} from "@/features/catalog/lib/catalogUtils";
import { getFilterStateFromParams } from "@/lib/catalog/page-helpers";
import {
  generateBreadcrumbSchema,
  generateProductStructuredData,
} from "@/lib/seo/schemas";
import { getProductReviewSummary } from "@/services/reviews";
import { generatePageMetadata } from "@/lib/metadata";
import { seoFromCms } from "@/shared/lib/seo/fromCms";
import { CATEGORY_SEO_OVERRIDES, applySeoOverride } from "@/config/category-seo-overrides";
import { CategoryExtraSections } from "@/widgets/category-extra/CategoryExtraSections";
import {
  fetchCategoryPageBySlug,
  fetchCategoryPageByPath,
  fetchCategoryPages,
} from "@/services/categoryPage";
import { blocksToPlainText } from "@/services/strapi/blocks";
import { RichTextRenderer } from "@/shared/ui/RichTextRenderer";
import { APP_CONFIG } from "@/config/app.config";
import { JsonLd } from "@/shared/seo/JsonLd";
import { Container } from "@/shared/ui/Container";
import { FeaturedProducts } from "@/widgets/featured-products/FeaturedProducts";
import { RelatedCategories } from "@/widgets/related-categories/RelatedCategories";
import { SubcategoryGrid } from "@/widgets/subcategory-grid/SubcategoryGrid";
import { TopicLanding } from "@/features/catalog-topics/TopicLanding";
import { TopicChips } from "@/features/catalog-topics/TopicChips";
import { getTopicItems } from "@/features/catalog-topics/data";
import { TOPICS, MIN_TOPIC_ITEMS, findTopic } from "@/features/catalog-topics/topics";


// ISR: товарные страницы пре-рендерятся статически и переобновляются раз в час.
// On-demand revalidation триггерится lifecycle-хуками Strapi (product.update).
export const revalidate = 3600;

/**
 * Пути для статической генерации:
 *   - все товары  → /catalog/<category.code>/<product.slug>  (статика, ISR)
 *   - подкатегории → /catalog/<parent.slug>/<subcat.slug>     (рендерятся динамически,
 *     т.к. ветка подкатегории читает searchParams для фильтров — bail-out на dynamic)
 * dynamicParams (по умолчанию true) → не перечисленные slug'и рендерятся on-demand.
 */
export async function generateStaticParams(): Promise<
  Array<{ category: string; slug: string }>
> {
  try {
    const [products, categoryPages] = await Promise.all([
      fetchProducts(),
      fetchCategoryPages(),
    ]);

    const productParams = products
      .filter((p) => !!p.slug && !!p.category?.code)
      .map((p) => ({ category: p.category!.code as string, slug: p.slug }));

    const subcategoryParams = categoryPages
      .filter((cp) => !!cp.parent?.slug && !!cp.slug)
      .map((cp) => ({ category: cp.parent!.slug as string, slug: cp.slug }));

    const topicParams = TOPICS.map((t) => ({ category: t.category, slug: t.key }));

    return [...productParams, ...subcategoryParams, ...topicParams];
  } catch (error) {
    console.error("[generateStaticParams] catalog slug failed:", error);
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;

  // 1) Подкатегория из CMS?
  const subcategoryPage = await fetchCategoryPageByPath([category, slug]);
  if (subcategoryPage) {
    // Правки заголовка/описания из кода перебивают CMS (см. config/category-seo-overrides.ts).
    const seo = applySeoOverride(`${category}/${slug}`, subcategoryPage.seo);
    return seoFromCms(
      seo,
      `/catalog/${category}/${slug}`,
      {
        title: seo?.metaTitle ?? `${subcategoryPage.h1} | Dilavia`,
        description:
          seo?.metaDescription ??
          subcategoryPage.shortDescription ??
          undefined,
      },
    );
  }

  // 2) Подборка (/catalog/<категория>/<тема>)
  const topic = findTopic(category, slug);
  if (topic) {
    return seoFromCms(null, `/catalog/${topic.category}/${topic.key}`, {
      title: topic.metaTitle,
      description: topic.metaDescription,
    });
  }

  // 3) Иначе — товар.
  const product = await fetchProductBySlug(slug);
  if (product) {
    return seoFromCms(resolveProductSeo(product) ?? null, `/catalog/${category}/${slug}`, {
      title: `${product.name} — купить в Минске | Dilavia`,
      description: buildProductDescription(product),
      ogImageUrl: product.images?.[0],
      ogType: "website",
    });
  }

  return {};
}

export default async function SlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string; slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { category: categorySlug, slug } = await params;

  // ── ВАРИАНТ 1: подкатегория из CMS ─────────────────────────────
  const subcategoryPage = await fetchCategoryPageByPath([categorySlug, slug]);

  if (subcategoryPage) {
    // searchParams читаем ТОЛЬКО здесь (ветка листинга подкатегории с фильтрами).
    // Это держит ветку товара (ниже) свободной от динамических API → товарные
    // страницы статически пре-рендерятся (ISR). Перенос await сюда — суть фикса.
    const resolvedSearchParams = await searchParams;
    const currentFilters = getFilterStateFromParams(resolvedSearchParams);

    // Определяем режим: «чистый» URL (переход по ссылке) vs. URL с фильтрами
    // (пользователь применил фильтр из панели или уточнил параметры).
    const hasActiveFilters = !!(  
      resolvedSearchParams.minPrice ||
      resolvedSearchParams.maxPrice ||
      resolvedSearchParams.subcategory
    );

    // Товары родительской категории — СЕРВЕРНАЯ фильтрация по relation slug.
    const parentSlug = subcategoryPage.parent?.slug ?? categorySlug;
    const productsInParent = await getProductsByCategorySlug(parentSlug);

    // В режиме фильтрации показываем все товары родителя и фильтруем через currentFilters.
    // В режиме навигации (clean URL) показываем только товары этой подкатегории.
    const baseProducts = hasActiveFilters
      ? productsInParent
      : productsInParent.filter((p) => p.subcategory?.code === slug);

    const preFiltered = productsInParent.filter(
      (p) => p.subcategory?.code === slug,
    );

    const filtersForRender = hasActiveFilters
      ? currentFilters
      : { ...currentFilters, subcategory: [slug] };

    const sortedProducts = filterProducts(baseProducts, hasActiveFilters ? currentFilters : { ...currentFilters, subcategory: [slug] });
    const categoryStats = calculateCategoryStats(productsInParent);
    const priceBounds = calculatePriceBounds(productsInParent);
    void filtersForRender;

    const initialSort =
      currentFilters.sortBy === "cheap" ||
      currentFilters.sortBy === "expensive" ||
      currentFilters.sortBy === "new"
        ? currentFilters.sortBy
        : "new";

    const cmsFaq =
      subcategoryPage.faq?.map((f) => ({
        question: f.question,
        answer: blocksToPlainText(f.answer),
      })) ?? [];
    const override = CATEGORY_SEO_OVERRIDES[`${categorySlug}/${slug}`];
    const faq = cmsFaq.length > 0 ? cmsFaq : (override?.faq ?? []);

    const parentTitle = subcategoryPage.parent?.title ?? "Каталог";

    const breadcrumbsItems = [
      { name: "Главная", item: "/" },
      { name: "Каталог", item: "/catalog" },
      { name: parentTitle, item: `/catalog/${parentSlug}` },
      {
        name: subcategoryPage.title,
        item: `/catalog/${categorySlug}/${slug}`,
      },
    ];
    const breadcrumbSchema = generateBreadcrumbSchema(breadcrumbsItems);

    // Подкатегория без товаров: НЕ показываем фильтр/сетку. Раньше фильтр
    // строился по товарам родителя → «Товаров нет», но фильтр висит. Вместо
    // этого — аккуратный empty-state с возвратом в родительскую категорию.
    if (preFiltered.length === 0) {
      return (
        <>
          <JsonLd data={breadcrumbSchema} />
          <Container style={{ paddingBlock: "32px", minHeight: "40vh" }}>
            <h1 style={{ fontSize: "clamp(1.5rem, 3vw, 2rem)", margin: "0 0 12px" }}>
              {subcategoryPage.h1}
            </h1>
            {subcategoryPage.shortDescription ? (
              <p style={{ color: "#6b7280", margin: "0 0 16px" }}>
                {subcategoryPage.shortDescription}
              </p>
            ) : null}
            <p style={{ margin: "0 0 20px" }}>
              В этой подкатегории пока нет товаров.
            </p>
            <Link href={`/catalog/${parentSlug}`} style={{ fontWeight: 600 }}>
              ← Все товары: {parentTitle}
            </Link>
          </Container>
          <RelatedCategories categories={subcategoryPage.relatedCategories} />
        </>
      );
    }

    const collectionSchema = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: subcategoryPage.h1,
      description: subcategoryPage.shortDescription ?? undefined,
      url: `${APP_CONFIG.baseUrl}/catalog/${categorySlug}/${slug}`,
      mainEntity: {
        "@type": "ItemList",
        itemListElement: sortedProducts.slice(0, 50).map((p, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `${APP_CONFIG.baseUrl}/catalog/${categorySlug}/${p.slug}`,
          name: p.name,
        })),
      },
    };

    const faqSchema = faq.length
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }
      : null;

    return (
      <>
        <JsonLd data={collectionSchema} />
        <JsonLd data={breadcrumbSchema} />
        {faqSchema ? <JsonLd data={faqSchema} /> : null}
        <CatalogClientV2
          initialProducts={productsInParent.length > 0 ? productsInParent : preFiltered}
          filteredProducts={sortedProducts}
          currentFilters={currentFilters}
          initialSort={initialSort}
          categoryName={parentTitle}
          subcategoryName={subcategoryPage.title}
          categoryStats={categoryStats}
          priceBounds={priceBounds}
          priority={true}
          pageTitle={subcategoryPage.h1}
          pageDescription={subcategoryPage.shortDescription ?? undefined}
          topContent={
            hasActiveFilters ? (
              <>
                <SubcategoryGrid
                  parentSlug={parentSlug}
                  items={categoryStats.flatMap(c => c.subcategories).map(s => ({
                    slug: s.code,
                    title: s.name,
                  }))}
                  counts={Object.fromEntries(
                    categoryStats.flatMap(c => c.subcategories.map(s => [s.code, s.count]))
                  )}
                />
                <FeaturedProducts products={subcategoryPage.featuredProducts} />
              </>
            ) : (
              <>
                {categorySlug === "divany" || categorySlug === "krovati" ? (
                  <TopicChips
                    category={categorySlug}
                    activeHref={`/catalog/${categorySlug}/${slug}`}
                  />
                ) : null}
                <FeaturedProducts products={subcategoryPage.featuredProducts} />
              </>
            )
          }
          outroContent={
            subcategoryPage.seoText || override?.extraSections ? (
              <>
                {subcategoryPage.seoText ? (
                  <RichTextRenderer content={subcategoryPage.seoText} />
                ) : null}
                <CategoryExtraSections sections={override?.extraSections} />
              </>
            ) : undefined
          }
          faq={faq}
          breadcrumbs={[
            { label: "Главная", href: "/" },
            { label: "Каталог", href: "/catalog" },
            { label: parentTitle, href: `/catalog/${parentSlug}` },
            {
              label: subcategoryPage.title,
              href: `/catalog/${categorySlug}/${slug}`,
            },
          ]}
          hideCategoryFilter
          forceShowSubcategories={hasActiveFilters}
          resetPath={`/catalog/${parentSlug}`}
        />
        <RelatedCategories categories={subcategoryPage.relatedCategories} />
      </>
    );
  }

  // ── ВАРИАНТ 1б: подборка диванов под поисковый запрос ───────────
  const topic = findTopic(categorySlug, slug);
  if (topic) {
    const [sofas, products] = await Promise.all([
      getTopicItems(topic),
      getProductsByCategorySlug(topic.category),
    ]);
    // Пустая/слишком маленькая подборка — не плодим тонкие страницы.
    if (sofas.length < MIN_TOPIC_ITEMS) notFound();
    return <TopicLanding topic={topic} sofas={sofas} products={products} />;
  }

  // ── ВАРИАНТ 2: товар ──────────────────────────────────────────
  // Проверяем что родительская категория (categorySlug) существует в CMS,
  // иначе 404 — чтобы не плодить мусорные URL.
  const parentPage = await fetchCategoryPageBySlug(categorySlug);
  if (!parentPage) {
    // Тот же slug категории в другом регистре (/catalog/Pufiki/x ↔ /catalog/pufiki/x)
    // — 308 на каноническую запись из CMS, чтобы проиндексированные URL не 404-лись.
    const allCategories = await fetchCategoryPages();
    const sameSlugOtherCase = allCategories.find(
      (c) => !c.parent?.slug && c.slug.toLowerCase() === categorySlug.toLowerCase(),
    );
    if (sameSlugOtherCase && sameSlugOtherCase.slug !== categorySlug) {
      permanentRedirect(`/catalog/${sameSlugOtherCase.slug}/${slug}`);
    }
    notFound();
  }

  const product = await fetchProductBySlug(slug);
  if (!product) {
    notFound();
  }

  // Товар существует только по каноническому пути /catalog/<его категория>/<slug>.
  // Любая другая комбинация (/catalog/divany/puf-model6 и т.п.) — 308 на каноническую,
  // иначе одна и та же страница отдаётся с 200 и собственным canonical (дубли в Google).
  if (product.category?.code && product.category.code !== categorySlug) {
    permanentRedirect(`/catalog/${product.category.code}/${slug}`);
  }

  // Похожие товары — только из категории текущего товара (серверная фильтрация),
  // без выкачивания всего каталога.
  const sameCategory = product.category?.code
    ? await getProductsByCategorySlug(product.category.code)
    : [];
  const relatedProducts = sameCategory
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  // Единственный авторитетный Product JSON-LD страницы товара (server-side).
  // Реальные одобренные отзывы из CMS → aggregateRating/review[] (или без них).
  // availability, sku, itemCondition — всё внутри generateProductStructuredData.
  const reviewSummary = await getProductReviewSummary(product.slug);
  const productSchema = generateProductStructuredData(product, reviewSummary);

  // Suppress unused warning — generatePageMetadata helper kept for future use
  void generatePageMetadata;

  return (
    <>
      <JsonLd data={productSchema} />
      <ProductDetail product={product} relatedProducts={relatedProducts} />
    </>
  );
}

import { buildProductDescription } from "@/lib/product-seo";
import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { notFound } from "next/navigation";

import CatalogClientV2 from "../CatalogClientV2";
import {
  Product,
  getProductsByCategorySlug,
  getProductBySlug,
} from "@/entities/product";
import {
  calculateCategoryStats,
  calculatePriceBounds,
  filterProducts,
} from "@/features/catalog/lib/catalogUtils";
import { getFilterStateFromParams } from "@/lib/catalog/page-helpers";
import { generateBreadcrumbSchema } from "@/lib/seo/schemas";
import { generatePageMetadata } from "@/lib/metadata";
import { seoFromCms } from "@/shared/lib/seo/fromCms";
import {
  fetchCategoryPageBySlug,
  fetchCategoryPages,
} from "@/services/categoryPage";
import { permanentRedirect } from "next/navigation";
import { blocksToPlainText } from "@/services/strapi/blocks";
import { RichTextRenderer } from "@/shared/ui/RichTextRenderer";
import { APP_CONFIG } from "@/config/app.config";
import { JsonLd } from "@/shared/seo/JsonLd";
import { CATEGORY_SEO_OVERRIDES, applySeoOverride } from "@/config/category-seo-overrides";
import { CategoryExtraSections } from "@/widgets/category-extra/CategoryExtraSections";
import { Container } from "@/shared/ui/Container";
import { FeaturedProducts } from "@/widgets/featured-products/FeaturedProducts";
import { TopicChips } from "@/features/catalog-topics/TopicChips";
import { RelatedCategories } from "@/widgets/related-categories/RelatedCategories";
import { SubcategoryGrid } from "@/widgets/subcategory-grid/SubcategoryGrid";

async function getCategoryProducts(slug: string): Promise<Product[]> {
  try {
    // СЕРВЕРНАЯ фильтрация по relation slug — без выкачивания всего каталога.
    return await getProductsByCategorySlug(slug);
  } catch (error) {
    console.error("Failed to fetch products for category page:", error);
    return [];
  }
}

// НАМЕРЕННО динамическая (SSR). Страница категории — это листинг, которому
// фильтры/сортировка нужны на сервере (чтение searchParams форсит динамику в
// Next 15). Статикой её можно сделать ТОЛЬКО перенеся фильтрацию на клиент —
// решено НЕ делать: активных корневых категорий ~3–7, динамика дёшева, а ISR
// уже включён там, где это важно (товарные страницы — длинный хвост). Не добавлять
// сюда generateStaticParams/revalidate — без client-рефактора они бесполезны.
/**
 * Generate metadata: prefer CMS category-page.seo; fallback на product (если
 * slug — это товар, а не категория) или generatePageMetadata.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cmsPage = await fetchCategoryPageBySlug(category);

  if (cmsPage) {
    // Правки заголовка/описания из кода перебивают CMS (см. config/category-seo-overrides.ts).
    const seo = applySeoOverride(category, cmsPage.seo);
    return seoFromCms(seo, `/catalog/${category}`, {
      title: seo?.metaTitle ?? `${cmsPage.h1} | Dilavia`,
      description:
        seo?.metaDescription ??
        cmsPage.shortDescription ??
        undefined,
    });
  }

  // Slug мог быть товаром (legacy URL /catalog/<product-slug>)
  const product = await getProductBySlug(category);
  if (product) {
    return generatePageMetadata(
      {
        title: `${product.name} — купить в Минске | Dilavia`,
        description: buildProductDescription(product),
        ogImage: product.images?.[0],
      },
      `/catalog/${category}`,
    );
  }

  return {};
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { category: categorySlug } = await params;
  const resolvedSearchParams = await searchParams;

  // 1) Пытаемся найти категорию в CMS.
  const cmsPage = await fetchCategoryPageBySlug(categorySlug);

  // 2) Если CMS-страницы нет — возможно, это легаси-URL товара
  //    (/catalog/<product-slug>). 308-редиректим на каноническую форму
  //    /catalog/<category-slug>/<product-slug>.
  if (!cmsPage) {
    // Slug в другом регистре (/catalog/pufiki вместо /catalog/Pufiki) — иначе
    // это URL-дубль/soft 404. 308 на каноническую запись из CMS.
    const allCategories = await fetchCategoryPages();
    const sameSlugOtherCase = allCategories.find(
      (c) => !c.parent?.slug && c.slug.toLowerCase() === categorySlug.toLowerCase(),
    );
    if (sameSlugOtherCase && sameSlugOtherCase.slug !== categorySlug) {
      permanentRedirect(`/catalog/${sameSlugOtherCase.slug}`);
    }

    const product = await getProductBySlug(categorySlug);
    if (product) {
      // product.category.code теперь = slug корневой category-page (relation).
      // Каноничный редирект /catalog/<product-slug> → /catalog/<category>/<product-slug>.
      const targetCategorySlug = product.category?.code || "divany";
      permanentRedirect(`/catalog/${targetCategorySlug}/${product.slug}`);
    }
    notFound();
  }

  // 3) CMS-страница найдена. Товары уже отфильтрованы СЕРВЕРОМ по relation slug
  //    (categoryPage/subcategoryPage) — никакого in-memory fuzzy-матчинга.
  const products = await getCategoryProducts(categorySlug);

  // Категория без товаров: НЕ показываем фильтр и «Товары не найдены».
  // Такие категории также скрыты из шапки/обзора (fetchCategoryMenu +
  // fetchCategoryProductCounts) — появятся автоматически после добавления товара.
  if (products.length === 0) {
    const emptyBreadcrumb = generateBreadcrumbSchema([
      { name: "Главная", item: "/" },
      { name: "Каталог", item: "/catalog" },
      { name: cmsPage.title, item: `/catalog/${categorySlug}` },
    ]);
    return (
      <>
        <JsonLd data={emptyBreadcrumb} />
        <Container style={{ paddingBlock: "32px", minHeight: "40vh" }}>
          <h1 style={{ fontSize: "clamp(1.5rem, 3vw, 2rem)", margin: "0 0 12px" }}>
            {cmsPage.h1}
          </h1>
          {cmsPage.shortDescription ? (
            <p style={{ color: "#6b7280", margin: "0 0 16px" }}>
              {cmsPage.shortDescription}
            </p>
          ) : null}
          <p style={{ margin: "0 0 20px" }}>В этой категории пока нет товаров.</p>
          <Link href="/catalog" style={{ fontWeight: 600 }}>
            ← Вернуться в каталог
          </Link>
        </Container>
        <RelatedCategories categories={cmsPage.relatedCategories} />
      </>
    );
  }

  const currentFilters = getFilterStateFromParams(resolvedSearchParams);

  // Доп. клиентские фильтры (цена/подкатегория) применяются внутри набора категории.
  const sortedProducts = filterProducts(products, currentFilters);

  // Статистика и ценовые границы — по набору этой категории.
  const categoryStats = calculateCategoryStats(products);
  const priceBounds = calculatePriceBounds(products);

  // Кол-во товаров по подкатегориям — из УЖЕ посчитанной статистики (без доп. запросов).
  const subCounts: Record<string, number> = {};
  for (const c of categoryStats) {
    for (const s of c.subcategories ?? []) {
      subCounts[s.code] = (subCounts[s.code] ?? 0) + s.count;
    }
  }

  const initialSort =
    currentFilters.sortBy === "cheap" ||
    currentFilters.sortBy === "expensive" ||
    currentFilters.sortBy === "new"
      ? currentFilters.sortBy
      : "new";

  // FAQ из CMS (FAQ-объекты содержат rich-text answer; конвертируем в plain).
  const cmsFaq =
    cmsPage.faq?.map((f) => ({
      question: f.question,
      answer: blocksToPlainText(f.answer),
    })) ?? [];
  // Если в CMS FAQ пуст — берём вопросы-ответы из кода.
  const override = CATEGORY_SEO_OVERRIDES[categorySlug];
  const faq = cmsFaq.length > 0 ? cmsFaq : (override?.faq ?? []);

  // Breadcrumbs
  const breadcrumbsItems = [
    { name: "Главная", item: "/" },
    { name: "Каталог", item: "/catalog" },
    { name: cmsPage.title, item: `/catalog/${categorySlug}` },
  ];
  const breadcrumbSchema = generateBreadcrumbSchema(breadcrumbsItems);

  // ItemList — только товары в этой категории.
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: cmsPage.h1,
    description: cmsPage.shortDescription ?? undefined,
    url: `${APP_CONFIG.baseUrl}/catalog/${categorySlug}`,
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

  // FAQPage schema из CMS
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
        initialProducts={products}
        filteredProducts={sortedProducts}
        currentFilters={currentFilters}
        initialSort={initialSort}
        categoryName={cmsPage.title}
        categoryStats={categoryStats}
        priceBounds={priceBounds}
        priority={true}
        pageTitle={cmsPage.h1}
        pageDescription={cmsPage.shortDescription ?? undefined}
        topContent={
          <>
            <SubcategoryGrid
              parentSlug={categorySlug}
              items={cmsPage.children}
              counts={subCounts}
            />
            {categorySlug === "divany" || categorySlug === "krovati" ? (
              <TopicChips category={categorySlug} />
            ) : null}
            <FeaturedProducts products={cmsPage.featuredProducts} />
          </>
        }
        introContent={undefined}
        outroContent={
          cmsPage.seoText || override?.extraSections ? (
            <>
              {cmsPage.seoText ? <RichTextRenderer content={cmsPage.seoText} /> : null}
              <CategoryExtraSections sections={override?.extraSections} />
            </>
          ) : undefined
        }
        faq={faq}
        breadcrumbs={[
          { label: "Главная", href: "/" },
          { label: "Каталог", href: "/catalog" },
          { label: cmsPage.title, href: `/catalog/${categorySlug}` },
        ]}
        hideCategoryFilter
        forceShowSubcategories
        resetPath={`/catalog/${categorySlug}`}
      />
      <RelatedCategories categories={cmsPage.relatedCategories} />
    </>
  );
}

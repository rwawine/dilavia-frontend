import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";

import CatalogClientV2 from "../../CatalogClientV2";
import ProductDetail from "../../[productId]/ProductDetail";
import {
  Product,
  fetchProducts,
  fetchProductBySlug,
} from "@/entities/product";
import {
  filterProducts,
  calculateCategoryStats,
  calculatePriceBounds,
} from "@/features/catalog/lib/catalogUtils";
import { getFilterStateFromParams } from "@/lib/catalog/page-helpers";
import { generateBreadcrumbSchema } from "@/lib/seo-utils";
import { generatePageMetadata } from "@/lib/metadata";
import { seoFromCms } from "@/shared/lib/seo/fromCms";
import {
  fetchCategoryPageBySlug,
  fetchCategoryPageByPath,
} from "@/services/categoryPage";
import { blocksToPlainText } from "@/services/strapi/blocks";
import { RichTextRenderer } from "@/shared/ui/RichTextRenderer";
import { APP_CONFIG } from "@/config/app.config";

async function getProductsFromApi(): Promise<Product[]> {
  try {
    return await fetchProducts();
  } catch (error) {
    console.error("Failed to fetch products for subcategory page:", error);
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
    return seoFromCms(
      subcategoryPage.seo ?? null,
      `/catalog/${category}/${slug}`,
      {
        title:
          subcategoryPage.seo?.metaTitle ?? `${subcategoryPage.h1} | Dilavia`,
        description:
          subcategoryPage.seo?.metaDescription ??
          subcategoryPage.shortDescription ??
          undefined,
      },
    );
  }

  // 2) Иначе — товар.
  const product = await fetchProductBySlug(slug);
  if (product) {
    return seoFromCms(product.seo ?? null, `/catalog/${category}/${slug}`, {
      title: `${product.name} — купить в Минске | Dilavia`,
      description: `Купить ${product.name.toLowerCase()} в интернет-магазине Dilavia. Цена: ${product.price.current} руб. Доставка по всей Беларуси.`,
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
  const resolvedSearchParams = await searchParams;

  // ── ВАРИАНТ 1: подкатегория из CMS ─────────────────────────────
  const subcategoryPage = await fetchCategoryPageByPath([categorySlug, slug]);

  if (subcategoryPage) {
    const products = await getProductsFromApi();

    const currentFilters = getFilterStateFromParams(resolvedSearchParams);

    // Гибкое сопоставление: ищем продукты, у которых category совпадает с
    // родительской CMS-категорией, И subcategory совпадает с CMS-подкатегорией
    // (по code или name, регистро-нечувствительно).
    const parentTitleLc = (
      subcategoryPage.parent?.title ?? subcategoryPage.title
    ).toLowerCase();
    const parentCodeLc = (
      subcategoryPage.parent?.categoryCode ??
      subcategoryPage.categoryCode ??
      ""
    ).toLowerCase();
    const subTitleLc = subcategoryPage.title.toLowerCase();
    const subCodeLc = (subcategoryPage.subcategoryCode ?? "").toLowerCase();

    const matchCategory = (p: Product) => {
      if (!p.category) return false;
      const c = (p.category.code ?? "").toLowerCase();
      const n = (p.category.name ?? "").toLowerCase();
      return (
        (parentCodeLc && (c === parentCodeLc || n === parentCodeLc)) ||
        c === parentTitleLc ||
        n === parentTitleLc
      );
    };
    const matchSubcategory = (p: Product) => {
      if (!p.subcategory) return false;
      const c = (p.subcategory.code ?? "").toLowerCase();
      const n = (p.subcategory.name ?? "").toLowerCase();
      return (
        (subCodeLc && (c === subCodeLc || n === subCodeLc)) ||
        c === subTitleLc ||
        n === subTitleLc
      );
    };

    const preFiltered = products.filter(
      (p) => matchCategory(p) && matchSubcategory(p),
    );

    const sortedProducts = filterProducts(preFiltered, currentFilters);

    // Статистика и границы цен — только по родительской категории.
    const productsInParent = products.filter(matchCategory);
    const allStats = calculateCategoryStats(products);
    const ownStats = allStats.filter((s) => {
      const c = (s.code ?? "").toLowerCase();
      const n = (s.name ?? "").toLowerCase();
      return (
        (parentCodeLc && (c === parentCodeLc || n === parentCodeLc)) ||
        c === parentTitleLc ||
        n === parentTitleLc
      );
    });
    const categoryStats = ownStats.length > 0 ? ownStats : allStats;
    const priceBounds = calculatePriceBounds(
      productsInParent.length > 0 ? productsInParent : preFiltered,
    );

    const initialSort =
      currentFilters.sortBy === "cheap" ||
      currentFilters.sortBy === "expensive" ||
      currentFilters.sortBy === "new"
        ? currentFilters.sortBy
        : "new";

    const faq =
      subcategoryPage.faq?.map((f) => ({
        question: f.question,
        answer: blocksToPlainText(f.answer),
      })) ?? [];

    const parentTitle = subcategoryPage.parent?.title ?? "Каталог";
    const parentSlug = subcategoryPage.parent?.slug ?? categorySlug;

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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
        {faqSchema ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
          />
        ) : null}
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
          outroContent={
            subcategoryPage.seoText ? (
              <RichTextRenderer content={subcategoryPage.seoText} />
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
          forceShowSubcategories
        />
      </>
    );
  }

  // ── ВАРИАНТ 2: товар ──────────────────────────────────────────
  // Проверяем что родительская категория (categorySlug) существует в CMS,
  // иначе 404 — чтобы не плодить мусорные URL.
  const parentPage = await fetchCategoryPageBySlug(categorySlug);
  if (!parentPage) {
    notFound();
  }

  const product = await fetchProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const products = await getProductsFromApi();
  const relatedProducts = products
    .filter(
      (p) => p.id !== product.id && p.category?.code === product.category?.code,
    )
    .slice(0, 4);

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description:
      product.description || `Мебель ${product.name} от производителя Dilavia`,
    image: product.images?.[0] || `${APP_CONFIG.baseUrl}/images/logo.svg`,
    brand: { "@type": "Brand", name: "Dilavia" },
    sku: product.slug,
    offers: {
      "@type": "Offer",
      url: `${APP_CONFIG.baseUrl}/catalog/${categorySlug}/${slug}`,
      priceCurrency: "BYN",
      price: product.price.current,
      availability: "https://schema.org/InStock",
      seller: { "@type": "Organization", name: "Dilavia" },
    },
  };

  // Suppress unused warning — generatePageMetadata helper kept for future use
  void generatePageMetadata;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <ProductDetail product={product} relatedProducts={relatedProducts} />
    </>
  );
}

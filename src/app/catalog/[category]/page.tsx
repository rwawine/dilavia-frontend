import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";

import CatalogClientV2 from "../CatalogClientV2";
import { Product, getProducts, getProductBySlug } from "@/entities/product";
import {
  calculateCategoryStats,
  calculatePriceBounds,
  filterProducts,
} from "@/features/catalog/lib/catalogUtils";
import { getFilterStateFromParams } from "@/lib/catalog/page-helpers";
import { generateBreadcrumbSchema } from "@/lib/seo-utils";
import { generatePageMetadata } from "@/lib/metadata";
import { seoFromCms } from "@/shared/lib/seo/fromCms";
import {
  fetchCategoryPageBySlug,
  fetchRootCategoryPages,
} from "@/services/categoryPage";
import { permanentRedirect } from "next/navigation";
import { blocksToPlainText } from "@/services/strapi/blocks";
import { RichTextRenderer } from "@/shared/ui/RichTextRenderer";
import { APP_CONFIG } from "@/config/app.config";

async function getProductsFromApi(): Promise<Product[]> {
  try {
    return await getProducts();
  } catch (error) {
    console.error("Failed to fetch products for category page:", error);
    return [];
  }
}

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
    return seoFromCms(cmsPage.seo ?? null, `/catalog/${category}`, {
      title: cmsPage.seo?.metaTitle ?? `${cmsPage.h1} | Dilavia`,
      description:
        cmsPage.seo?.metaDescription ??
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
        description: `Купить ${product.name.toLowerCase()} в интернет-магазине Dilavia. Цена: ${product.price.current} руб. Доставка по всей Беларуси.`,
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
    const product = await getProductBySlug(categorySlug);
    if (product) {
      // Ищем category-page, чей categoryCode/title матчится с категорией товара.
      const allRoots = await fetchRootCategoryPages();
      const productCatCode = (product.category?.code ?? "").toLowerCase();
      const productCatName = (product.category?.name ?? "").toLowerCase();
      const matchingRoot = allRoots.find((cp) => {
        const cc = (cp.categoryCode ?? "").toLowerCase();
        const ct = cp.title.toLowerCase();
        return (
          (cc && (cc === productCatCode || cc === productCatName)) ||
          ct === productCatCode ||
          ct === productCatName
        );
      });
      const targetCategorySlug = matchingRoot?.slug ?? allRoots[0]?.slug ?? "divany";
      permanentRedirect(`/catalog/${targetCategorySlug}/${product.slug}`);
    }
    notFound();
  }

  // 3) CMS-страница найдена — рендерим категорию.
  const products = await getProductsFromApi();
  const currentFilters = getFilterStateFromParams(resolvedSearchParams);

  // Гибкое сопоставление CMS ↔ продукт: пробуем код, имя, и поле title CMS.
  // Это спасает от расхождений (продукты в Strapi могут иметь code="sofa",
  // CMS — categoryCode="Диван", или наоборот).
  const wantedCode = (cmsPage.categoryCode ?? "").toLowerCase();
  const wantedTitle = cmsPage.title.toLowerCase();
  const preFiltered = products.filter((p) => {
    if (!p.category) return false;
    const code = (p.category.code ?? "").toLowerCase();
    const name = (p.category.name ?? "").toLowerCase();
    return (
      (wantedCode && (code === wantedCode || name === wantedCode)) ||
      code === wantedTitle ||
      name === wantedTitle
    );
  });

  // Не передаём currentFilters.category — products уже отфильтрованы.
  const sortedProducts = filterProducts(preFiltered, currentFilters);

  // Статистика и ценовые границы — только по этой категории, чтобы фильтр
  // подкатегорий и слайдер цен не показывали значения из всех товаров сайта.
  const allStats = calculateCategoryStats(products);
  const ownStats = allStats.filter((s) => {
    const codeLc = (s.code ?? "").toLowerCase();
    const nameLc = (s.name ?? "").toLowerCase();
    return (
      (wantedCode && (codeLc === wantedCode || nameLc === wantedCode)) ||
      codeLc === wantedTitle ||
      nameLc === wantedTitle
    );
  });
  const categoryStats = ownStats.length > 0 ? ownStats : allStats;
  const priceBounds = calculatePriceBounds(preFiltered);

  const initialSort =
    currentFilters.sortBy === "cheap" ||
    currentFilters.sortBy === "expensive" ||
    currentFilters.sortBy === "new"
      ? currentFilters.sortBy
      : "new";

  // FAQ из CMS (FAQ-объекты содержат rich-text answer; конвертируем в plain).
  const faq =
    cmsPage.faq?.map((f) => ({
      question: f.question,
      answer: blocksToPlainText(f.answer),
    })) ?? [];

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
        initialProducts={preFiltered}
        filteredProducts={sortedProducts}
        currentFilters={currentFilters}
        initialSort={initialSort}
        categoryName={cmsPage.title}
        categoryStats={categoryStats}
        priceBounds={priceBounds}
        priority={true}
        pageTitle={cmsPage.h1}
        pageDescription={cmsPage.shortDescription ?? undefined}
        introContent={undefined}
        outroContent={
          cmsPage.seoText ? (
            <RichTextRenderer content={cmsPage.seoText} />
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
      />
    </>
  );
}

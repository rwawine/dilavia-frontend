import type { Metadata } from "next";
import React, { Suspense } from "react";
import { fetchCategoryMenu } from "@/services/categoryPage";
import { SubcategoryGrid } from "@/widgets/subcategory-grid/SubcategoryGrid";
import { generatePageMetadata } from "@/lib/metadata";
import { generateBreadcrumbSchema } from "@/lib/seo/schemas";
import { JsonLd } from "@/shared/seo/JsonLd";
import { PageHeader } from "@/shared/ui/PageHeader";
import { ProductShowcaseWidget } from "@/widgets/product-showcase";
import { ProductSliderSkeleton } from "@/shared/ui/Skeleton";
import pageStyles from "./page.module.css";

/**
 * Обзор каталога: список корневых категорий из CMS (fetchCategoryMenu —
 * содержит coverImage, отсортирован по sortOrder, только showInMenu).
 * Это полноценная хаб-страница (а не редирект на первую категорию):
 * краулящийся entrypoint для internal linking + UX «выбрать раздел».
 * Новые категории появляются здесь автоматически (источник — Strapi).
 */
export async function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata(
    {
      title: "Каталог мебели — диваны, кровати, кресла и другое",
      description:
        "Каталог мягкой и корпусной мебели Dilavia: диваны, кровати, кресла, пуфы. Выберите раздел и смотрите модели с ценами и фото.",
    },
    "/catalog",
  );
}

const FALLBACK_SOFAS = {
  title: "Диваны в Минске — прямые и угловые модели",
  description:
    "Большой выбор диванов: прямые, угловые, раскладные диваны-кровати. Изготовление в Беларуси, бесплатная доставка по Минску.",
};
const FALLBACK_BEDS = {
  title: "Кровати в Минске — для спальни и детской",
  description:
    "В интернет-магазине Dilavia.by представлены только тщательно отобранные модели кроватей. Каждая модель из нашего интернет-каталога — это воплощение отличного дизайна.",
};

export default async function CatalogPage() {
  const categories = await fetchCategoryMenu();

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Главная", item: "/" },
    { name: "Каталог", item: "/catalog" },
  ]);

  return (
    <main className={pageStyles.catalogContainer}>
      <JsonLd data={breadcrumbSchema} />
      <PageHeader
        title="Каталог мебели"
        description="Выберите раздел каталога"
        breadcrumbs={[
          { label: "Главная", href: "/" },
          { label: "Каталог", href: "/catalog" },
        ]}
      />
      <SubcategoryGrid
        parentSlug=""
        items={categories}
        title="Категории"
        ctaLabel="Смотреть"
      />

      {/* Популярные товары: Диваны */}
      <Suspense fallback={<ProductSliderSkeleton count={4} />}>
        <ProductShowcaseWidget
          category={["divany"]}
          title={FALLBACK_SOFAS.title}
          description={FALLBACK_SOFAS.description}
          titleTag="h2"
          priority={true}
        />
      </Suspense>

      {/* Популярные товары: Кровати */}
      <Suspense fallback={<ProductSliderSkeleton count={4} />}>
        <ProductShowcaseWidget
          category={["krovati"]}
          minRating={0}
          title={FALLBACK_BEDS.title}
          description={FALLBACK_BEDS.description}
          titleTag="h2"
        />
      </Suspense>
    </main>
  );
}

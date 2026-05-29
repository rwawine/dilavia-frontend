"use client";
import React from "react";
import { Product } from "@/entities/product";
import { FilterState, CategoryData } from "@/types/catalog";
import { CatalogFilters, CatalogSort, FilterToggle } from "@/features/catalog";
import { useCatalogLogic } from "@/features/catalog/hooks/useCatalogLogic";
import { ProductGrid } from "./ProductGrid";
import { CatalogFaq } from "./CatalogFaq";
import { PageHeader } from "@/shared/ui/PageHeader";
import { trackViewItemList } from "@/lib/analytics/ecommerce";
import styles from "./page.module.css";

interface FaqItem {
  question: string;
  answer: string;
}

interface BreadcrumbItem {
  label: string;
  href: string;
}

interface CatalogClientV2Props {
  initialProducts: Product[];
  filteredProducts: Product[];
  currentFilters: FilterState;
  initialSort: "new" | "cheap" | "expensive";
  categoryName?: string;
  subcategoryName?: string;
  categoryStats: CategoryData[];
  priceBounds: [number, number];
  priority?: boolean;
  faq?: FaqItem[];
  /** Кастомные breadcrumbs (главная и категория добавляются автоматически если не задано). */
  breadcrumbs?: BreadcrumbItem[];
  /** Произвольный SEO-блок над листингом (для CMS-driven описания категории). */
  introContent?: React.ReactNode;
  /** Произвольный SEO-текст под листингом. */
  outroContent?: React.ReactNode;
  /** Контент сразу под заголовком (например, подкатегории) */
  topContent?: React.ReactNode;
  /** Заголовок H1, если нужно переопределить дефолтную сборку из categoryName. */
  pageTitle?: string;
  /** Краткое описание под H1 (showDescription в PageHeader). */
  pageDescription?: string;
  /** Скрыть фильтр «Категории» — на страницах конкретной категории. */
  hideCategoryFilter?: boolean;
  /** Принудительно показать подкатегории даже без выбора категории. */
  forceShowSubcategories?: boolean;
  /** Базовый путь для сброса фильтров (без query-параметров). */
  resetPath?: string;
}

const SORT_OPTIONS = [
  { value: "new", label: "Сначала новые" },
  { value: "cheap", label: "Сначала дешёвые" },
  { value: "expensive", label: "Сначала дорогие" },
];

const DEFAULT_BREADCRUMBS: BreadcrumbItem[] = [
  { label: "Главная", href: "/" },
  { label: "Каталог", href: "/catalog" },
];

/**
 * Клиентская обёртка вокруг каталога: фильтры, сортировка, грид товаров,
 * SEO-блоки и FAQ. Использует useCatalogLogic для синхронизации
 * URL ↔ состояние фильтров.
 */
export default function CatalogClientV2({
  initialProducts,
  filteredProducts,
  currentFilters,
  initialSort,
  categoryName,
  subcategoryName,
  categoryStats,
  priceBounds,
  priority,
  faq,
  breadcrumbs,
  introContent,
  outroContent,
  topContent,
  pageTitle,
  pageDescription,
  hideCategoryFilter,
  forceShowSubcategories,
  resetPath,
}: CatalogClientV2Props) {
  const { state, actions } = useCatalogLogic({
    initialSort,
    currentFilters,
    filteredProducts,
    resetPath: resetPath ?? "/catalog",
  });

  const title =
    pageTitle ?? subcategoryName ?? categoryName ?? "Каталог мебели";

  // GA4 view_item_list — при просмотре листинга. Ключ — название листинга, чтобы
  // не повторять событие на клиентской сортировке/переоткрытии фильтров.
  React.useEffect(() => {
    trackViewItemList(filteredProducts, title);
  }, [title, filteredProducts]);

  return (
    <div className={styles.catalogContainer}>
      <PageHeader
        title={title}
        description={pageDescription}
        breadcrumbs={breadcrumbs ?? DEFAULT_BREADCRUMBS}
      />

      {topContent}

      {introContent ? (
        <div className={styles.seoTextBlock}>{introContent}</div>
      ) : null}

      <div className={styles.sortContainer}>
        <FilterToggle
          onToggle={actions.toggleFilters}
          isOpen={state.filtersOpen}
          activeFiltersCount={state.activeFiltersCount}
        />
        <CatalogSort
          sort={state.sort}
          onSortChange={actions.handleSortChange}
          options={SORT_OPTIONS}
        />
      </div>

      <CatalogFilters
        products={initialProducts}
        initialFilters={currentFilters}
        isOpen={state.filtersOpen}
        categoryStats={categoryStats}
        priceBounds={priceBounds}
        onApply={actions.handleApplyFilters}
        onReset={actions.handleResetFilters}
        onClose={actions.closeFilters}
        hideCategoryFilter={hideCategoryFilter}
        forceShowSubcategories={forceShowSubcategories}
      />

      <div className={styles.catalogContent}>
        <ProductGrid
          products={state.sortedProducts}
          priority={priority}
          onResetFilters={actions.handleResetFilters}
        />
      </div>

      {outroContent ? (
        <div className={styles.seoTextBlock}>{outroContent}</div>
      ) : null}

      {faq && faq.length > 0 ? <CatalogFaq faq={faq} /> : null}
    </div>
  );
}

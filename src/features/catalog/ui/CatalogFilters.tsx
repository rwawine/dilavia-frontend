"use client";

import React, { useState } from "react";
import { Product } from "@/entities/product";
import { FilterState, CategoryData } from "@/types/catalog";
import styles from "./CatalogFilters.module.css";
import { Button } from "@/shared/ui/Button";
import { Select } from "@/shared/ui";
import { useCatalogFilters } from "../hooks";
import { FilterSection } from "./filters/FilterSection";
import { PriceFilter } from "./filters/PriceFilter";

interface CatalogFiltersProps {
  products: Product[];
  initialFilters: FilterState;
  isOpen: boolean;
  categoryStats: CategoryData[];
  priceBounds: [number, number];
  onApply: (filters: FilterState) => void;
  onReset: () => void;
  onClose: () => void;
  /** Скрыть секцию «Категории» — на странице конкретной категории каталога. */
  hideCategoryFilter?: boolean;
  /** Принудительно показать секцию «Подкатегории» (даже если категория не выбрана). */
  forceShowSubcategories?: boolean;
}

const ClearIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M18 6L6 18M6 6L18 18"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function CatalogFilters({
  products,
  initialFilters,
  isOpen,
  categoryStats,
  priceBounds,
  onApply,
  onReset,
  onClose,
  hideCategoryFilter = false,
  forceShowSubcategories = false,
}: CatalogFiltersProps) {
  const [openSections, setOpenSections] = useState<string[]>([
    "price",
    "subcategory",
    "category",
  ]);

  const {
    filters,
    priceRange,
    categories,
    priceRangeData,
    filteredCount,
    handleCategoryChange,
    handleSubcategoryChange,
    handlePriceInput,
    handlePriceSlider,
    handleApply,
    handleReset,
  } = useCatalogFilters({
    products,
    initialFilters,
    isOpen,
    categoryStats,
    priceBounds,
    onApply,
    onReset,
    onClose,
  });

  const toggleSection = (section: string) => {
    setOpenSections((prev) =>
      prev.includes(section)
        ? prev.filter((s) => s !== section)
        : [...prev, section],
    );
  };

  const selectedCategoryData = categories.filter((cat: CategoryData) =>
    (filters.category || []).includes(cat.code),
  );

  // На странице категории (hideCategoryFilter=true) показываем подкатегории
  // ВСЕХ переданных в categoryStats категорий — родительская страница уже
  // сузила список до одной. forceShowSubcategories — для случая когда нет
  // выбора категории, но мы всё равно хотим показать подкатегории.
  const subcategorySourceCats = forceShowSubcategories
    ? categories
    : selectedCategoryData;

  const allSubcategories = subcategorySourceCats.flatMap(
    (cat: CategoryData) => cat.subcategories,
  );
  const showSubcategorySection = allSubcategories.length > 1;

  return (
    <>
      {isOpen && <div className={styles.overlay} onClick={onClose} />}
      <div className={`${styles.drawer} ${isOpen ? styles.drawerOpen : ""}`}>
        <div className={styles.drawerHeader}>
          <h2 className={styles.drawerTitle}>Фильтры</h2>
          <Button.Root
            className={styles.closeButton}
            onClick={onClose}
            variant="neutral"
            mode="ghost"
          >
            <ClearIcon />
          </Button.Root>
        </div>

        <div className={styles.drawerContent}>
          {/* Section: Price */}
          <FilterSection
            title="Цена, BYN"
            isOpen={openSections.includes("price")}
            onToggle={() => toggleSection("price")}
          >
            <PriceFilter
              priceRange={priceRange}
              priceRangeData={priceRangeData}
              onPriceInput={handlePriceInput}
              onPriceSlider={handlePriceSlider}
            />
          </FilterSection>

          {/* Section: Categories — скрывается на странице конкретной категории */}
          {!hideCategoryFilter && (
            <FilterSection
              title="Категории"
              isOpen={openSections.includes("category")}
              onToggle={() => toggleSection("category")}
            >
              <Select
                id="categories-filter"
                multiple
                placeholder="Выберите категории"
                options={categories.map((c) => ({
                  value: c.code,
                  label: `${c.name} (${c.count})`,
                }))}
                value={filters.category || []}
                onChange={(newSelected: string[]) => {
                  const current = filters.category || [];
                  const toggled =
                    newSelected.find((x) => !current.includes(x)) ||
                    current.find((x) => !newSelected.includes(x));
                  if (toggled) handleCategoryChange(toggled);
                }}
              />
            </FilterSection>
          )}

          {/* Section: Subcategories */}
          {showSubcategorySection && (
            <FilterSection
              title="Подкатегории"
              isOpen={openSections.includes("subcategory")}
              onToggle={() => toggleSection("subcategory")}
            >
              <Select
                id="subcategories-filter"
                multiple
                placeholder="Выберите подкатегории"
                options={allSubcategories.map((s) => ({
                  value: s.code,
                  label: `${s.name} (${s.count})`,
                }))}
                value={filters.subcategory || []}
                onChange={(newSelected: string[]) => {
                  const current = filters.subcategory || [];
                  const toggled =
                    newSelected.find((x) => !current.includes(x)) ||
                    current.find((x) => !newSelected.includes(x));
                  if (toggled) handleSubcategoryChange(toggled);
                }}
              />
            </FilterSection>
          )}
        </div>

        <div className={styles.drawerFooter}>
          <Button.Root
            onClick={handleApply}
            variant="primary"
            mode="filled"
            className="w-full"
          >
            Показать {filteredCount}{" "}
            {filteredCount === 1
              ? "товар"
              : filteredCount < 5
                ? "товара"
                : "товаров"}
          </Button.Root>
          <Button.Root
            onClick={handleReset}
            variant="neutral"
            mode="ghost"
            className="w-full"
          >
            <ClearIcon />
            <span>Сбросить фильтры</span>
          </Button.Root>
        </div>
      </div>
    </>
  );
}

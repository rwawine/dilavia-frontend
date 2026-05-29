import React from "react";
import { Select } from "@/shared/ui/Select/Select";
import { Dropdown } from "@/shared/ui/Dropdown/Dropdown";
import styles from "./CatalogSort.module.css";

interface SortOption {
  value: string;
  label: string;
}

interface CatalogSortProps {
  sort: string;
  onSortChange: (value: string) => void;
  options: SortOption[];
}

export const CatalogSort = ({
  sort,
  onSortChange,
  options,
}: CatalogSortProps) => {
  return (
    <div className={styles.sortRow}>
      <span className={`${styles.sortLabel} ${styles.sortDesktop}`}>
        Отсортировать товары:
      </span>
      <div className={styles.sortDesktop}>
        <Dropdown
          id="catalog-sort-desktop"
          value={sort}
          onChange={onSortChange}
          options={options}
          placeholder="по новизне"
          className={styles.sortDropdown}
        />
      </div>
      <div className={styles.sortMobile}>
        <Select
          id="catalog-sort-mobile"
          value={sort}
          onChange={onSortChange}
          options={options}
          placeholder="Сортировка"
          className={styles.sortMobileSelect}
        />
      </div>
    </div>
  );
};

import React from "react";
import { Select, Dropdown } from "@/shared/ui";
import { RiArrowDownSLine } from "@remixicon/react";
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
  const selectedOption = options.find((opt) => opt.value === sort);

  return (
    <div className={styles.sortRow}>
      <span className={`${styles.sortLabel} ${styles.sortDesktop}`}>
        Отсортировать товары:
      </span>
      <div className={styles.sortDesktop}>
        <Dropdown.Root>
          <Dropdown.Trigger asChild>
            <button className="flex h-10 items-center justify-between gap-2.5 rounded-lg border border-stroke-soft-200 bg-bg-white-0 px-3.5 py-2 text-paragraph-sm text-text-strong-950 shadow-regular-xs transition duration-200 ease-out hover:bg-bg-weak-50 focus:outline-none focus:ring-1 focus:ring-stroke-strong-950 min-w-[200px] text-left">
              <span>{selectedOption ? selectedOption.label : "по новизне"}</span>
              <RiArrowDownSLine className="size-4 shrink-0 text-text-sub-600" />
            </button>
          </Dropdown.Trigger>
          <Dropdown.Content align="start" className="w-[200px]">
            {options.map((option) => (
              <Dropdown.Item
                key={option.value}
                onClick={() => onSortChange(option.value)}
                className={sort === option.value ? "bg-bg-weak-50 font-medium" : ""}
              >
                {option.label}
              </Dropdown.Item>
            ))}
          </Dropdown.Content>
        </Dropdown.Root>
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


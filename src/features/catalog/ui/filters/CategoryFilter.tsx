import React from "react";
import { Checkbox } from "@/shared/ui/Checkbox/Checkbox";
import styles from "../CatalogFilters.module.css";

interface CategoryData {
  code: string;
  name: string;
  count: number;
}

interface CategoryFilterProps {
  categories: CategoryData[];
  selectedCategories: string[];
  onChange: (code: string) => void;
}

export const CategoryFilter = ({
  categories,
  selectedCategories,
  onChange,
}: CategoryFilterProps) => {
  return (
    <div className={styles.checkboxList}>
      {categories.map((category) => {
        const isChecked = selectedCategories.includes(category.code);
        return (
          <Checkbox
            key={category.code}
            label={
              <div className={styles.checkboxLabelContent}>
                <span className={styles.checkboxText}>{category.name}</span>
                <span className={styles.checkboxCount}>{category.count}</span>
              </div>
            }
            checked={isChecked}
            onCheckedChange={() => onChange(category.code)}
          />
        );
      })}
    </div>
  );
};

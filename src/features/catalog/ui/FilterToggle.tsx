"use client";

import React from "react";
import styles from "./FilterToggle.module.css";
import { Button, Badge } from "@/shared/ui";

interface FilterToggleProps {
  onToggle: () => void;
  isOpen: boolean;
  activeFiltersCount: number;
}

export function FilterToggle({
  onToggle,
  isOpen,
  activeFiltersCount,
}: FilterToggleProps) {
  return (
    <div className={styles.filterToggleWrapper}>
      <Button.Root
        variant={isOpen ? "primary" : "neutral"}
        mode={isOpen ? "filled" : "stroke"}
        onClick={onToggle}
        aria-label="Открыть фильтры"
        className={styles.filterToggle}
      >
        <Button.Icon>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polygon points="22,3 2,3 10,12.46 10,19 14,21 14,12.46" />
          </svg>
        </Button.Icon>
        Фильтры
      </Button.Root>
      {activeFiltersCount > 0 && (
        <Badge.Root variant="filled" color="red" className={styles.filterBadge}>
          {activeFiltersCount}
        </Badge.Root>
      )}
    </div>
  );
}

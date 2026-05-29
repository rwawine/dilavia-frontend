"use client";

import React from "react";
import styles from "./ProductCard.module.css";

/**
 * Bestseller badge component
 * Displays a star icon with "Лидер продаж" text
 */
export function BestsellerBadge(): React.ReactElement {
  return (
    <div className={styles.bestsellerBadge}>
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M12 17.27L18.18 21L16.54 13.97L22 9.24L14.81 8.63L12 2L9.19 8.63L2 9.24L7.46 13.97L5.82 21L12 17.27Z" />
      </svg>
      <span className={styles.bestsellerBadgeText}>Лидер продаж</span>
    </div>
  );
}

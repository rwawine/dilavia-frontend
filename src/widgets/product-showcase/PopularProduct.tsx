"use client";

import React from "react";
import { Product } from "@/entities/product";
import styles from "./PopularProduct.module.css";
import PopularProductSliderSSR from "./PopularProductSliderSSR";
import { usePopularProductStrings } from "@/app/providers/UiStringsProvider";

interface PopularProductProps {
  products: Product[];
  category?: string | string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  title?: string;
  description?: string;
  titleTag?: "h1" | "h2" | "h3";
  priority?: boolean;
}

export default function PopularProduct({
  products,
  category,
  minPrice,
  maxPrice,
  minRating = 4.5,
  title,
  description,
  titleTag = "h2",
  priority,
}: PopularProductProps) {
  const s = usePopularProductStrings();
  const filteredProducts = products.filter((product) => {
    let byCategory = true;
    if (category) {
      // category-проп — это SLUG (напр. "divany"); product.category.code = slug,
      // а name = отображаемое «Диваны». Сравниваем slug со slug, иначе фильтр
      // отсекал ВСЕ товары (slug !== name) → «Нет популярных товаров».
      if (Array.isArray(category)) {
        byCategory = category.includes(product.category?.code || "");
      } else {
        byCategory = product.category?.code === category;
      }
    }
    const byMinPrice =
      minPrice !== undefined ? product.price.current >= minPrice : true;
    const byMaxPrice =
      maxPrice !== undefined ? product.price.current <= maxPrice : true;
    const byRating =
      minRating !== undefined
        ? product.popularity && product.popularity >= minRating
        : true;
    return byCategory && byMinPrice && byMaxPrice && byRating;
  });

  if (filteredProducts.length === 0) {
    const TitleTag = titleTag;
    return (
      <section className={styles.section}>
        <div className={styles.container}>
          <TitleTag className={styles.title}>
            {title || s.popularFallbackTitle}
          </TitleTag>
          <p className={styles.emptyMessage}>{s.emptyMessage}</p>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <PopularProductSliderSSR
          products={filteredProducts}
          title={title}
          description={description}
          titleTag={titleTag}
          priority={priority}
        />
      </div>
    </section>
  );
}

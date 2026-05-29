"use client";

import React from "react";
import { Product } from "@/entities/product";
import { ProductCard } from "@/entities/product";
import styles from "../ProductDetail.module.css";

interface RelatedProductsProps {
  products: Product[];
}

/**
 * Related products grid component
 */
export function RelatedProducts({ products }: RelatedProductsProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <div className={styles.relatedProducts}>
      <h2 className={styles.sectionTitle}>Похожие модели мебели в каталоге</h2>
      <div className={styles.relatedProductsGrid}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product}>
            <ProductCard.Image />
            <ProductCard.Info>
              <ProductCard.Price />
              <ProductCard.Actions />
            </ProductCard.Info>
          </ProductCard>
        ))}
      </div>
    </div>
  );
}

export default RelatedProducts;

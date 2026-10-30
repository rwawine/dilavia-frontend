"use client";
import { ProductCard, type Product } from "@/entities/product";
import catalogStyles from "@/app/catalog/page.module.css";
import styles from "./TopicLanding.module.css";

/** Те же карточки и сетка, что в каталоге (клиентский компонент, как ProductGrid). */
export function TopicGrid({ products }: { products: Product[] }) {
  return (
    <div className={`${catalogStyles.productsGrid} ${styles.gridWrap}`}>
      {products.map((product, idx) => (
        <div key={product.id}>
          <ProductCard product={product} priority={idx < 4}>
            <ProductCard.Image />
            <ProductCard.Info>
              <ProductCard.Price />
              <ProductCard.Actions />
            </ProductCard.Info>
          </ProductCard>
        </div>
      ))}
    </div>
  );
}

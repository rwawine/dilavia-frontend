"use client";
import React from "react";
import { Product } from "@/entities/product";
import { ProductCard } from "@/entities/product";
import { Button } from "@/shared/ui/Button";
import styles from "./page.module.css";

interface ProductGridProps {
    products: Product[];
    priority?: boolean;
    onResetFilters: () => void;
}

export function ProductGrid({ products, priority, onResetFilters }: ProductGridProps) {
    const [visibleCount, setVisibleCount] = React.useState(24);
    const visibleProducts = products.slice(0, visibleCount);
    const hasMore = visibleCount < products.length;

    const handleShowMore = () => {
        setVisibleCount(prev => prev + 24);
    };

    if (products.length === 0) {
        return (
            <div className={styles.noResults}>
                <h3>Товары не найдены</h3>
                <p>Попробуйте изменить параметры фильтрации</p>
                <Button.Root
                    onClick={onResetFilters}
                    className={styles.resetFiltersButton}
                    variant="neutral"
                    mode="stroke"
                >
                    Сбросить фильтры
                </Button.Root>
            </div>
        );
    }

    return (
        <div className={styles.productsSection}>
            <div className={styles.productsGrid}>
                {visibleProducts.map((product, idx) => (
                    <div key={product.id}>
                        <ProductCard
                            product={product}
                            priority={priority && idx < 4}
                        >
                            <ProductCard.Image />
                            <ProductCard.Info>
                                <ProductCard.Price />
                                <ProductCard.Actions />
                            </ProductCard.Info>
                        </ProductCard>
                    </div>
                ))}
            </div>

            {hasMore && (
                <div className={styles.loadMoreContainer}>
                    <Button.Root onClick={handleShowMore} variant="neutral" mode="stroke">
                        Показать ещё
                    </Button.Root>
                </div>
            )}
        </div>
    );
}

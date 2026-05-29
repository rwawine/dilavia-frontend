"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/shared/ui/Button";
import ProductOptions from "./ProductOptions";
import styles from "./ProductCard.module.css";
import NumberFlow from "@number-flow/react";
import { useProductCardContext } from "./ProductCardContext";
import { getProductUrl } from "@/lib/catalog/product-url";

export function ProductCardActions() {
    const { product, pricing, cart } = useProductCardContext();
    const { inCart, cartQuantity, handlers } = cart;
    const { shouldShowOptions, dimensions, selectedDimension, selectedAdditionalOptions, handlers: pricingHandlers } = pricing;

    return (
        <div className={styles.actions} suppressHydrationWarning>
            {shouldShowOptions && (
                <ProductOptions
                    dimensions={dimensions}
                    onDimensionSelect={pricingHandlers.handleDimensionSelect}
                    selectedDimension={selectedDimension}
                    onAdditionalOptionsChange={pricingHandlers.handleAdditionalOptionsChange}
                    selectedAdditionalOptions={selectedAdditionalOptions}
                />
            )}

            {!inCart ? (
                <Button
                    className={styles.addToCartButton}
                    onClick={handlers.handleAddToCart}
                    size="lg"
                    fullWidth
                >
                    В корзину
                </Button>
            ) : (
                <div className={styles.inCartActions}>
                    <Button
                        className={styles.inCartButton}
                        variant="primary"
                        onClick={handlers.navigateToCart}
                        size="lg"
                        fullWidth
                    >
                        В корзине <NumberFlow value={cartQuantity} locales="ru-RU" respectMotionPreference={false} /> шт.
                    </Button>
                    <div className={styles.cartCounter}>
                        <Button
                            className={styles.counterBtn}
                            onClick={handlers.handleDecrease}
                            aria-label="Уменьшить количество"
                            variant="ghost"
                            size="sm"
                        >
                            −
                        </Button>
                        <span className={styles.counterValue}><NumberFlow value={cartQuantity} locales="ru-RU" respectMotionPreference={false} /></span>
                        <Button
                            className={styles.counterBtn}
                            onClick={handlers.handleIncrease}
                            aria-label="Увеличить количество"
                            variant="ghost"
                            size="sm"
                        >
                            +
                        </Button>
                    </div>
                </div>
            )}
            <Link href={getProductUrl(product)} className={styles.detailsLink}>
                Подробнее о товаре
            </Link>
        </div>
    );
}

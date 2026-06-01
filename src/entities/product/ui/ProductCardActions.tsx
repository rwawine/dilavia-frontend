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
                <Button.Root
                    className={`${styles.addToCartButton} w-full`}
                    onClick={handlers.handleAddToCart}
                >
                    В корзину
                </Button.Root>
            ) : (
                <div className={styles.inCartActions}>
                    <Button.Root
                        className={`${styles.inCartButton} w-full gap-1`}
                        variant="primary"
                        mode="filled"
                        onClick={handlers.navigateToCart}
                    >
                        {"В корзине "}
                        <NumberFlow value={cartQuantity} locales="ru-RU" respectMotionPreference={false} />
                        {" шт."}
                    </Button.Root>
                    <div className={styles.cartCounter}>
                        <Button.Root
                            className={styles.counterBtn}
                            onClick={handlers.handleDecrease}
                            aria-label="Уменьшить количество"
                            variant="neutral"
                            mode="ghost"
                            size="none"
                        >
                            −
                        </Button.Root>
                        <span className={styles.counterValue}><NumberFlow value={cartQuantity} locales="ru-RU" respectMotionPreference={false} /></span>
                        <Button.Root
                            className={styles.counterBtn}
                            onClick={handlers.handleIncrease}
                            aria-label="Увеличить количество"
                            variant="neutral"
                            mode="ghost"
                            size="none"
                        >
                            +
                        </Button.Root>
                    </div>
                </div>
            )}
            <Link href={getProductUrl(product)} className={styles.detailsLink}>
                Подробнее о товаре
            </Link>
        </div>
    );
}

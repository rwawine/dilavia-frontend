"use client";

import React from "react";

import styles from "./ProductCard.module.css";
import { useProductCardContext } from "./ProductCardContext";

import NumberFlow from "@number-flow/react";

export function ProductCardPrice() {
    const { pricing } = useProductCardContext();
    const { currentPrice } = pricing;

    return (
        <div itemProp="offers" itemScope itemType="http://schema.org/Offer">
            <meta itemProp="price" content={currentPrice.toString()} />
            <meta itemProp="priceCurrency" content="BYN" />
            <link itemProp="availability" href="http://schema.org/InStock" />
            <div className={styles.price}>
                <span className={styles.currentPrice}>
                    от <NumberFlow value={currentPrice} format={{ style: "decimal", useGrouping: true }} locales="ru-RU" respectMotionPreference={false} /> <span className={styles.currency}>BYN</span>
                </span>
            </div>
        </div>
    );
}

"use client";

import React from "react";

import styles from "./ProductCard.module.css";
import { useProductCardContext } from "./ProductCardContext";

import NumberFlow from "@number-flow/react";

export function ProductCardPrice() {
    const { pricing } = useProductCardContext();
    const { currentPrice } = pricing;

    // Offer-микроразметка вынесена в единый <ProductMicrodata/> (один offers на
    // карточку). Здесь — только визуальная цена, без дублирующего itemProp=offers.
    return (
        <div className={styles.price}>
            <span className={styles.currentPrice}>
                от <NumberFlow value={currentPrice} format={{ style: "decimal", useGrouping: true }} locales="ru-RU" respectMotionPreference={false} /> <span className={styles.currency}>BYN</span>
            </span>
        </div>
    );
}

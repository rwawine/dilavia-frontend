"use client";

import React from "react";
import Link from "next/link";
import styles from "./ProductCard.module.css";
import { useProductCardContext } from "./ProductCardContext";
import { getProductUrl } from "@/lib/catalog/product-url";

export function ProductCardInfo({ children }: { children?: React.ReactNode }) {
    const { product } = useProductCardContext();

    return (
        <div className={styles.cardContent}>
            <h3 className={styles.title}>
                <Link 
                    href={getProductUrl(product)} 
                    itemProp="url"
                    onClick={() => window.scrollTo({ top: 0, left: 0, behavior: "instant" })}
                >
                    {product.name}
                </Link>
            </h3>
            {children}
        </div>
    );
}

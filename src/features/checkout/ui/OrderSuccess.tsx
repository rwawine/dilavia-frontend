"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import styles from "./checkout.module.css";
import { Button } from "@/shared/ui";
import { CartItem } from "@/entities/cart";
import Image from "next/image";
import {
    useCheckoutStrings,
    useCommonStrings,
} from "@/app/providers/UiStringsProvider";

interface OrderSuccessProps {
    orderId: string;
    totalAmount: number;
    items?: CartItem[];
    onReset?: () => void;
}

export function OrderSuccess({
    orderId,
    totalAmount,
    items = [],
    onReset,
}: OrderSuccessProps) {
    const s = useCheckoutStrings();
    const c = useCommonStrings();
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className={styles.successContainer}
        >
            <div className={styles.successTop}>
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 20,
                        delay: 0.2,
                    }}
                    className={styles.successIcon}
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                    >
                        <polyline points="20 6 9 17 4 12" />
                    </svg>
                </motion.div>

                <h1 className={styles.successTitle}>{s.successTitle}</h1>
                <p className={styles.successSubtitle}>{s.successSubtitle}</p>
            </div>

            <div className={styles.successCard}>
                <div className={styles.successDetailRow}>
                    <span>{s.successOrderIdLabel}</span>
                    <strong>#{orderId}</strong>
                </div>
                <div className={styles.successDetailRow}>
                    <span>{s.successTotalLabel}</span>
                    <strong>{totalAmount.toLocaleString("ru-RU")} {c.currency}</strong>
                </div>

                {items.length > 0 && (
                    <div className={styles.successItemsList}>
                        <div className={styles.successItemsTitle}>{s.successItemsTitle}</div>
                        <div className={styles.cartItemsSection}>
                            {items.map((item, idx) => {
                                // Product Item
                                const name = item.product.name;
                                const image = item.product.images?.[0];
                                const price =
                                    item.selectedDimension?.price ||
                                    item.product.price?.current ||
                                    0;
                                const quantity = item.quantity;

                                return (
                                    <div key={idx} className={styles.cartProductRow}>
                                        <div className={styles.cartProductImage}>
                                            {image && (
                                                <Image
                                                    src={image}
                                                    alt={name}
                                                    width={64}
                                                    height={64}
                                                    style={{ objectFit: "cover", borderRadius: "8px" }}
                                                />
                                            )}
                                        </div>
                                        <div className={styles.cartProductInfo}>
                                            <div className={styles.cartProductHeader}>
                                                <span className={styles.cartProductName}>{name}</span>
                                            </div>
                                            <div className={styles.cartProductPriceRow}>
                                                <span className={styles.cartProductPrice}>
                                                    {c.pricePrefix} {price?.toLocaleString("ru-RU")} {c.currency}
                                                </span>
                                            </div>

                                            {item.selectedDimension && (
                                                <div className={styles.cartProductParam}>
                                                    <span>{s.successItemSizeLabel} </span>
                                                    <span className={styles.cartProductValue}>
                                                        {item.selectedDimension.width}{c.unitCm} ×{" "}
                                                        {item.selectedDimension.length}{c.unitCm}
                                                        {item.selectedDimension.height
                                                            ? ` × ${item.selectedDimension.height}${c.unitCm}`
                                                            : ""}
                                                    </span>
                                                </div>
                                            )}

                                            {item.selectedAdditionalOptions &&
                                                item.selectedAdditionalOptions.length > 0 && (
                                                    <div className={styles.cartProductParam}>
                                                        <span>{s.successItemOptionsLabel} </span>
                                                        <span className={styles.cartProductValue}>
                                                            {item.selectedAdditionalOptions
                                                                .map(
                                                                    (opt) =>
                                                                        `${opt.name}${opt.price ? ` (${opt.price} ${c.currency})` : ""
                                                                        }`,
                                                                )
                                                                .join(", ")}
                                                        </span>
                                                    </div>
                                                )}

                                            <div className={styles.cartProductParam}>
                                                <span>{s.successItemQuantityLabel} </span>
                                                <span className={styles.cartProductValue}>
                                                    {quantity} {c.unitPiece}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div className={styles.successDivider} />
                <p className={styles.successMessage}>{s.successCallbackMessage}</p>
            </div>

            <div className={styles.successActions}>
                <Button.Root asChild variant="primary" mode="filled">
                    <Link href="/catalog" onClick={onReset}>{s.successContinueButton}</Link>
                </Button.Root>
                <Button.Root asChild variant="neutral" mode="lighter">
                    <Link href="/" onClick={onReset}>{s.successHomeButton}</Link>
                </Button.Root>
            </div>
        </motion.div>
    );
}

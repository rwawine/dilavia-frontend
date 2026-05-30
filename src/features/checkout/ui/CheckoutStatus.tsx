"use client";
import React from "react";
import styles from "./checkout.module.css";
import { Button } from "@/shared/ui";

interface CheckoutStatusProps {
    type: "success" | "error" | null;
    message: string;
    onRetry: () => void;
}

export function CheckoutStatus({ type, message, onRetry }: CheckoutStatusProps) {
    if (!type) return null;

    return (
        <div className={`${styles.submitStatus} ${styles[type]} `}>
            <span>{message}</span>
            {type === "error" && (
                <Button.Root
                    type="button"
                    variant="neutral"
                    mode="stroke"
                    className={styles.retryButton}
                    onClick={(e) => {
                        e.preventDefault();
                        onRetry();
                    }}
                >
                    Повторить
                </Button.Root>
            )}
        </div>
    );
}

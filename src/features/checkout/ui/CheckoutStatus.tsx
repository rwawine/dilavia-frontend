"use client";
import React from "react";
import styles from "./checkout.module.css";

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
                <button
                    type="button"
                    className={styles.retryButton}
                    onClick={(e) => {
                        e.preventDefault();
                        onRetry();
                    }}
                >
                    Повторить
                </button>
            )}
        </div>
    );
}

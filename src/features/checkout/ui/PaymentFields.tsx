"use client";
import React from "react";
import { Select } from "@/shared/ui";
import styles from "./checkout.module.css";
import { usePaymentMethods } from "@/app/providers/CheckoutSettingsProvider";

interface PaymentFieldsProps {
    value: string;
    loading: boolean;
    onChange: (value: string) => void;
}

export function PaymentFields({ value, loading, onChange }: PaymentFieldsProps) {
    // Способы оплаты — из CMS (checkout-settings). Подписи редактирует админ;
    // внутренние value фиксированы и уходят в заказ как есть.
    const methods = usePaymentMethods();
    const options = methods.map((m) => ({ value: m.value, label: m.label }));

    return (
        <div className={styles.field}>
            <Select
                id="payment"
                label="Способ оплаты"
                value={value}
                onChange={onChange}
                options={options}
                disabled={loading}
            />
        </div>
    );
}

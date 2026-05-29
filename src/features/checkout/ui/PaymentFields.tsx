"use client";
import React from "react";
import { Select } from "@/shared/ui";
import styles from "./checkout.module.css";

interface PaymentFieldsProps {
    value: string;
    loading: boolean;
    onChange: (value: string) => void;
}

export function PaymentFields({ value, loading, onChange }: PaymentFieldsProps) {
    return (
        <div className={styles.field}>
            <Select
                id="payment"
                label="Способ оплаты"
                value={value}
                onChange={onChange}
                options={[
                    { value: "cash", label: "Наличными при получении" },
                    { value: "card", label: "Картой при получении" },
                    { value: "credit", label: "Кредит" },
                    { value: "installment", label: "Рассрочка" },
                ]}
                disabled={loading}
            />
        </div>
    );
}

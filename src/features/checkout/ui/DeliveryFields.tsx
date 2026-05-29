"use client";
import React from "react";
import { Input, Tabs } from "@/shared/ui";
import styles from "./checkout.module.css";
import { useDeliveryMethods } from "@/app/providers/CheckoutSettingsProvider";

interface DeliveryFieldsProps {
    delivery: "courier" | "pickup";
    address: string;
    error?: string;
    loading: boolean;
    onDeliveryChange: (id: string) => void;
    onAddressChange: (value: string) => void;
}

export function DeliveryFields({
    delivery,
    address,
    error,
    loading,
    onDeliveryChange,
    onAddressChange,
}: DeliveryFieldsProps) {
    // Способы доставки — из CMS (checkout-settings): подписи и описания.
    // Требование адреса для courier — бизнес-правило, остаётся в коде.
    const methods = useDeliveryMethods();
    const tabs = methods.map((m) => ({ id: m.value, label: m.label }));
    const activeDescription = methods.find((m) => m.value === delivery)?.description;

    return (
        <>
            <div className={styles.field}>
                <label className={styles.labelOutside}>Способ доставки</label>
                <Tabs
                    tabs={tabs}
                    activeTab={delivery}
                    onTabChange={onDeliveryChange}
                    variant="default"
                    fullWidth
                    renderContent={false}
                />
            </div>

            {delivery === "courier" && (
                <div className={styles.field}>
                    <label htmlFor="address" className={styles.labelOutside}>
                        Адрес <span aria-hidden="true">*</span>
                    </label>
                    <Input.Root hasError={!!error}>
                        <Input.Wrapper>
                            <Input.Input
                                id="address"
                                name="address"
                                value={address}
                                onChange={(e) => onAddressChange(e.target.value)}
                                disabled={loading}
                                required
                                autoComplete="address"
                                aria-invalid={!!error}
                                aria-describedby={error ? "address-error" : undefined}
                            />
                        </Input.Wrapper>
                    </Input.Root>
                    {error && (
                        <span id="address-error" role="alert" className={styles.error}>
                            {error}
                        </span>
                    )}
                </div>
            )}

            {activeDescription ? (
                <div className={styles.deliveryDescription}>{activeDescription}</div>
            ) : null}
        </>
    );
}

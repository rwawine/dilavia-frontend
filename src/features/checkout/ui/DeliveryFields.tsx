"use client";
import React from "react";
import { Input, SegmentedControl } from "@/shared/ui";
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
                <SegmentedControl.Root value={delivery} onValueChange={onDeliveryChange} className="w-full">
                    <SegmentedControl.List>
                        {tabs.map((tab) => (
                            <SegmentedControl.Trigger key={tab.id} value={tab.id}>
                                {tab.label}
                            </SegmentedControl.Trigger>
                        ))}
                    </SegmentedControl.List>
                </SegmentedControl.Root>
            </div>

            {delivery === "courier" && (
                <Input
                    id="address"
                    name="address"
                    label="Адрес"
                    required
                    value={address}
                    onChange={(e) => onAddressChange(e.target.value)}
                    disabled={loading}
                    autoComplete="address"
                    error={error}
                />
            )}

            {activeDescription ? (
                <div className={styles.deliveryDescription}>{activeDescription}</div>
            ) : null}
        </>
    );
}

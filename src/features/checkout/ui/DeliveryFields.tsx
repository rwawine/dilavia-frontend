"use client";
import React from "react";
import { Input, Tabs } from "@/shared/ui";
import styles from "./checkout.module.css";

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
    return (
        <>
            <div className={styles.field}>
                <label className={styles.labelOutside}>Способ доставки</label>
                <Tabs
                    tabs={[
                        { id: "courier", label: "Курьер" },
                        { id: "pickup", label: "Самовывоз" },
                    ]}
                    activeTab={delivery}
                    onTabChange={onDeliveryChange}
                    variant="default"
                    fullWidth
                    renderContent={false}
                />
            </div>

            {delivery === "courier" && (
                <Input
                    id="address"
                    label="Адрес"
                    value={address}
                    onChange={onAddressChange}
                    error={error}
                    disabled={loading}
                    required
                    autoComplete="address"
                />
            )}

            <div className={styles.deliveryDescription}>
                {delivery === "courier"
                    ? "Курьер доставляет вам товар, а вы тщательно осматриваете заказ, после чего производите оплату. Курьер предоставит вам товарный и кассовый чек. Доставка за пределы Минска осуществляется транспортными компаниями, подробные условия уточняйте у наших менеджеров."
                    : "Вы можете самостоятельно забрать заказ из нашего пункта самовывоза. Адрес и время работы уточняйте у менеджера."}
            </div>
        </>
    );
}

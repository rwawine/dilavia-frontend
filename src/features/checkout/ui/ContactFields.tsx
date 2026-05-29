"use client";
import React from "react";
import { Input } from "@/shared/ui";
import styles from "./checkout.module.css";

interface ContactFieldsProps {
    form: {
        name: string;
        phone: string;
        email: string;
    };
    errors: Record<string, string>;
    loading: boolean;
    onPhoneChange: (value: string) => void;
    onFieldChange: (field: string) => (value: string) => void;
}

export function ContactFields({
    form,
    errors,
    loading,
    onPhoneChange,
    onFieldChange,
}: ContactFieldsProps) {
    return (
        <>
            <Input
                id="phone"
                label="Телефон"
                type="tel"
                value={form.phone}
                onChange={onPhoneChange}
                error={errors.phone}
                disabled={loading}
                required
                autoComplete="tel"
                maxLength={13}
                pattern="\+375[0-9]{9}"
            />

            <Input
                id="name"
                label="Имя"
                value={form.name}
                onChange={onFieldChange("name")}
                error={errors.name}
                disabled={loading}
                required
                autoComplete="name"
            />

            <Input
                id="email"
                label="Почта"
                type="email"
                value={form.email}
                onChange={onFieldChange("email")}
                error={errors.email}
                disabled={loading}
                autoComplete="email"
            />

            <div className={styles.infoNote}>
                Оставьте почту, чтобы мы могли продублировать на нее состав заказа
            </div>
        </>
    );
}

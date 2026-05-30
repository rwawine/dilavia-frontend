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
                name="phone"
                type="tel"
                label="Телефон"
                required
                value={form.phone}
                onChange={(e) => onPhoneChange(e.target.value)}
                disabled={loading}
                autoComplete="tel"
                maxLength={13}
                pattern="\+375[0-9]{9}"
                error={errors.phone}
            />

            <Input
                id="name"
                name="name"
                label="Имя"
                required
                value={form.name}
                onChange={(e) => onFieldChange("name")(e.target.value)}
                disabled={loading}
                autoComplete="name"
                error={errors.name}
            />

            <Input
                id="email"
                name="email"
                type="email"
                label="Почта"
                value={form.email}
                onChange={(e) => onFieldChange("email")(e.target.value)}
                disabled={loading}
                autoComplete="email"
                error={errors.email}
            />

            <div className={styles.infoNote}>
                Оставьте почту, чтобы мы могли продублировать на нее состав заказа
            </div>
        </>
    );
}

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
            <div className={styles.field}>
                <label htmlFor="phone" className={styles.labelOutside}>
                    Телефон <span aria-hidden="true">*</span>
                </label>
                <Input.Root hasError={!!errors.phone}>
                    <Input.Wrapper>
                        <Input.Input
                            id="phone"
                            name="phone"
                            type="tel"
                            value={form.phone}
                            onChange={(e) => onPhoneChange(e.target.value)}
                            disabled={loading}
                            required
                            autoComplete="tel"
                            maxLength={13}
                            pattern="\+375[0-9]{9}"
                            aria-invalid={!!errors.phone}
                            aria-describedby={errors.phone ? "phone-error" : undefined}
                        />
                    </Input.Wrapper>
                </Input.Root>
                {errors.phone && (
                    <span id="phone-error" role="alert" className={styles.error}>
                        {errors.phone}
                    </span>
                )}
            </div>

            <div className={styles.field}>
                <label htmlFor="name" className={styles.labelOutside}>
                    Имя <span aria-hidden="true">*</span>
                </label>
                <Input.Root hasError={!!errors.name}>
                    <Input.Wrapper>
                        <Input.Input
                            id="name"
                            name="name"
                            value={form.name}
                            onChange={(e) => onFieldChange("name")(e.target.value)}
                            disabled={loading}
                            required
                            autoComplete="name"
                            aria-invalid={!!errors.name}
                            aria-describedby={errors.name ? "name-error" : undefined}
                        />
                    </Input.Wrapper>
                </Input.Root>
                {errors.name && (
                    <span id="name-error" role="alert" className={styles.error}>
                        {errors.name}
                    </span>
                )}
            </div>

            <div className={styles.field}>
                <label htmlFor="email" className={styles.labelOutside}>
                    Почта
                </label>
                <Input.Root hasError={!!errors.email}>
                    <Input.Wrapper>
                        <Input.Input
                            id="email"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={(e) => onFieldChange("email")(e.target.value)}
                            disabled={loading}
                            autoComplete="email"
                            aria-invalid={!!errors.email}
                            aria-describedby={errors.email ? "email-error" : undefined}
                        />
                    </Input.Wrapper>
                </Input.Root>
                {errors.email && (
                    <span id="email-error" role="alert" className={styles.error}>
                        {errors.email}
                    </span>
                )}
            </div>

            <div className={styles.infoNote}>
                Оставьте почту, чтобы мы могли продублировать на нее состав заказа
            </div>
        </>
    );
}

"use client";

import React, { useState, forwardRef, useImperativeHandle } from "react";
import { useCartStore } from "@/entities/cart";
import styles from "./checkout.module.css";
import { useCheckoutStrings } from "@/app/providers/UiStringsProvider";
import { buildOrderItemsFromCart, submitOrder } from "@/services/orders";

import { ContactFields } from "./ContactFields";
import { DeliveryFields } from "./DeliveryFields";
import { PaymentFields } from "./PaymentFields";
import { CheckoutStatus } from "./CheckoutStatus";

interface CheckoutFormProps {
    onOrderSuccess?: (orderNumber: string) => void;
    onValidationError?: () => void;
}

export const CheckoutForm = forwardRef<HTMLFormElement, CheckoutFormProps>(
    (props, ref) => {
        const { items, totalPrice, discount, totalWithDiscount, promo, promoApplied } =
            useCartStore();
        const s = useCheckoutStrings();
        const [form, setForm] = useState({
            name: "",
            phone: "+375",
            email: "",
            address: "",
            delivery: "courier" as "courier" | "pickup",
            payment: "cash",
        });
        const [errors, setErrors] = useState<Record<string, string>>({});
        const [loading, setLoading] = useState(false);
        const [submitStatus, setSubmitStatus] = useState<{
            type: "success" | "error" | null;
            message: string;
        }>({ type: null, message: "" });

        // Сохраняем ссылку на форму
        const formElement = React.useRef<HTMLFormElement>(null);

        // Ключ идемпотентности на одну попытку оформления (стабилен между
        // ретраями того же сабмита — защита от дабл-сабмита/дабл-клика).
        const idempotencyKeyRef = React.useRef<string>(
            typeof crypto !== "undefined" && crypto.randomUUID
                ? crypto.randomUUID()
                : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        );

        // Экспортируем submitForm наружу
        useImperativeHandle(ref, () => {
            const formObj = formElement.current as HTMLFormElement & {
                submitForm?: () => void;
            };
            if (formObj) {
                formObj.submitForm = () => {
                    const event = new Event("submit", {
                        cancelable: true,
                        bubbles: true,
                    });
                    formObj.dispatchEvent(event);
                };
            }
            return formObj!;
        }, []);

        const validate = () => {
            const errs: Record<string, string> = {};
            if (!/^375\d{9}$/.test(form.phone.replace(/\D/g, "")))
                errs.phone = s.validationPhone;
            if (!form.name.trim()) errs.name = s.validationName;
            if (!/^\S+@\S+\.\S+$/.test(form.email))
                errs.email = s.validationEmail;
            if (form.delivery === "courier" && !form.address.trim())
                errs.address = s.validationAddress;
            return errs;
        };

        const handlePhoneChange = (value: string) => {
            let cleanValue = value;
            if (!cleanValue.startsWith("+375")) cleanValue = "+375";
            cleanValue =
                "+375" + cleanValue.replace(/\D/g, "").replace(/^375/, "").slice(0, 9);
            if (cleanValue.length < 4) cleanValue = "+375";

            setForm({ ...form, phone: cleanValue });

            // Real-time validation
            if (cleanValue.length === 13) {
                setErrors(prev => ({ ...prev, phone: "" }));
            } else if (cleanValue.length > 4) {
                setErrors(prev => ({ ...prev, phone: s.validationPhoneDigits }));
            }

            if (submitStatus.type) {
                setSubmitStatus({ type: null, message: "" });
            }
        };

        const handleFieldChange = (field: string) => (value: string) => {
            setForm({ ...form, [field]: value });

            // Real-time validation for email
            if (field === "email") {
                if (value && !/^\S+@\S+\.\S+$/.test(value)) {
                    setErrors(prev => ({ ...prev, email: s.validationEmailFormat }));
                } else {
                    setErrors(prev => ({ ...prev, email: "" }));
                }
            } else if (value.trim()) {
                setErrors(prev => ({ ...prev, [field]: "" }));
            }

            if (submitStatus.type) {
                setSubmitStatus({ type: null, message: "" });
            }
        };

        const handleSubmit = async (e?: React.FormEvent) => {
            if (e) e.preventDefault();
            const errs = validate();
            setErrors(errs);
            if (Object.keys(errs).length > 0) {
                // Если есть ошибки валидации, уведомляем основной компонент
                if (props.onValidationError) {
                    props.onValidationError();
                }
                return;
            }

            // Если валидация прошла успешно, устанавливаем состояние загрузки
            setLoading(true);
            setSubmitStatus({ type: null, message: "" });

            try {
                const finalTotal = promoApplied ? totalWithDiscount : totalPrice;
                const result = await submitOrder({
                    customerName: form.name,
                    customerPhone: form.phone,
                    customerEmail: form.email,
                    deliveryMethod: form.delivery,
                    deliveryAddress: form.address || undefined,
                    paymentMethod: form.payment as
                        | "cash"
                        | "card"
                        | "credit"
                        | "installment"
                        | "online",
                    items: buildOrderItemsFromCart(items),
                    subtotal: totalPrice,
                    discount: promoApplied ? discount : 0,
                    promocodeUsed: promoApplied ? promo : undefined,
                    totalAmount: finalTotal,
                    source: "website",
                    idempotencyKey: idempotencyKeyRef.current,
                });

                if (result.ok) {
                    setSubmitStatus({
                        type: "success",
                        message: s.submitSuccessMessage,
                    });
                    if (props.onOrderSuccess) {
                        // Прокидываем реальный номер заказа с сервера (orderNumber),
                        // чтобы пользователь увидел и мог сохранить его.
                        props.onOrderSuccess(result.orderNumber);
                    }
                } else {
                    setSubmitStatus({
                        type: "error",
                        message: result.message || s.submitErrorMessage,
                    });
                }
            } catch (error: unknown) {
                console.error("Ошибка отправки заказа:", error);
                setSubmitStatus({
                    type: "error",
                    message: s.submitNetworkErrorMessage,
                });
            } finally {
                setLoading(false);
            }
        };

        return (
            <form
                ref={formElement}
                className={styles.checkoutSection}
                onSubmit={handleSubmit}
                autoComplete="off"
            >
                <h2 className={styles.sectionTitle}>{s.formTitle}</h2>

                <CheckoutStatus
                    type={submitStatus.type}
                    message={submitStatus.message}
                    onRetry={() => handleSubmit()}
                />

                <ContactFields
                    form={form}
                    errors={errors}
                    loading={loading}
                    onPhoneChange={handlePhoneChange}
                    onFieldChange={handleFieldChange}
                />

                <DeliveryFields
                    delivery={form.delivery}
                    address={form.address}
                    error={errors.address}
                    loading={loading}
                    onDeliveryChange={(id) => {
                        setForm((f) => ({ ...f, delivery: id as "courier" | "pickup" }));
                        if (submitStatus.type) {
                            setSubmitStatus({ type: null, message: "" });
                        }
                    }}
                    onAddressChange={handleFieldChange("address")}
                />

                <PaymentFields
                    value={form.payment}
                    loading={loading}
                    onChange={(value) => setForm({ ...form, payment: value })}
                />
            </form>
        );
    },
);

CheckoutForm.displayName = "CheckoutForm";

CheckoutForm.displayName = "CheckoutForm";

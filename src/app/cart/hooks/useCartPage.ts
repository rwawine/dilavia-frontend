/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";
import { useCartStore } from "@/entities/cart";
import type { AdditionalOption } from "@/entities/product";
import type { CartItem } from "@/entities/cart";
import { useCartStrings } from "@/app/providers/UiStringsProvider";

export function useCartPage() {
    const [isMounted, setIsMounted] = useState(false);
    const formRef = useRef<(HTMLFormElement & { submitForm: () => void }) | null>(null);
    const cartStrings = useCartStrings();

    // Use Zustand store
    const store = useCartStore();

    // Destructure state and actions
    const {
        items,
        totalPrice,
        promo,
        promoApplied,
        discount,
        promoError,
        showPromoInput,
        loading,
        orderSubmitted,
        orderId,
        orderItems,
        orderTotal,
        showClearCartDialog,
        totalWithDiscount,
        updateQuantity,
        removeFromCart,
        clearCart,
        setPromo,
        setPromoApplied,
        setPromoError,
        setLoading,
        setOrderSubmitted,
        setShowClearCartDialog,
        togglePromoInput,
        applyPromo,
        resetPromo,
    } = store;

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Перевалидация промокода при изменении суммы корзины
    const prevTotalRef = useRef<number | null>(null);
    
    useEffect(() => {
        if (!isMounted) return; // Ждём гидратации
        
        // Устанавливаем изначальное значение после монтирования
        if (prevTotalRef.current === null) {
            prevTotalRef.current = totalPrice;
            return;
        }

        // Если сумма не изменилась, ничего не делаем
        if (prevTotalRef.current === totalPrice) return;
        
        // Обновляем реф
        prevTotalRef.current = totalPrice;

        // Если промокод не применён, перевалидировать нечего
        if (!promoApplied || !promo) return;

        // Если корзина пуста — мгновенно сбрасываем промокод
        if (items.length === 0) {
            resetPromo();
            return;
        }

        // Debounce: пересчитываем через 500мс после последнего изменения корзины
        const timer = setTimeout(() => {
            applyPromo(promo);
        }, 500);
        
        return () => clearTimeout(timer);
    }, [totalPrice, isMounted, promoApplied, promo, items.length, resetPromo, applyPromo]);

    // Сброс состояния загрузки при изменении формы
    useEffect(() => {
        const handleFormChange = () => {
            if (loading) {
                setLoading(false);
            }
        };
        const form = formRef.current;
        if (form) {
            const inputs = form.querySelectorAll("input, select");
            inputs.forEach((input: Element) => {
                input.addEventListener("change", handleFormChange);
                input.addEventListener("input", handleFormChange);
            });
            return () => {
                inputs.forEach((input: Element) => {
                    input.removeEventListener("change", handleFormChange);
                    input.removeEventListener("input", handleFormChange);
                });
            };
        }
    }, [loading, setLoading]);

    const handleQuantityChange = useCallback((
        productId: string,
        dimensionId: string | undefined,
        newQuantity: number,
        additionalOptions?: AdditionalOption[],
    ) => {
        updateQuantity(productId, newQuantity, dimensionId, additionalOptions);
    }, [updateQuantity]);

    const handleRemoveItem = useCallback((
        productId: string,
        dimensionId: string | undefined,
        additionalOptions?: AdditionalOption[],
    ) => {
        removeFromCart(productId, dimensionId, additionalOptions);
    }, [removeFromCart]);


    const handleClearCart = useCallback(() => {
        setShowClearCartDialog(true);
    }, [setShowClearCartDialog]);

    const confirmClearCart = useCallback(() => {
        clearCart();
        resetPromo();
        setShowClearCartDialog(false);
    }, [clearCart, resetPromo, setShowClearCartDialog]);

    const handlePromoApply = useCallback(async () => {
        if (promoApplied) return;
        const ok = await applyPromo(promo);
        const latest = useCartStore.getState();
        if (ok) {
            const msg =
                latest.discount > 0
                    ? cartStrings.promoToastSuccessWithDiscount
                          .replace("{discount}", String(latest.discount))
                          .replace("{currency}", cartStrings.currency)
                    : cartStrings.promoToastSuccess;
            toast.success(msg);
        } else {
            toast.error(latest.promoError ?? cartStrings.promoToastInvalid);
        }
    }, [promo, promoApplied, applyPromo, cartStrings]);

    const handleCheckout = useCallback(() => {
        if (formRef.current && typeof formRef.current.submitForm === "function") {
            setLoading(true);
            formRef.current.submitForm();
        } else if (formRef.current) {
            formRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
            const phoneInput = formRef.current.querySelector(
                'input[name="phone"]',
            ) as HTMLInputElement;
            if (phoneInput) setTimeout(() => phoneInput.focus(), 400);
        }
    }, [setLoading]);

    const handleValidationError = useCallback(() => {
        setLoading(false);
    }, [setLoading]);

    const handleOrderSuccess = useCallback((orderNumber: string) => {
        // 1. Snapshot current items and totals for the success screen
        const currentItems = [...items];
        const allItems = [...currentItems];

        // Use the current totalWithDiscount directly
        const currentTotal = totalWithDiscount || totalPrice;

        // 2. Set success state via store action.
        // Используем реальный номер заказа с сервера (orderNumber), чтобы
        // пользователь мог сохранить его и сослаться на заказ при обращении.
        setOrderSubmitted(true, currentTotal, allItems, orderNumber);

        // 4. Analytics
        if (typeof window !== "undefined" && window.gtag) {
            window.gtag("event", "conversion", {
                send_to: "AW-17322570356/uHsmCIvMhfAaEPTkhcRA",
            });
        }

        // 5. Visual feedback
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [items, totalWithDiscount, totalPrice, setOrderSubmitted]);

    const cancelPromo = useCallback(() => {
        resetPromo();
        toast(cartStrings.promoToastCancelled);
    }, [resetPromo, cartStrings]);

    // Полный сброс экрана успешного заказа и корзины
    const handleResetOrder = useCallback(() => {
        setOrderSubmitted(false, 0, [], "");
        clearCart();
    }, [setOrderSubmitted, clearCart]);

    // Автоматический сброс экрана успеха через 60 секунд
    useEffect(() => {
        if (!orderSubmitted) return;
        const timer = setTimeout(() => {
            handleResetOrder();
        }, 60_000);
        return () => clearTimeout(timer);
    }, [orderSubmitted, handleResetOrder]);

    return {
        state: {
            isHydrated: isMounted, // Zustand persist handles hydration, but mounting check is good for UI
            loading,
            orderSubmitted,
            orderId,
            orderItems,
            orderTotal,
            showClearCartDialog,
            items: isMounted ? items : [],
            totalItems: isMounted ? store.totalItems : 0,
            totalPrice: isMounted ? totalPrice : 0,
            totalWithDiscount: isMounted ? totalWithDiscount : 0,
            discount,
            promo,
            promoError: promoError || "",
            promoApplied,
            showPromoInput,
        },
        refs: {
            formRef,
        },
        actions: {
            setPromo,
            setShowClearCartDialog,
            handleQuantityChange,
            handleRemoveItem,
            handleClearCart,
            confirmClearCart,
            handlePromoApply,
            handleCheckout,
            handleValidationError,
            handleOrderSuccess,
            togglePromoInput,
            cancelPromo,
            handleResetOrder,
        },
    };
}

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItem, CartState } from "../model/types";
import { Product, Dimension, AdditionalOption } from "@/entities/product";
import { getItemKey, calculateTotal } from "@/hooks/cart/cartUtils";
import { validatePromocode } from "@/services/promocode";
import { trackAddToCart, trackPurchase } from "@/lib/analytics/ecommerce";

interface CartActions {
    addToCart: (
        product: Product,
        quantity?: number,
        dimension?: Dimension,
        additionalOptions?: AdditionalOption[]
    ) => void;
    removeFromCart: (
        productId: string,
        dimensionId?: string,
        additionalOptions?: AdditionalOption[]
    ) => void;
    updateQuantity: (
        productId: string,
        quantity: number,
        dimensionId?: string,
        additionalOptions?: AdditionalOption[]
    ) => void;
    clearCart: () => void;
    setPromo: (promo: string) => void;
    togglePromoInput: () => void;
    setPromoApplied: (
        applied: boolean,
        discount: number,
        totalWithDiscount: number
    ) => void;
    setPromoError: (error: string | null) => void;
    /**
     * Серверная валидация промокода. Источник истины — Strapi.
     * Возвращает true, если промокод применён успешно.
     */
    applyPromo: (code: string) => Promise<boolean>;
    /** Сброс применённого промокода. */
    resetPromo: () => void;
    setLoading: (loading: boolean) => void;
    setOrderSubmitted: (
        submitted: boolean,
        total?: number,
        items?: CartItem[],
        orderId?: string
    ) => void;
    setShowClearCartDialog: (show: boolean) => void;

    // Computed helpers
    getItemQuantity: (
        productId: string,
        dimensionId?: string,
        additionalOptions?: AdditionalOption[]
    ) => number;
    isInCart: (
        productId: string,
        dimensionId?: string,
        additionalOptions?: AdditionalOption[]
    ) => boolean;
}

type CartStore = CartState & CartActions;

const initialState: CartState = {
    items: [],
    totalPrice: 0,
    totalItems: 0,
    discount: 0,
    totalWithDiscount: 0,
    promo: "",
    showPromoInput: false,
    promoApplied: false,
    promoError: null,
    loading: false,
    orderSubmitted: false,
    orderTotal: 0,
    orderItems: [],
    orderId: "",
    showClearCartDialog: false,
};

let revalidateTimer: ReturnType<typeof setTimeout> | null = null;

function revalidatePromoIfNeeded(get: () => CartStore) {
    const state = get();
    if (!state.promoApplied || !state.promo) return;

    if (state.items.length === 0) {
        state.resetPromo();
        return;
    }

    if (revalidateTimer) clearTimeout(revalidateTimer);
    revalidateTimer = setTimeout(() => {
        const current = get();
        if (current.promoApplied && current.promo) {
            current.applyPromo(current.promo);
        }
    }, 500);
}

export const useCartStore = create<CartStore>()(
    persist(
        (set, get) => ({
            ...initialState,

            addToCart: (product, quantity = 1, dimension, additionalOptions) => {
                set((state) => {
                    const newItemKey = getItemKey(product.id, dimension?.id, additionalOptions);
                    const existingItemIndex = state.items.findIndex((item) => {
                        const itemKey = getItemKey(
                            item.product.id,
                            item.selectedDimension?.id,
                            item.selectedAdditionalOptions
                        );
                        return itemKey === newItemKey;
                    });

                    const newItems = [...state.items];

                    if (existingItemIndex > -1) {
                        newItems[existingItemIndex].quantity += quantity;
                    } else {
                        newItems.push({
                            product,
                            quantity,
                            selectedDimension: dimension,
                            selectedAdditionalOptions: additionalOptions,
                        });
                    }

                    return {
                        items: newItems,
                        totalPrice: calculateTotal(newItems),
                        totalItems: newItems.reduce((acc, item) => acc + item.quantity, 0),
                    };
                });

                // GA4 add_to_cart — единая точка для всех кнопок «В корзину»
                // (карточка + страница товара). Цена варианта приоритетнее базовой.
                trackAddToCart(product, quantity, dimension?.price);

                revalidatePromoIfNeeded(get);
            },


            removeFromCart: (productId, dimensionId, additionalOptions) => {
                set((state) => {
                    const targetKey = getItemKey(productId, dimensionId, additionalOptions);
                    const newItems = state.items.filter((item) => {
                        const itemKey = getItemKey(
                            item.product.id,
                            item.selectedDimension?.id,
                            item.selectedAdditionalOptions
                        );
                        return itemKey !== targetKey;
                    });

                    return {
                        items: newItems,
                        totalPrice: calculateTotal(newItems),
                        totalItems: newItems.reduce((acc, item) => acc + item.quantity, 0),
                    };
                });
                
                revalidatePromoIfNeeded(get);
            },


            updateQuantity: (productId, quantity, dimensionId, additionalOptions) => {
                set((state) => {
                    const targetKey = getItemKey(productId, dimensionId, additionalOptions);
                    const newItems = state.items.map((item) => {
                        const itemKey = getItemKey(
                            item.product.id,
                            item.selectedDimension?.id,
                            item.selectedAdditionalOptions
                        );
                        if (itemKey === targetKey) {
                            return { ...item, quantity: Math.max(0, quantity) };
                        }
                        return item;
                    }).filter(item => item.quantity > 0);

                    return {
                        items: newItems,
                        totalPrice: calculateTotal(newItems),
                        totalItems: newItems.reduce((acc, item) => acc + item.quantity, 0),
                    };
                });
                
                revalidatePromoIfNeeded(get);
            },


            clearCart: () => set({ ...initialState, showClearCartDialog: false }),

            setPromo: (promo) => set({ promo }),

            togglePromoInput: () => set((state) => ({ showPromoInput: !state.showPromoInput })),

            setPromoApplied: (applied, discount, totalWithDiscount) =>
                set({ promoApplied: applied, discount, totalWithDiscount }),

            setPromoError: (error) => set({ promoError: error }),

            applyPromo: async (rawCode: string) => {
                const code = (rawCode ?? "").trim().toUpperCase();
                if (!code) {
                    set({ promoError: "Введите промокод." });
                    return false;
                }
                set({ loading: true, promoError: null });

                const state = get();
                const items = state.items.map((it) => ({
                    slug: it.product.slug,
                    categoryCode: it.product.category?.code,
                    qty: it.quantity,
                    price: (it.selectedDimension?.price ?? it.product.price?.current ?? 0),
                }));

                const result = await validatePromocode({
                    code,
                    subtotal: state.totalPrice,
                    items,
                });

                if (!result.ok) {
                    set({
                        loading: false,
                        promo: code,
                        promoApplied: false,
                        discount: 0,
                        totalWithDiscount: state.totalPrice,
                        promoError: result.message,
                    });
                    return false;
                }

                set({
                    loading: false,
                    promo: result.code,
                    promoApplied: true,
                    discount: result.discount,
                    totalWithDiscount: result.total,
                    promoError: null,
                });
                return true;
            },

            resetPromo: () =>
                set((s) => ({
                    promo: "",
                    promoApplied: false,
                    discount: 0,
                    totalWithDiscount: s.totalPrice,
                    promoError: null,
                })),

            setLoading: (loading) => set({ loading }),

            setOrderSubmitted: (submitted, total = 0, items = [], orderId = "") => {
                set({
                    orderSubmitted: submitted,
                    orderTotal: total,
                    orderItems: items,
                    orderId,
                    // Сброс корзины при успешном заказе
                    ...(submitted ? { items: [], totalPrice: 0, totalItems: 0 } : {})
                });

                // GA4 purchase — единая точка успешного заказа. Эмитим только при
                // успехе и наличии позиций (submitted=false — это сброс, не покупка).
                if (submitted && items.length > 0) {
                    trackPurchase({ orderId, value: total, items });
                }
            },

            setShowClearCartDialog: (show) => set({ showClearCartDialog: show }),

            // Helpers accessed via get()
            getItemQuantity: (productId, dimensionId, additionalOptions) => {
                const state = get();
                const targetKey = getItemKey(productId, dimensionId, additionalOptions);
                const item = state.items.find((item) => {
                    const itemKey = getItemKey(
                        item.product.id,
                        item.selectedDimension?.id,
                        item.selectedAdditionalOptions
                    );
                    return itemKey === targetKey;
                });
                return item?.quantity || 0;
            },

            isInCart: (productId, dimensionId, additionalOptions) => {
                const state = get();
                const targetKey = getItemKey(productId, dimensionId, additionalOptions);
                return state.items.some((item) => {
                    const itemKey = getItemKey(
                        item.product.id,
                        item.selectedDimension?.id,
                        item.selectedAdditionalOptions
                    );
                    return itemKey === targetKey && item.quantity > 0;
                });
            }
        }),
        {
            name: "dilavia-cart-storage",
            storage: createJSONStorage(() => localStorage),
            // Only persist specific fields
            partialize: (state) => ({
                items: state.items,
                totalPrice: state.totalPrice,
                totalItems: state.totalItems,
                promo: state.promo,
                promoApplied: state.promoApplied,
                discount: state.discount,
                totalWithDiscount: state.totalWithDiscount
            }),
        }
    )
);

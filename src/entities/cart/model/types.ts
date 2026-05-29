import type { Product, AdditionalOption, Dimension } from "@/entities/product";

export interface CartItem {
    product: Product;
    quantity: number;
    selectedDimension?: Dimension;
    selectedAdditionalOptions?: AdditionalOption[];
}

export interface CartState {
    items: CartItem[];
    totalPrice: number;

    // Extended state
    totalItems: number;
    promo: string;
    showPromoInput: boolean;
    promoApplied: boolean;
    promoError: string | null;
    loading: boolean;
    orderSubmitted: boolean;
    orderTotal: number;
    orderItems: CartItem[];
    orderId: string;
    showClearCartDialog: boolean;
    discount: number;
    totalWithDiscount: number;
}

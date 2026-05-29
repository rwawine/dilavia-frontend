
export type OrderDeliveryMethod = "courier" | "pickup";
export type OrderPaymentMethod = "cash" | "card" | "credit" | "installment";
export type OrderStatus = "pending" | "processing" | "completed" | "cancelled";

export interface OrderContactInfo {
    name: string;
    phone: string;
    email?: string;
    address?: string;
}

export interface OrderItem {
    name: string;
    quantity: number;
    price: number;
    dimensions?: string; // Optional for storing dimensions as string if needed
    options?: string; // Optional for storing options as string if needed
}

export interface CreateOrderPayload extends OrderContactInfo {
    type: "order";
    delivery: OrderDeliveryMethod;
    payment: OrderPaymentMethod;
    cartItems: OrderItem[];
    totalAmount: number;
}

export interface Order extends CreateOrderPayload {
    id: string;
    createdAt: string;
    status: OrderStatus;
}

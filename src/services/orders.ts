/**
 * Клиент оформления заказа.
 * POST /orders/submit в Strapi. Источник истины и письма — на стороне Strapi.
 *
 * Фронт здесь только:
 *  - сериализует корзину в snapshot-формат позиций,
 *  - вызывает эндпоинт,
 *  - возвращает результат для UI.
 */

import { post, StrapiError } from "@/lib/strapi/client";
import type { CartItem } from "@/entities/cart";

export interface OrderSubmitItem {
  productId?: string | number;
  slug?: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  dimensionLabel?: string;
  additionalOptions?: Array<{ name: string; price?: number }>;
  image?: string;
}

export interface OrderSubmitInput {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryMethod: "courier" | "pickup";
  deliveryAddress?: string;
  paymentMethod: "cash" | "card" | "credit" | "installment" | "online";
  items: OrderSubmitItem[];
  subtotal: number;
  discount?: number;
  promocodeUsed?: string;
  totalAmount: number;
  comment?: string;
  source?: string;
}

export type OrderSubmitSuccess = {
  ok: true;
  orderNumber: string;
  orderId: number | string;
  message: string;
};

export type OrderSubmitFailure = {
  ok: false;
  message: string;
};

export type OrderSubmitResult = OrderSubmitSuccess | OrderSubmitFailure;

export function buildOrderItemsFromCart(items: CartItem[]): OrderSubmitItem[] {
  return items.map((it) => {
    const unitPrice =
      it.selectedDimension?.price ?? it.product.price?.current ?? 0;
    const quantity = it.quantity;
    const dim = it.selectedDimension;
    const dimensionLabel = dim
      ? `${dim.width}×${dim.length}${dim.height ? `×${dim.height}` : ""} см`
      : undefined;
    return {
      productId: it.product.id,
      slug: it.product.slug,
      name: it.product.name,
      quantity,
      unitPrice,
      totalPrice: unitPrice * quantity,
      dimensionLabel,
      additionalOptions: it.selectedAdditionalOptions?.map((o) => ({
        name: o.name,
        price: o.price,
      })),
      image: it.product.images?.[0],
    };
  });
}

export async function submitOrder(
  input: OrderSubmitInput,
): Promise<OrderSubmitResult> {
  try {
    return await post<OrderSubmitSuccess, OrderSubmitInput>(
      "/orders/submit",
      input,
    );
  } catch (err) {
    if (err instanceof StrapiError) {
      const details = err.details as { message?: string } | undefined;
      return {
        ok: false,
        message: details?.message ?? "Не удалось оформить заказ. Попробуйте ещё раз.",
      };
    }
    return {
      ok: false,
      message: "Не удалось связаться с сервером. Проверьте интернет.",
    };
  }
}

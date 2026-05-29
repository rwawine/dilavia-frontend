/**
 * @deprecated Этот route оставлен для обратной совместимости.
 * Новый код шлёт заказы и обращения напрямую в Strapi:
 *   - POST /api/orders/submit            — заказ (см. services/orders.ts)
 *   - POST /api/contact-messages/submit  — обращение (см. services/contactMessages.ts)
 *
 * Здесь — тонкий прокси на соответствующие Strapi-эндпоинты:
 *   тип "order"                  → /orders/submit
 *   тип "contact"/"contact_form" → /contact-messages/submit
 *
 * Это нужно, потому что фронт уже мигрирован, но кто-то может звать этот route
 * из старых интеграций/закладок. После недели мониторинга route можно удалить.
 */

import { NextRequest, NextResponse } from "next/server";
import { submitOrder, buildOrderItemsFromCart } from "@/services/orders";
import { submitContactMessage } from "@/services/contactMessages";
import type { CartItem } from "@/entities/cart";

type LegacyBody =
  | {
      type: "order";
      name: string;
      phone: string;
      email: string;
      address?: string;
      delivery: "courier" | "pickup";
      payment: string;
      cartItems?: CartItem[];
      totalAmount?: number;
    }
  | {
      type: "contact";
      name: string;
      phone: string;
      message: string;
    }
  | {
      type: "contact_form";
      name: string;
      email: string;
      phone?: string;
      topic: string;
      message: string;
    };

export async function POST(request: NextRequest) {
  let body: LegacyBody;
  try {
    body = (await request.json()) as LegacyBody;
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON" },
      { status: 400 },
    );
  }

  if (body.type === "order") {
    const result = await submitOrder({
      customerName: body.name,
      customerPhone: body.phone,
      customerEmail: body.email,
      deliveryMethod: body.delivery,
      deliveryAddress: body.address,
      paymentMethod: body.payment as
        | "cash"
        | "card"
        | "credit"
        | "installment"
        | "online",
      items: body.cartItems ? buildOrderItemsFromCart(body.cartItems) : [],
      subtotal: body.totalAmount ?? 0,
      totalAmount: body.totalAmount ?? 0,
      source: "legacy-api",
    });
    if (result.ok) {
      return NextResponse.json({
        success: true,
        message: result.message,
        orderNumber: result.orderNumber,
      });
    }
    return NextResponse.json(
      { success: false, error: result.message },
      { status: 502 },
    );
  }

  if (body.type === "contact" || body.type === "contact_form") {
    const result = await submitContactMessage({
      kind: body.type,
      name: body.name,
      phone: "phone" in body ? body.phone : undefined,
      email: "email" in body ? body.email : undefined,
      topic: "topic" in body ? body.topic : undefined,
      message: body.message,
      source: "legacy-api",
    });
    if (result.ok) {
      return NextResponse.json({ success: true, message: result.message });
    }
    return NextResponse.json(
      { success: false, error: result.message },
      { status: 502 },
    );
  }

  return NextResponse.json(
    { success: false, error: "Unknown type" },
    { status: 400 },
  );
}

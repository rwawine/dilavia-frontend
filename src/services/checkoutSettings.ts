/**
 * Способы оплаты/доставки на оформлении заказа — из Strapi single-type
 * `checkout-settings`. CMS управляет ТОЛЬКО презентацией (label/description/
 * enabled); внутренние value фиксированы и завязаны на логику заказа.
 *
 * Источник истины — админка. Fallback ниже — структурный (на случай
 * недоступности CMS), без дублирования контентных подписей: label = value.
 */

import { getOne } from "@/lib/strapi/client";
import { REVALIDATE } from "@/shared/config/revalidate";

export interface CheckoutMethod {
  value: string;
  label: string;
  description?: string | null;
  enabled?: boolean;
}

export interface CheckoutSettings {
  paymentMethods: CheckoutMethod[];
  deliveryMethods: CheckoutMethod[];
}

/** Структурный fallback (только при недоступности CMS). Без RU-подписей. */
export const checkoutSettingsFallback: CheckoutSettings = {
  paymentMethods: [
    { value: "cash", label: "cash", enabled: true },
    { value: "card", label: "card", enabled: true },
    { value: "credit", label: "credit", enabled: true },
    { value: "installment", label: "installment", enabled: true },
    { value: "online", label: "online", enabled: true },
  ],
  deliveryMethods: [
    { value: "courier", label: "courier", enabled: true },
    { value: "pickup", label: "pickup", enabled: true },
  ],
};

const POPULATE = "populate[paymentMethods]=true&populate[deliveryMethods]=true";

/** Возвращает только enabled-методы; пустой ответ CMS → структурный fallback. */
export async function getCheckoutSettings(): Promise<CheckoutSettings> {
  const data = await getOne<CheckoutSettings>(`/checkout-settings?${POPULATE}`, {
    next: { revalidate: REVALIDATE.LONG, tags: ["checkout-settings"] },
  });

  const payment = (data?.paymentMethods ?? []).filter((m) => m.enabled !== false);
  const delivery = (data?.deliveryMethods ?? []).filter((m) => m.enabled !== false);

  return {
    paymentMethods: payment.length ? payment : checkoutSettingsFallback.paymentMethods,
    deliveryMethods: delivery.length ? delivery : checkoutSettingsFallback.deliveryMethods,
  };
}

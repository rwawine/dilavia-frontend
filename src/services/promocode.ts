/**
 * Клиент валидации промокодов.
 * Единственный источник истины — серверный Strapi-эндпоинт `POST /promocodes/validate`.
 * Фронт никогда не считает скидку сам и не знает секретных полей промокода.
 */

import { post, StrapiError } from "@/lib/strapi/client";

// Значения соответствуют контракту Strapi `POST /promocodes/validate` (§6.4):
// discountType ∈ "percent" | "fixed" | "free_shipping".
export type PromoDiscountType = "percent" | "fixed" | "free_shipping";

export interface PromoValidateInputItem {
  slug?: string;
  categoryCode?: string;
  qty?: number;
  price?: number;
}

export interface PromoValidateInput {
  code: string;
  subtotal: number;
  items?: PromoValidateInputItem[];
}

export type PromoValidateSuccess = {
  ok: true;
  code: string;
  discountType: PromoDiscountType;
  discount: number;
  freeShipping: boolean;
  total: number;
  stackable: boolean;
  message: string;
};

export type PromoValidateFailure = {
  ok: false;
  reason:
    | "EMPTY_CODE"
    | "BAD_SUBTOTAL"
    | "NOT_FOUND"
    | "INACTIVE"
    | "NOT_STARTED"
    | "EXPIRED"
    | "LIMIT_REACHED"
    | "MIN_NOT_REACHED"
    | "RATE_LIMITED"
    | "NETWORK";
  message: string;
  minOrderAmount?: number;
};

export type PromoValidateResult = PromoValidateSuccess | PromoValidateFailure;

export async function validatePromocode(
  input: PromoValidateInput,
): Promise<PromoValidateResult> {
  try {
    return await post<PromoValidateResult, PromoValidateInput>(
      "/promocodes/validate",
      input,
    );
  } catch (err) {
    // 429 — превышен per-IP лимит на /promocodes/validate (§0, §6).
    if (err instanceof StrapiError && err.status === 429) {
      return {
        ok: false,
        reason: "RATE_LIMITED",
        message: "Слишком много проверок промокода. Подождите минуту.",
      };
    }
    // Strapi возвращает 400 с телом ошибки — отдадим его, если есть.
    if (err instanceof StrapiError && err.details) {
      const d = err.details as Partial<PromoValidateFailure>;
      if (d && d.ok === false && d.message) {
        return d as PromoValidateFailure;
      }
    }
    return {
      ok: false,
      reason: "NETWORK",
      message: "Не удалось связаться с сервером. Попробуйте ещё раз.",
    };
  }
}

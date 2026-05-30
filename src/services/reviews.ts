"use server";

/**
 * Отзывы — источник истины Strapi (content-type `review`).
 * Заменяет прямой доступ к Firebase Firestore.
 *
 *  - getApprovedReviews() — публичное чтение. Сервер отдаёт ТОЛЬКО approved
 *    (форсится в роутере review.ts), модерация — в админке Strapi.
 *  - submitReview()       — POST /reviews/submit; отзыв уходит на модерацию.
 */

import { get, getList, post, StrapiError } from "@/lib/strapi/client";
import { REVALIDATE } from "@/shared/config/revalidate";

/** Форма отзыва, совместимая с существующими UI-компонентами. */
export interface ReviewItem {
  id: string;
  username: string;
  comment: string;
  rating: number;
  timestamp?: { seconds: number; nanoseconds: number };
}

interface StrapiReview {
  id?: number | string;
  documentId?: string;
  authorName?: string;
  comment?: string;
  rating?: number;
  submittedAt?: string | null;
  createdAt?: string | null;
}

function mapReview(r: StrapiReview): ReviewItem {
  const dateStr = r.submittedAt || r.createdAt || null;
  return {
    id: String(r.documentId ?? r.id ?? ""),
    username: r.authorName ?? "",
    comment: r.comment ?? "",
    rating: Number(r.rating ?? 0),
    timestamp: dateStr
      ? { seconds: Math.floor(new Date(dateStr).getTime() / 1000), nanoseconds: 0 }
      : undefined,
  };
}

export async function getApprovedReviews(limit = 50): Promise<ReviewItem[]> {
  const { data } = await getList<StrapiReview>("/reviews", {
    params: {
      sort: ["submittedAt:desc"],
      pagination: { pageSize: limit },
    },
    next: { revalidate: REVALIDATE.SHORT, tags: ["reviews"] },
  });
  return (data ?? []).map(mapReview);
}

/**
 * Агрегат отзывов товара для schema.org Product (aggregateRating + review[]).
 * Источник — Strapi endpoint GET /reviews-summary?productSlug=...:
 * считает СРЕДНИЙ рейтинг и количество ТОЛЬКО по approved-отзывам и отдаёт
 * несколько примеров без PII (только authorName/rating/comment/date).
 */
export interface ProductReviewSummary {
  ratingValue: number;
  reviewCount: number;
  reviews: {
    authorName: string;
    rating: number;
    comment: string;
    datePublished?: string;
  }[];
}

interface StrapiReviewSummary {
  ratingValue?: number;
  reviewCount?: number;
  reviews?: Array<{
    authorName?: string;
    rating?: number;
    comment?: string;
    datePublished?: string | null;
  }>;
}

const EMPTY_SUMMARY: ProductReviewSummary = {
  ratingValue: 0,
  reviewCount: 0,
  reviews: [],
};

/**
 * Возвращает агрегат одобренных отзывов товара. Если отзывов нет или запрос
 * упал — пустой агрегат (вызывающий код НЕ добавляет рейтинг в schema.org).
 */
export async function getProductReviewSummary(
  productSlug: string,
): Promise<ProductReviewSummary> {
  if (!productSlug) return EMPTY_SUMMARY;
  try {
    // Кастомный endpoint отдаёт «сырой» объект (не Strapi {data,meta}-конверт),
    // поэтому обходим типизацию get<>() как StrapiResponse.
    const res = (await get<unknown>("/reviews-summary", {
      params: { productSlug },
      next: { revalidate: REVALIDATE.SHORT, tags: ["reviews", `reviews:${productSlug}`] },
    })) as StrapiReviewSummary | null;
    const reviewCount = Number(res?.reviewCount ?? 0);
    if (!reviewCount || reviewCount < 1) return EMPTY_SUMMARY;
    return {
      ratingValue: Number(res?.ratingValue ?? 0),
      reviewCount,
      reviews: (res?.reviews ?? []).map((r) => ({
        authorName: r.authorName ?? "",
        rating: Number(r.rating ?? 0),
        comment: r.comment ?? "",
        datePublished: r.datePublished ?? undefined,
      })),
    };
  } catch {
    return EMPTY_SUMMARY;
  }
}

export interface SubmitReviewInput {
  authorName: string;
  rating: number;
  comment: string;
  productSlug?: string;
}

export type SubmitReviewResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

export async function submitReview(
  input: SubmitReviewInput,
): Promise<SubmitReviewResult> {
  try {
    const res = await post<{ ok: boolean; message?: string }, SubmitReviewInput>(
      "/reviews/submit",
      input,
    );
    return { ok: res.ok, message: res.message ?? "Отзыв отправлен на модерацию." };
  } catch (err) {
    if (err instanceof StrapiError && err.status === 429) {
      return {
        ok: false,
        message: "Слишком много отзывов подряд. Подождите минуту и попробуйте снова.",
      };
    }
    if (err instanceof StrapiError) {
      const details = err.details as { message?: string } | undefined;
      if (details?.message) return { ok: false, message: details.message };
    }
    return { ok: false, message: "Не удалось отправить отзыв. Попробуйте позже." };
  }
}

/**
 * Marquee API
 * Strapi 5: single-type `benefit-section` (api UID `api::benefit-section.benefit-section`).
 * После миграции 2026-05-28 поле `item` переименовано в `items`.
 * Для совместимости со старым контрактом UI отдаём данные под полем `item`.
 */

import type {
  MarqueeApiResponse,
  MarqueeItem,
  MarqueeSlideItem,
  MarqueeTitleItem,
  MarqueeData,
} from "@/types/marquee";
import { strapiFetch } from "@/services/strapi/client";
import { REVALIDATE } from "@/shared/config/revalidate";

interface BenefitSectionRaw extends Omit<MarqueeData, "item"> {
  items?: MarqueeItem[];
  item?: MarqueeItem[]; // legacy fallback
}

export async function fetchMarqueeData(): Promise<MarqueeApiResponse> {
  const res = await strapiFetch<BenefitSectionRaw>(
    "/benefit-section",
    {
      // dynamic zone — Strapi 5 требует "*" или fragment API на втором уровне
      "populate[items][populate]": "*",
    },
    { next: { revalidate: REVALIDATE.SHORT, tags: ["benefit-section"] } },
  );

  if (!res?.data) {
    return {
      data: {
        id: 0,
        documentId: "",
        createdAt: "",
        updatedAt: "",
        publishedAt: "",
        item: [],
      },
      meta: {},
    };
  }

  const items = res.data.items ?? res.data.item ?? [];

  return {
    data: {
      id: res.data.id,
      documentId: res.data.documentId,
      createdAt: res.data.createdAt,
      updatedAt: res.data.updatedAt,
      publishedAt: res.data.publishedAt,
      item: items,
    },
    meta: res.meta ?? {},
  };
}

export function extractImagesFromMarqueeData(
  data: MarqueeApiResponse,
): string[] {
  return data.data.item
    .filter(
      (item): item is MarqueeSlideItem =>
        item.__component === "shared.slide-item",
    )
    .map((item) => item.imageUrl.url);
}

export function extractTitlesFromMarqueeData(
  data: MarqueeApiResponse,
): string[] {
  return data.data.item
    .filter(
      (item): item is MarqueeTitleItem =>
        item.__component === "shared.title-item",
    )
    .map((item) => item.text);
}

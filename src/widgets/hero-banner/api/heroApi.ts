/**
 * Hero Banner API
 * Strapi 5: collection-type `home-slide` (api UID `api::home-slide.home-slide`).
 * Возвращает Slide[] в формате фронта (image как массив для совместимости с типом).
 */

import type { Slide } from "@/types";
import { strapiFetch, type StrapiMedia } from "@/services/strapi/client";
import { REVALIDATE } from "@/shared/config/revalidate";

interface HomeSlideRaw {
  id: number;
  documentId?: string;
  title: string;
  description?: string | null;
  buttonText?: string | null;
  buttonLink?: string | null;
  order?: number | null;
  isActive?: boolean | null;
  image?: StrapiMedia | null;
  mobileImage?: StrapiMedia | null;
}

export async function fetchHeroSlides(): Promise<Slide[]> {
  const res = await strapiFetch<HomeSlideRaw[]>(
    "/home-slides",
    {
      "populate[0]": "image",
      "populate[1]": "mobileImage",
      "sort[0]": "order:asc",
      // isActive фильтруется в коде ниже: пропускаем true и null
      // (legacy-записи без флага), отсекаем только явно false.
    },
    { next: { revalidate: REVALIDATE.SHORT, tags: ["home-slides"] } },
  );

  if (!res?.data?.length) return [];

  return res.data
    .filter((s) => s?.image?.url && s.isActive !== false)
    .map<Slide>((s) => ({
      id: s.id,
      title: s.title ?? "",
      description: s.description ?? "",
      buttonText: s.buttonText ?? "",
      buttonLink: s.buttonLink ?? "",
      // Тип фронта ожидает image как массив — оборачиваем single media в [].
      image: [
        {
          url: s.image!.url,
          formats: s.image!.formats as Slide["image"][number]["formats"],
        },
      ],
      ...(s.mobileImage?.url ? { mobileImageUrl: s.mobileImage.url } : {}),
    }));
}

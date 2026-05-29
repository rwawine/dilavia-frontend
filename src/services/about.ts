/**
 * About page service.
 * Strapi 5: single-type `about` (api UID `api::about.about`).
 * После миграции 2026-05-28 поля переименованы:
 *   T1→heading, T2→lead, image1→mainGallery, image2→secondaryGallery,
 *   inf→infoCards, t3→paragraphInterior, t3_5→paragraphTeam,
 *   t4→paragraphResult, t5→paragraphFactory, t5_5→paragraphPartners.
 *
 * Здесь — адаптер новой схемы обратно в старый shape AboutData,
 * чтобы не менять UI-компоненты.
 */

import { strapiFetch, type StrapiMedia } from "@/services/strapi/client";
import { REVALIDATE } from "@/shared/config/revalidate";
import type { SeoComponent } from "@/services/strapi/types";

interface ImageWithFormats {
  url: string;
  formats: {
    thumbnail: { url: string };
    small: { url: string };
    medium: { url: string };
    large: { url: string };
  };
}

export interface AboutData {
  T1: string;
  T2: string;
  t3: string;
  t3_5: string;
  t4: string;
  t5: string;
  t5_5: string;
  image1: ImageWithFormats[];
  image2: ImageWithFormats[];
  inf: Array<{ t1: string; t2: string; t3: string }>;
  seo?: SeoComponent | null;
}

interface AboutUsCardRaw {
  t1?: string | null;
  t2?: string | null;
  t3?: string | null;
}

interface AboutRaw {
  heading?: string | null;
  lead?: string | null;
  paragraphInterior?: string | null;
  paragraphTeam?: string | null;
  paragraphResult?: string | null;
  paragraphFactory?: string | null;
  paragraphPartners?: string | null;
  mainGallery?: StrapiMedia[] | null;
  secondaryGallery?: StrapiMedia[] | null;
  infoCards?: AboutUsCardRaw[] | null;
  seo?: SeoComponent | null;
}

const defaultAboutData: AboutData = {
  T1: "О компании «Dilavia»",
  T2: "Наша компания предлагает вам современную мебель. Мы самостоятельно разрабатываем конструкцию и удобную дизайнерскую мебель, опираясь на тренды индустрии.",
  t3: "Интерьер... Мы видим его как творчество, индивидуальность",
  t3_5: "Над проектами работает большая команда, все материалы проходят контроль качества, опытные технологи прорабатывают каждый сантиметр изделий, толщину наполнителя, эргономику посадки.",
  t4: "Благодаря опыту и технологиям производства, мы получаем результат – мебель, которая будет радовать вас долгие годы.",
  t5: "Фабрика мебели Dilavia – это собственное производство, расположенное в Беларуси.",
  t5_5: "Выстроив долгосрочные отношения с лучшими поставщиками материалов (фурнитуры, тканей, механизмов), мы гарантируем 100% результат и готовы радовать Вас низкими ценами.",
  image1: [],
  image2: [],
  inf: [
    {
      t1: "Экологически чистые материалы",
      t2: "Европейские поставщики тканей и фурнитуры",
      t3: "Контроль качества на каждом этапе производства",
    },
  ],
};

function mapMedia(items?: StrapiMedia[] | null): ImageWithFormats[] {
  if (!items?.length) return [];
  return items.map((m) => ({
    url: m.url,
    formats: (m.formats ?? {}) as unknown as ImageWithFormats["formats"],
  }));
}

function mapAbout(raw: AboutRaw): AboutData {
  return {
    T1: raw.heading ?? defaultAboutData.T1,
    T2: raw.lead ?? defaultAboutData.T2,
    t3: raw.paragraphInterior ?? defaultAboutData.t3,
    t3_5: raw.paragraphTeam ?? defaultAboutData.t3_5,
    t4: raw.paragraphResult ?? defaultAboutData.t4,
    t5: raw.paragraphFactory ?? defaultAboutData.t5,
    t5_5: raw.paragraphPartners ?? defaultAboutData.t5_5,
    image1: mapMedia(raw.mainGallery),
    image2: mapMedia(raw.secondaryGallery),
    inf:
      raw.infoCards && raw.infoCards.length > 0
        ? raw.infoCards.map((c) => ({
            t1: c.t1 ?? "",
            t2: c.t2 ?? "",
            t3: c.t3 ?? "",
          }))
        : defaultAboutData.inf,
    seo: raw.seo ?? null,
  };
}

export async function getAboutData(): Promise<AboutData> {
  const res = await strapiFetch<AboutRaw>(
    "/about",
    {
      "populate[mainGallery]": "true",
      "populate[secondaryGallery]": "true",
      "populate[infoCards]": "true",
      "populate[seo][populate][shareImage]": "true",
      "populate[seo][populate][metaSocial][populate]": "*",
    },
    { next: { revalidate: REVALIDATE.MEDIUM, tags: ["about"] } },
  );

  if (!res?.data) return defaultAboutData;
  return mapAbout(res.data);
}

export const getAboutDataSafe = getAboutData;

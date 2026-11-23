/**
 * Подвал из Strapi single-type `footer`.
 * Возвращает fallback-структуру, если CMS недоступен — фронт не падает.
 */

import { strapiFetch } from "./strapi/client";
import type { FooterData } from "./strapi/types";
import { REVALIDATE } from "@/shared/config/revalidate";

const POPULATE = "populate=columns&populate=columns.links&populate=bottomLinks&populate=paymentIcons&populate=logo";

export const footerFallback: FooterData = {
  tagline: "Мебель от производителя. Гарантия 18 месяцев. Доставка по Беларуси.",
  showContacts: true,
  showSocials: true,
  showLegalInfo: true,
  columns: [
    {
      title: "Каталог",
      links: [
        { label: "Диваны", url: "/catalog/divany" },
        { label: "Кровати", url: "/catalog/krovati" },
        { label: "Кресла", url: "/catalog/kresla" },
      ],
    },
    {
      title: "Покупателю",
      links: [
        { label: "Доставка и оплата", url: "/delivery" },
        { label: "Рассрочка и кредит", url: "/rassrochka" },
        { label: "Гарантия", url: "/garantiya" },
        { label: "Шоурум", url: "/showroom" },
        { label: "Контакты", url: "/contacts" },
        { label: "О компании", url: "/about" },
        { label: "Блог", url: "/blog" },
      ],
    },
  ],
  bottomLinks: [{ label: "Политика конфиденциальности", url: "/privacy" }],
};

export async function getFooter(): Promise<FooterData> {
  const res = await strapiFetch<FooterData>(`/footer?${POPULATE}`, undefined, {
    next: { revalidate: REVALIDATE.MEDIUM, tags: ["footer"] },
  });
  if (!res?.data) return footerFallback;
  return { ...footerFallback, ...res.data };
}

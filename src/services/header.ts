/**
 * Шапка из Strapi single-type `header` (главное меню + флаги интерфейса).
 */

import { strapiFetch } from "./strapi/client";
import type { HeaderData } from "./strapi/types";
import { REVALIDATE } from "@/shared/config/revalidate";

// children больше нет в menu-item (подменю шапки не рендерится — мега-меню
// каталога строится из category-page). Не populate'им несуществующее поле,
// иначе Strapi отдаёт 400.
const POPULATE = "populate=mainMenu&populate=mainMenu.page&populate=ctaButton";

export const headerFallback: HeaderData = {
  showPhone: true,
  showSearch: true,
  showFavorites: true,
  showCart: true,
  mainMenu: [
    { label: "Мебель", url: "/catalog" },
    { label: "Доставка и оплата", url: "/delivery" },
    { label: "О компании", url: "/about" },
    { label: "Блог", url: "/blog" },
    { label: "Контакты", url: "/contacts" },
  ],
};

/**
 * Если у пункта меню задан page (relation), формируем url из slug,
 * чтобы admin мог просто выбрать страницу, не вводя URL руками.
 */
function resolveUrl(
  page?: { slug: string; pageType?: string } | null,
  url?: string,
): string {
  if (page?.pageType && page.pageType !== "custom") {
    // Хардкод-маршрутизация известных типов
    const map: Record<string, string> = {
      contacts: "/contacts",
      delivery: "/delivery",
      payment: "/delivery",
      "delivery-and-payment": "/delivery",
      privacy: "/privacy",
      about: "/about",
    };
    if (map[page.pageType]) return map[page.pageType];
  }
  if (page?.slug) return `/${page.slug}`;
  return url || "#";
}

export async function getHeader(): Promise<HeaderData> {
  const res = await strapiFetch<HeaderData>(`/header?${POPULATE}`, undefined, {
    next: { revalidate: REVALIDATE.MEDIUM, tags: ["header"] },
  });
  if (!res?.data) return headerFallback;

  // Резолвим page → url для удобства фронта
  const data = res.data;
  if (data.mainMenu) {
    data.mainMenu = data.mainMenu.map((item) => ({
      ...item,
      url: resolveUrl(item.page, item.url),
    }));
  }
  return { ...headerFallback, ...data };
}

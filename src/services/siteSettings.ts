/**
 * Глобальные настройки сайта из Strapi single-type `site-settings`.
 * Содержит контакты, юр.лицо, соцсети, аналитику, дефолтный SEO.
 *
 * При недоступности CMS возвращает fallback из APP_CONFIG, чтобы фронт никогда не падал.
 */

import { strapiFetch } from "./strapi/client";
import type { SiteSettings } from "./strapi/types";
import { APP_CONFIG } from "@/config/app.config";
import { REVALIDATE } from "@/shared/config/revalidate";

const POPULATE = "populate=phones&populate=addresses&populate=legal&populate=socials&populate=defaultSeo&populate=defaultSeo.shareImage&populate=defaultSeo.metaSocial&populate=analytics&populate=logo&populate=logoDark&populate=favicon&populate=ogDefaultImage";

export const siteSettingsFallback: SiteSettings = {
  siteName: APP_CONFIG.name,
  siteUrl: APP_CONFIG.baseUrl,
  siteDescription:
    "Современная мебель от производителя в Беларуси: диваны, кровати, кресла.",
  workingHours: APP_CONFIG.ui.workingHours,
  phones: [
    {
      number: APP_CONFIG.contacts.phone,
      tel: APP_CONFIG.contacts.phone.replace(/\D/g, ""),
      label: "Основной",
    },
    {
      number: APP_CONFIG.contacts.phoneSecondary,
      tel: APP_CONFIG.contacts.phoneSecondary.replace(/\D/g, ""),
      label: "Дополнительный",
    },
  ],
  emails: [APP_CONFIG.contacts.email],
  addresses: [
    {
      label: "Офис",
      addressLine: APP_CONFIG.contacts.address,
      city: "Минск",
      country: "Беларусь",
      postalCode: "220089",
      latitude: APP_CONFIG.contacts.coordinates.lat,
      longitude: APP_CONFIG.contacts.coordinates.lng,
    },
  ],
  legal: {
    legalName: APP_CONFIG.company.legalName,
    shortName: APP_CONFIG.name,
    unp: APP_CONFIG.company.unp,
    registrationDate: APP_CONFIG.company.registrationDate,
    registrationAuthority: APP_CONFIG.company.registrationAuthority,
    certificateText: APP_CONFIG.company.registration,
  },
  socials: [
    { network: "Instagram", url: APP_CONFIG.socials.instagram },
    { network: "Telegram", url: APP_CONFIG.socials.telegram },
  ],
  // Аварийный fallback аналитики: используется ТОЛЬКО если в CMS
  // (site-settings.analytics) ничего не заполнено. Первичный источник — админка.
  analytics: {
    gtmId: "GTM-TS3BFL7B",
    googleAdsId: "AW-17322570356",
    yandexMetrikaId: "99623631",
    facebookPixelId: "448306669148862",
    clickChatId: "2806a4e5-3f63-4afe-b6a3-d09e0d4f08b4",
    respectDoNotTrack: false,
    consentRequired: false,
  },
  copyrightText: `© {{year}} ${APP_CONFIG.ui.copyrightHolder}. Все права защищены.`,
};

export async function getSiteSettings(): Promise<SiteSettings> {
  const res = await strapiFetch<SiteSettings>(`/site-settings?${POPULATE}`, undefined, {
    next: { revalidate: REVALIDATE.LONG, tags: ["site-settings"] },
  });
  if (!res?.data) return siteSettingsFallback;
  const merged = { ...siteSettingsFallback, ...res.data };
  // Пустой компонент в Strapi приходит как null — не затираем им аварийный fallback.
  if (!merged.analytics) merged.analytics = siteSettingsFallback.analytics;
  return merged;
}

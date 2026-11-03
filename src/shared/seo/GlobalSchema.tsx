import React from "react";
import { APP_CONFIG } from "@/config/app.config";
import { SEO_CONFIG } from "@/config/seo.config";
import { JsonLd } from "./JsonLd";
import { getSiteSettings, getEnabledSocials } from "@/services/siteSettings";

export async function GlobalSchema() {
  // Контакты/соцсети/адрес — из единого источника site-settings (CMS).
  // APP_CONFIG — только аварийный fallback. cache() гарантирует один fetch.
  const settings = await getSiteSettings();
  const phones = (settings.phones ?? []).map((p) => p.number).filter(Boolean);
  if (phones.length === 0) phones.push(APP_CONFIG.contacts.phone);
  const email = settings.emails?.[0] ?? APP_CONFIG.contacts.email;
  const addr = settings.addresses?.[0];
  // Соцсети из CMS + карточка Google: так Google связывает сайт с Business Profile.
  const sameAs = Array.from(
    new Set([...getEnabledSocials(settings).map((s) => s.url), APP_CONFIG.google.mapsUrl]),
  );
  // Объединенная схема организации (централизованная)
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${APP_CONFIG.baseUrl}#organization`,
    name: settings.siteName ?? APP_CONFIG.name,
    alternateName: "Дилавия",
    url: APP_CONFIG.baseUrl,
    logo: {
      "@type": "ImageObject",
      url: settings.logo?.url ?? `${APP_CONFIG.baseUrl}/images/logo.svg`,
    },
    image: {
      "@type": "ImageObject",
      url: settings.ogDefaultImage?.url ?? `${APP_CONFIG.baseUrl}/images/background.png`,
    },
    description: settings.siteDescription ?? SEO_CONFIG.description,
    foundingDate: "2023",
    address: {
      "@type": "PostalAddress",
      streetAddress: addr?.addressLine ?? APP_CONFIG.contacts.address,
      addressLocality: addr?.city ?? "Минск",
      postalCode: addr?.postalCode ?? "220089",
      addressCountry: addr?.country ?? "BY",
    },
    contactPoint: [
      ...phones.map((telephone) => ({
        "@type": "ContactPoint",
        telephone,
        contactType: "customer service",
        areaServed: "BY",
        availableLanguage: ["Russian", "Belarusian"],
      })),
      {
        "@type": "ContactPoint",
        email,
        contactType: "customer service",
        areaServed: "BY",
      },
    ],
    sameAs:
      sameAs.length > 1
        ? sameAs
        : [APP_CONFIG.socials.telegram, APP_CONFIG.socials.instagram, APP_CONFIG.google.mapsUrl],
  };

  // Схема веб-сайта (централизованная)
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${APP_CONFIG.baseUrl}#website`,
    name: `${APP_CONFIG.name} - Мебельная фабрика`,
    url: APP_CONFIG.baseUrl,
    description: SEO_CONFIG.description,
    publisher: {
      "@id": `${APP_CONFIG.baseUrl}#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${APP_CONFIG.baseUrl}/catalog?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
    inLanguage: "ru",
    isAccessibleForFree: true,
  };

  // Схема локального бизнеса (FurnitureStore для лучшего ранжирования)
  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "FurnitureStore",
    "@id": `${APP_CONFIG.baseUrl}#localbusiness`,
    name: APP_CONFIG.company.name,
    alternateName: "Дилавия",
    description: "Мебельная фабрика - производство и продажа мягкой мебели в Минске: диваны, кровати, кресла",
    url: APP_CONFIG.baseUrl,
    image: {
      "@type": "ImageObject",
      url: `${APP_CONFIG.baseUrl}/images/background.png`,
      width: "1200",
      height: "630"
    },
    telephone: phones[0],
    email,
    priceRange: "$$",
    currenciesAccepted: "BYN",
    paymentAccepted:
      "Наличные, Банковская карта, Безналичный расчет, Рассрочка",
    openingHours: "Mo-Fr 09:00-18:00",
    address: {
      "@type": "PostalAddress",
      streetAddress: addr?.addressLine ?? APP_CONFIG.contacts.address,
      addressLocality: addr?.city ?? "Минск",
      addressRegion: "Минская область",
      postalCode: addr?.postalCode ?? "220089",
      addressCountry: addr?.country ?? "BY",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: addr?.latitude ?? APP_CONFIG.contacts.coordinates.lat,
      longitude: addr?.longitude ?? APP_CONFIG.contacts.coordinates.lng,
    },
    areaServed: [
      {
        "@type": "City",
        name: "Минск",
      },
      {
        "@type": "Country",
        name: "Беларусь",
      },
    ],
    hasMap: "https://maps.google.com/?q=53.902284,27.561831",
    makesOffer: {
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: "Бесплатная доставка мебели по Минску",
      },
    },
  };

  // Схема навигации (для быстрых ссылок в поиске)
  const navigationSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Навигация по сайту",
    itemListElement: [
      {
        "@type": "SiteNavigationElement",
        position: 1,
        name: "Каталог",
        url: `${APP_CONFIG.baseUrl}/catalog`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 2,
        name: "О нас",
        url: `${APP_CONFIG.baseUrl}/about`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 3,
        name: "Доставка",
        url: `${APP_CONFIG.baseUrl}/delivery`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 4,
        name: "Контакты",
        url: `${APP_CONFIG.baseUrl}/contacts`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 5,
        name: "Блог",
        url: `${APP_CONFIG.baseUrl}/blog`,
      },
    ],
  };

  return (
    <>
      <JsonLd data={organizationSchema} />
      <JsonLd data={websiteSchema} />
      <JsonLd data={localBusinessSchema} />
      <JsonLd data={navigationSchema} />
    </>
  );
}

export function HomeSchema() {
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${APP_CONFIG.baseUrl}#webpage`,
    name: "Dilavia - Мебельная фабрика в Минске",
    description: SEO_CONFIG.description,
    url: APP_CONFIG.baseUrl,
    isPartOf: {
      "@id": `${APP_CONFIG.baseUrl}#website`,
    },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Главная",
          item: APP_CONFIG.baseUrl,
        },
      ],
    },
    mainEntity: {
      "@id": `${APP_CONFIG.baseUrl}#organization`,
    },
  };

  return <JsonLd data={webPageSchema} />;
}

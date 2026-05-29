import React from "react";
import { APP_CONFIG } from "@/config/app.config";
import { SEO_CONFIG } from "@/config/seo.config";

export function GlobalSchema() {
  // Объединенная схема организации (централизованная)
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${APP_CONFIG.baseUrl}#organization`,
    name: APP_CONFIG.name,
    alternateName: "Дилавия",
    url: APP_CONFIG.baseUrl,
    logo: {
      "@type": "ImageObject",
      url: `${APP_CONFIG.baseUrl}/images/logo.svg`,
      width: "180",
      height: "60"
    },
    image: {
      "@type": "ImageObject",
      url: `${APP_CONFIG.baseUrl}/images/background.png`,
      width: "1200",
      height: "630"
    },
    description: SEO_CONFIG.description,
    foundingDate: "2023",
    address: {
      "@type": "PostalAddress",
      streetAddress: "ул. Железнодорожная, д. 33А, оф. 402",
      addressLocality: "Минск",
      postalCode: "220089",
      addressCountry: "BY",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: APP_CONFIG.contacts.phone,
        contactType: "customer service",
        areaServed: "BY",
        availableLanguage: ["Russian", "Belarusian"],
      },
      {
        "@type": "ContactPoint",
        telephone: APP_CONFIG.contacts.phoneSecondary || APP_CONFIG.contacts.phone,
        contactType: "customer service",
        areaServed: "BY",
        availableLanguage: ["Russian", "Belarusian"],
      },
      {
        "@type": "ContactPoint",
        email: APP_CONFIG.contacts.email,
        contactType: "customer service",
        areaServed: "BY",
      },
    ],
    sameAs: [APP_CONFIG.socials.telegram, APP_CONFIG.socials.instagram],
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
    telephone: APP_CONFIG.contacts.phone,
    email: APP_CONFIG.contacts.email,
    priceRange: "$$",
    currenciesAccepted: "BYN",
    paymentAccepted:
      "Наличные, Банковская карта, Безналичный расчет, Рассрочка",
    openingHours: "Mo-Fr 09:00-18:00",
    address: {
      "@type": "PostalAddress",
      streetAddress: "ул. Железнодорожная, д. 33А, оф. 402",
      addressLocality: "Минск",
      addressRegion: "Минская область",
      postalCode: "220089",
      addressCountry: "BY",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: APP_CONFIG.contacts.coordinates.lat,
      longitude: APP_CONFIG.contacts.coordinates.lng,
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(localBusinessSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(navigationSchema),
        }}
      />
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

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(webPageSchema),
      }}
    />
  );
}

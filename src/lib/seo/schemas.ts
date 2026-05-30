import type { Product } from "@/entities/product";
import type { ProductReviewSummary } from "@/services/reviews";
import { APP_CONFIG } from "@/config/app.config";
import { getProductUrl } from "@/lib/catalog/product-url";

const baseUrl = APP_CONFIG.baseUrl.endsWith("/")
  ? APP_CONFIG.baseUrl.slice(0, -1)
  : APP_CONFIG.baseUrl;

/**
 * Маппинг CMS-статуса наличия (product.availability, enum в Strapi) на
 * schema.org availability. Источник истины — поле `availability` товара в CMS,
 * НЕ хардкод и НЕ глобальная константа доставки.
 */
export function mapAvailability(availability?: string): string {
  switch ((availability ?? "").trim().toLowerCase()) {
    case "в наличии":
      return "https://schema.org/InStock";
    case "нет в наличии":
      return "https://schema.org/OutOfStock";
    case "под заказ":
      return "https://schema.org/PreOrder";
    default:
      // CMS default — «Под заказ». Неизвестный/пустой статус трактуем консервативно.
      return "https://schema.org/PreOrder";
  }
}

/**
 * Генерирует структурированные данные Product для товара.
 *
 * `reviewSummary` — реальные одобренные отзывы из Strapi (агрегат + примеры).
 * aggregateRating и review[] добавляются ТОЛЬКО при наличии реальных отзывов
 * (reviewCount > 0). Никаких выдуманных рейтингов/отзывов — это требование
 * политики Google по structured data (review snippets).
 */
export function generateProductStructuredData(
  product: Product,
  reviewSummary?: ProductReviewSummary,
) {
  const {
    name,
    description,
    images,
    category,
    price,
    materials,
    features,
    availability,
  } = product;

  const hasReviews = !!reviewSummary && reviewSummary.reviewCount > 0;

  const base: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description:
      description ||
      `${name} от мебельной фабрики Dilavia. Качественная мебель с доставкой по Беларуси.`,
    // Стабильный, неизменный SKU — slug (единый во всех местах разметки).
    sku: product.slug,
    itemCondition: "https://schema.org/NewCondition",
    image:
      images && images.length > 0
        ? images.map((img) =>
          img.startsWith("http")
            ? img
            : `${baseUrl}${img.startsWith("/") ? "" : "/"}${img}`,
        )
        : [`${baseUrl}/images/logo.svg`],
    category: category?.name,
    brand: {
      "@type": "Brand",
      name: "Dilavia",
    },
    offers: {
      "@type": "Offer",
      price: price.current,
      priceCurrency: "BYN",
      priceValidUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      // Реальный статус из CMS (product.availability), а не хардкод/константа.
      availability: mapAvailability(availability),
      // Канонический URL товара через единый builder: /catalog/<category>/<slug>.
      // Должен совпадать с <link rel=canonical> страницы, иначе Google получает
      // рассогласованные сигналы. Fallback (без категории) — плоский /catalog/<slug>.
      url: `${baseUrl}${getProductUrl(product)}`,
      seller: {
        "@type": "Organization",
        name: "Dilavia",
        url: baseUrl,
      },
      deliveryLeadTime: {
        "@type": "QuantitativeValue",
        value: 20,
        unitCode: "DAY",
      },
      warranty: {
        "@type": "WarrantyPromise",
        durationOfWarranty: {
          "@type": "QuantitativeValue",
          value: product.warranty ? parseInt(product.warranty) : 18,
          unitCode: "MON",
        },
      },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: 0,
          currency: "BYN",
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            value: 2,
            unitCode: "DAY",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            value: 3,
            unitCode: "DAY",
          },
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "BY",
        },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        returnPolicyCategory:
          "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 14,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/FreeReturn",
        returnPolicyCountry: "BY",
      },
    },
    additionalProperty: [
      ...(materials?.map((material) => ({
        "@type": "PropertyValue",
        name: material.name,
        value: material.type,
      })) || []),
      ...(features?.map((feature) => ({
        "@type": "PropertyValue",
        name: "Особенности",
        value: feature,
      })) || []),
    ],
    // aggregateRating и review[] — ТОЛЬКО реальные одобренные отзывы из Strapi.
    // Нет отзывов → поля не выводятся вообще (валидно для Google).
    ...(hasReviews
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: reviewSummary!.ratingValue,
            reviewCount: reviewSummary!.reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
          review: reviewSummary!.reviews.map((r) => ({
            "@type": "Review",
            author: { "@type": "Person", name: r.authorName },
            ...(r.datePublished ? { datePublished: r.datePublished } : {}),
            reviewBody: r.comment,
            reviewRating: {
              "@type": "Rating",
              ratingValue: r.rating,
              bestRating: 5,
              worstRating: 1,
            },
          })),
        }
      : {}),
  };

  // Ручное переопределение/дополнение из CMS (shared.seo.structuredDataJson).
  // Shallow merge: ключи верхнего уровня из админки перекрывают авторазметку.
  // Пусто → возвращаем авторазметку как есть. Источник истины — поле в CMS.
  const override = product.seo?.structuredDataJson;
  return override && typeof override === "object"
    ? { ...base, ...override }
    : base;
}

/**
 * Генерирует схему WebPage
 */
export function generateWebPageSchema(pageData: {
  name: string;
  description: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: pageData.name,
    description: pageData.description,
    url: pageData.url,
  };
}

/**
 * Генерирует схему ItemList для каталогов
 */
export function generateItemListSchema(listData: {
  name: string;
  description: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: listData.name,
    description: listData.description,
  };
}

/**
 * Генерирует схему FAQPage
 */
export function generateFAQSchema(
  faqData: Array<{ question: string; answer: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqData.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

/**
 * Генерирует схему Review
 */
export function generateReviewSchema(reviewData: {
  name: string;
  author: string;
  reviewBody: string;
  ratingValue: number;
  datePublished: string;
  itemReviewed?: {
    name: string;
    type: "Product" | "Organization" | "Service";
  };
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Review",
    name: reviewData.name,
    author: {
      "@type": "Person",
      name: reviewData.author,
    },
    reviewBody: reviewData.reviewBody,
    reviewRating: {
      "@type": "Rating",
      ratingValue: reviewData.ratingValue,
      bestRating: 5,
      worstRating: 1,
    },
    datePublished: reviewData.datePublished,
    ...(reviewData.itemReviewed
      ? {
        itemReviewed: {
          "@type": reviewData.itemReviewed.type,
          name: reviewData.itemReviewed.name,
        },
      }
      : {}),
  };
}

/**
 * Генерирует схему AggregateRating
 */
export function generateAggregateRatingSchema(ratingData: {
  ratingValue: number;
  reviewCount: number;
  bestRating?: number;
  worstRating?: number;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "AggregateRating",
    ratingValue: ratingData.ratingValue,
    reviewCount: ratingData.reviewCount,
    bestRating: ratingData.bestRating || 5,
    worstRating: ratingData.worstRating || 1,
  };
}

/**
 * Генерирует схему Organization
 */
export function generateOrganizationSchema(orgData: {
  name: string;
  url: string;
  logo?: string;
  address?: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: string;
  };
  contactPoint?: {
    telephone: string;
    email: string;
    contactType: string;
  };
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: orgData.name,
    url: orgData.url,
    ...(orgData.logo ? { logo: orgData.logo } : {}),
    ...(orgData.address
      ? {
        address: {
          "@type": "PostalAddress",
          streetAddress: orgData.address.streetAddress,
          addressLocality: orgData.address.addressLocality,
          addressRegion: orgData.address.addressRegion,
          postalCode: orgData.address.postalCode,
          addressCountry: orgData.address.addressCountry,
        },
      }
      : {}),
    ...(orgData.contactPoint
      ? {
        contactPoint: {
          "@type": "ContactPoint",
          telephone: orgData.contactPoint.telephone,
          email: orgData.contactPoint.email,
          contactType: orgData.contactPoint.contactType,
        },
      }
      : {}),
  };
}

/**
 * Генерирует схему BreadcrumbList
 */
export function generateBreadcrumbSchema(
  items: Array<{ name: string; item: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.item.startsWith("http")
        ? item.item
        : `${baseUrl}${item.item.startsWith("/") ? "" : "/"}${item.item}`,
    })),
  };
}

/**
 * Генерирует схему VideoObject для видеообзоров товаров
 */
export function generateVideoObjectSchema(videoData: {
  name: string;
  description: string;
  thumbnailUrl: string;
  uploadDate: string;
  duration?: string; // ISO 8601 format, e.g., "PT2M30S"
  contentUrl?: string;
  embedUrl?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: videoData.name,
    description: videoData.description,
    thumbnailUrl: videoData.thumbnailUrl.startsWith("http")
      ? videoData.thumbnailUrl
      : `${baseUrl}${videoData.thumbnailUrl.startsWith("/") ? "" : "/"}${videoData.thumbnailUrl}`,
    uploadDate: videoData.uploadDate,
    ...(videoData.duration ? { duration: videoData.duration } : {}),
    ...(videoData.contentUrl ? { contentUrl: videoData.contentUrl } : {}),
    ...(videoData.embedUrl ? { embedUrl: videoData.embedUrl } : {}),
    publisher: {
      "@type": "Organization",
      name: "Dilavia",
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/images/logo.svg`,
      },
    },
  };
}

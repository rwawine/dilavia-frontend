/**
 * Next.js Metadata Generators
 * Генераторы метаданных для страниц Next.js
 */

import type { Metadata } from "next";
import type { Product } from "@/entities/product";
import {
  generateProductTitle,
  generateProductDescription,
  generateProductKeywords,
} from "./generators";

/**
 * Генерирует полные метаданные товара
 */
export function generateProductMetadata(product: Product): Metadata {
  const title = generateProductTitle(product);
  const description = generateProductDescription(product);
  const keywords = generateProductKeywords(product);

  return {
    title,
    description,
    keywords: keywords.join(", "),
    openGraph: {
      title,
      description,
      url: `https://dilavia.by/catalog/${product.slug}`,
      type: "website",
      images:
        product.images?.map((img, index) => ({
          url: img,
          alt: `${product.name}${product.category?.name ? ` - ${product.category.name}` : ""} | Dilavia Минск${index > 0 ? ` (фото ${index + 1})` : ""}`,
          width: 1200,
          height: 630,
        })) || [],
      locale: "ru_RU",
      siteName: "Dilavia",
    },
    other: {
      "product:price:amount": String(product.price.current),
      "product:price:currency": "BYN",
      "product:availability": product.delivery?.available !== false ? "instock" : "oos",
      "product:condition": "new",
      "product:retailer_item_id": product.id || product.slug,
    },
    twitter: {
      card: "summary_large_image",
      site: "@dilavia_by",
      creator: "@dilavia_by",
      title,
      description,
      images: product.images?.[0] || "",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: {
      canonical: `https://dilavia.by/catalog/${product.slug}`,
    },
  };
}

/**
 * Генерирует метаданные категории
 */
export function generateCategoryMetadata(
  categoryName: string,
  productsCount: number,
): Metadata {
  const title = `${categoryName} - купить в Минске | Dilavia`;
  const description = `Купить ${categoryName.toLowerCase()} в интернет-магазине Dilavia. ${productsCount} товаров в наличии. Доставка по всей Беларуси. Гарантия качества.`;

  return {
    title,
    description,
    keywords: [
      categoryName.toLowerCase(),
      `купить ${categoryName.toLowerCase()}`,
      `${categoryName.toLowerCase()} Минск`,
      "мебель",
      "интернет-магазин мебели",
      "Dilavia",
      "Беларусь",
    ].join(", "),
    openGraph: {
      title,
      description,
      url: `https://dilavia.by/catalog?category=${categoryName.toLowerCase()}`,
      type: "website",
      locale: "ru_RU",
      siteName: "Dilavia",
      images: [
        {
          url: "https://dilavia.by/images/background.png",
          width: 1200,
          height: 630,
          alt: `${categoryName} - мебель Dilavia`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@dilavia_by",
      creator: "@dilavia_by",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

/**
 * Генерирует метаданные для произвольной страницы
 */
export function generatePageMetadata(pageData: {
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
  type?: string;
  locale?: string;
}): Metadata {
  return {
    title: pageData.title,
    description: pageData.description,
    openGraph: {
      title: pageData.title,
      description: pageData.description,
      url: pageData.url,
      siteName: "Dilavia",
      images: pageData.imageUrl
        ? [
          {
            url: pageData.imageUrl,
            width: 1200,
            height: 630,
            alt: pageData.title,
          },
        ]
        : [
          {
            url: "https://dilavia.by/images/background.png",
            width: 1200,
            height: 630,
            alt: "Dilavia - Мебельная фабрика в Минске",
          },
        ],
      locale: pageData.locale || "ru_RU",
      type: (pageData.type as "website") || "website",
    },
    twitter: {
      card: "summary_large_image",
      site: "@dilavia_by",
      creator: "@dilavia_by",
      title: pageData.title,
      description: pageData.description,
      images: pageData.imageUrl
        ? [pageData.imageUrl]
        : ["https://dilavia.by/images/logo.svg"],
    },
  };
}

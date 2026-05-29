import type { Metadata } from "next";
import { APP_CONFIG } from "@/config/app.config";
import { SEO_CONFIG, DEFAULT_METADATA, DEFAULT_VIEWPORT } from "@/config/seo.config";
import type { SiteSettings } from "@/services/strapi/types";
import { getStrapiBaseUrl } from "@/lib/strapi/client";

export const defaultMetadata: Metadata = DEFAULT_METADATA;
export const viewport = DEFAULT_VIEWPORT;

// Хост Strapi (без /api) — для абсолютизации относительных media-URL.
const STRAPI_HOST = getStrapiBaseUrl().replace(/\/api\/?$/, "");

/** Абсолютный URL для медиа Strapi (относительные пути → хост Strapi). */
function absolutizeMedia(url: string | undefined | null): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${STRAPI_HOST}${url.startsWith("/") ? "" : "/"}${url}`;
}

/**
 * Корневые метаданные сайта, собранные из CMS (`site-settings`).
 * Источник истины — админка: defaultSeo (title/description/keywords),
 * favicon и ogDefaultImage. Всё, что не заполнено в CMS, берётся из
 * статичного DEFAULT_METADATA (аварийный fallback на уровне кода).
 */
export function rootMetadataFromCms(settings: SiteSettings): Metadata {
  const seo = settings.defaultSeo;

  const title = seo?.metaTitle?.trim() || undefined;
  const description =
    seo?.metaDescription?.trim() || settings.siteDescription?.trim() || undefined;
  const keywords =
    Array.isArray(seo?.keywords) && seo.keywords.length > 0
      ? seo.keywords.filter(Boolean).join(", ")
      : undefined;

  const faviconUrl = absolutizeMedia(settings.favicon?.url);
  const ogImageUrl =
    absolutizeMedia(settings.ogDefaultImage?.url) ||
    absolutizeMedia(seo?.shareImage?.url);

  const merged: Metadata = { ...DEFAULT_METADATA };

  if (title) {
    merged.title = title;
  }
  if (description) {
    merged.description = description;
  }
  if (keywords) {
    merged.keywords = keywords;
  }
  if (faviconUrl) {
    merged.icons = { icon: faviconUrl, shortcut: faviconUrl, apple: faviconUrl };
  }
  if (ogImageUrl) {
    merged.openGraph = {
      ...DEFAULT_METADATA.openGraph,
      images: [
        {
          url: ogImageUrl,
          width: settings.ogDefaultImage?.width ?? 1200,
          height: settings.ogDefaultImage?.height ?? 630,
          alt: title || settings.siteName,
        },
      ],
    };
    merged.twitter = {
      ...DEFAULT_METADATA.twitter,
      images: [ogImageUrl],
    };
  }

  return merged;
}

/**
 * Генерирует метаданные с переопределениями
 * @param overrides - переопределения для базовых метаданных
 * @returns объект метаданных
 */
export function generateMetadata(overrides: Partial<Metadata> = {}): Metadata {
  return {
    ...defaultMetadata,
    ...overrides,
  };
}

/**
 * Генерирует метаданные для страницы с динамическим canonical
 * @param seoData - SEO данные страницы
 * @param path - путь страницы
 * @returns объект метаданных
 */
export function generatePageMetadata(
  seoData: {
    title?: string;
    description?: string;
    keywords?: string;
    ogImage?: string;
    ogType?: "website" | "article";
    noindex?: boolean;
  },
  path: string = "/",
): Metadata {
  const canonical = path === "/" ? APP_CONFIG.baseUrl : `${APP_CONFIG.baseUrl}${path}`;

  return generateMetadata({
    title: seoData.title,
    description: seoData.description,
    keywords: seoData.keywords,
    alternates: {
      canonical,
    },
    openGraph: {
      url: canonical,
      title: seoData.title,
      description: seoData.description,
      type: seoData.ogType || "website",
      locale: SEO_CONFIG.locale,
      alternateLocale: [SEO_CONFIG.alternateLocale],
      siteName: APP_CONFIG.name,
      images: seoData.ogImage
        ? [
          {
            url: seoData.ogImage.startsWith("http")
              ? seoData.ogImage
              : `${APP_CONFIG.baseUrl}${seoData.ogImage.startsWith("/") ? "" : "/"}${seoData.ogImage}`,
            width: 1200,
            height: 630,
            alt: seoData.title || APP_CONFIG.name,
          },
        ]
        : [
          {
            url: SEO_CONFIG.openGraph.images?.[0]?.url || "",
            width: 1200,
            height: 630,
            alt: seoData.title || `${APP_CONFIG.name} - мебельная фабрика в Минске`,
          },
        ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@dilavia_by",
      creator: "@dilavia_by",
      title: seoData.title,
      description: seoData.description,
      images: seoData.ogImage ? [seoData.ogImage] : undefined,
    },
    robots: {
      index: !seoData.noindex,
      follow: !seoData.noindex,
    },
  });
}

// Re-export constants for backward compatibility if needed, 
// though direct import from config is preferred.
export const siteConfig = {
  name: APP_CONFIG.name,
  description: SEO_CONFIG.description,
  url: APP_CONFIG.baseUrl,
  ogImage: SEO_CONFIG.openGraph.images?.[0]?.url,
  keywords: [...SEO_CONFIG.keywords].join(", "),
  locale: SEO_CONFIG.locale,
} as const;

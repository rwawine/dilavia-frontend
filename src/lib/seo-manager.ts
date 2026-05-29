import type { Metadata } from "next";
import { APP_CONFIG } from "@/config/app.config";
import { SEO_CONFIG } from "@/config/seo.config";

export interface SeoData {
  title?: string;
  description?: string;
  keywords?: string;
  canonical?: string;
  ogImage?: string;
  ogType?:
  | "website"
  | "article"
  | "book"
  | "profile"
  | "music.song"
  | "music.album"
  | "music.playlist"
  | "music.radio_station"
  | "video.movie"
  | "video.episode"
  | "video.tv_show"
  | "video.other";
  structuredData?: Record<string, unknown>[];
  noindex?: boolean;
  nofollow?: boolean;
  twitterCard?: "summary" | "summary_large_image" | "app" | "player";
}

export interface PageSeoData extends SeoData {
  path: string;
  dynamic?: boolean;
}

/**
 * Генерирует метаданные для Next.js App Router
 */
export function generatePageMetadata(seoData: SeoData): Metadata {
  const {
    title,
    description,
    keywords,
    canonical,
    ogImage,
    ogType = "website",
    noindex,
    nofollow,
    twitterCard = "summary_large_image",
  } = seoData;

  // Формируем полный canonical URL
  const fullCanonical = canonical?.startsWith("http")
    ? canonical
    : canonical
      ? `${APP_CONFIG.baseUrl}${canonical}`
      : APP_CONFIG.baseUrl;

  // Формируем полный путь к изображению
  const fullOgImage = ogImage?.startsWith("http")
    ? ogImage
    : ogImage
      ? `${APP_CONFIG.baseUrl}${ogImage}`
      : `${APP_CONFIG.baseUrl}${SEO_CONFIG.openGraph.images?.[0]?.url}`;

  const metadata: Metadata = {
    title: title || SEO_CONFIG.title.default,
    description: description || SEO_CONFIG.description,
    keywords: keywords || [...SEO_CONFIG.keywords],
    authors: [{ name: APP_CONFIG.name }],
    creator: APP_CONFIG.name,
    openGraph: {
      type: ogType,
      locale: SEO_CONFIG.locale,
      url: fullCanonical,
      title: title || SEO_CONFIG.title.default,
      description: description || SEO_CONFIG.description,
      siteName: APP_CONFIG.name,
      images: [
        {
          url: fullOgImage,
          width: 1200,
          height: 630,
          alt: title || APP_CONFIG.name,
        },
      ],
    },
    twitter: {
      card: twitterCard,
      title: title || SEO_CONFIG.title.default,
      description: description || SEO_CONFIG.description,
      images: [fullOgImage],
    },
    robots: {
      index: !noindex,
      follow: !nofollow,
      googleBot: {
        index: !noindex,
        follow: !nofollow,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: {
      canonical: fullCanonical,
    },
    metadataBase: new URL(APP_CONFIG.baseUrl),
  };

  return metadata;
}

/**
 * Генерирует структурированные данные для страницы
 */
export function generateStructuredData(
  seoData: SeoData,
): Record<string, unknown>[] {
  const structuredData: Record<string, unknown>[] = [];

  // Добавляем базовые схемы для всех страниц
  structuredData.push({
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: seoData.title || APP_CONFIG.name,
    description: seoData.description || SEO_CONFIG.description,
    url: seoData.canonical || APP_CONFIG.baseUrl,
    inLanguage: "ru",
    isPartOf: {
      "@type": "WebSite",
      name: APP_CONFIG.name,
      url: APP_CONFIG.baseUrl,
    },
  });

  // Добавляем пользовательские структурированные данные
  if (seoData.structuredData) {
    structuredData.push(...seoData.structuredData);
  }

  return structuredData;
}

/**
 * Создает SEO-хук для клиентских компонентов
 */
export function createSeoHook() {
  return function usePageSeo(seoData: SeoData) {
    // В App Router используем generateMetadata в серверных компонентах
    // Этот хук предназначен для клиентских компонентов, которые могут обновлять SEO
    return {
      updateSeo: (newSeoData: Partial<SeoData>) => {
        // Логика обновления SEO на клиенте
        console.log("SEO updated:", { ...seoData, ...newSeoData });
      },
      currentSeo: seoData,
    };
  };
}

/**
 * Валидирует SEO-данные
 */
export function validateSeoData(seoData: SeoData): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!seoData.title || seoData.title.length < 10) {
    errors.push("Title должен содержать минимум 10 символов");
  }

  if (!seoData.description || seoData.description.length < 50) {
    errors.push("Description должен содержать минимум 50 символов");
  }

  if (seoData.description && seoData.description.length > 160) {
    errors.push("Description не должен превышать 160 символов");
  }

  if (
    seoData.canonical &&
    !seoData.canonical.startsWith("http") &&
    !seoData.canonical.startsWith("/")
  ) {
    errors.push("Canonical должен быть абсолютным URL или относительным путем");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Единый адаптер Strapi shared.seo (компонент CMS) → Next.js Metadata.
 *
 * Источник истины: компонент `shared.seo` в Strapi. На фронте мы НЕ хардкодим
 * SEO — всё редактируется в админке. Дефолты задаются на уровне `site-settings`
 * (`defaultSeo`), оверрайды — на уровне конкретного контента (product/blog-post/
 * page/about). Этот хелпер аккуратно мерджит CMS-данные с дефолтами и
 * добавляет canonical/robots/openGraph/twitter в Next-совместимом виде.
 *
 * Возвращает Metadata с заполненными:
 *   - title, description, keywords
 *   - alternates.canonical (всегда абсолютный URL)
 *   - openGraph.* (title, description, url, type, locale, siteName, images)
 *   - twitter.* (card, title, description, images)
 *   - robots (index/follow + googleBot)
 */

import type { Metadata } from "next";
import type { SeoComponent } from "@/services/strapi/types";
import { APP_CONFIG } from "@/config/app.config";
import { SEO_CONFIG } from "@/config/seo.config";

export interface SeoFallback {
  title?: string;
  description?: string;
  keywords?: string | string[];
  ogImageUrl?: string;
  ogType?: "website" | "article";
}

const OG_FALLBACK_URL = SEO_CONFIG.openGraph.images?.[0]?.url || "";
const SITE_NAME = APP_CONFIG.name;
const BASE_URL = APP_CONFIG.baseUrl.replace(/\/$/, "");

function absoluteUrl(input: string | undefined | null): string | undefined {
  if (!input) return undefined;
  if (input.startsWith("http://") || input.startsWith("https://")) return input;
  return `${BASE_URL}${input.startsWith("/") ? "" : "/"}${input}`;
}

function canonicalFor(path: string, override?: string | null): string {
  if (override) return absoluteUrl(override) ?? `${BASE_URL}/`;
  if (!path || path === "/") return `${BASE_URL}/`;
  return `${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function normalizeKeywords(
  cmsKeywords?: string[] | null,
  fallback?: string | string[],
): string | undefined {
  if (Array.isArray(cmsKeywords) && cmsKeywords.length > 0) {
    return cmsKeywords.filter(Boolean).join(", ");
  }
  if (Array.isArray(fallback)) return fallback.join(", ");
  return fallback || undefined;
}

function parseRobots(meta: string | null | undefined, preventIndexing?: boolean | null) {
  const noindex =
    preventIndexing === true ||
    (typeof meta === "string" && /noindex/i.test(meta));
  const nofollow = typeof meta === "string" && /nofollow/i.test(meta);
  return {
    index: !noindex,
    follow: !nofollow,
    googleBot: {
      index: !noindex,
      follow: !nofollow,
      "max-video-preview": -1,
      "max-image-preview": "large" as const,
      "max-snippet": -1,
    },
  };
}

function pickSocial(
  seo: SeoComponent | null | undefined,
  network: "Facebook" | "Twitter",
) {
  return seo?.metaSocial?.find((s) => s.socialNetwork === network);
}

/**
 * Главный хелпер. Принимает:
 *   - `seo`     — компонент `shared.seo` из CMS (может быть null).
 *   - `path`    — путь страницы (для canonical), например "/about".
 *   - `fallback`— значения, если CMS не заполнен (для постепенной миграции).
 */
export function seoFromCms(
  seo: SeoComponent | null | undefined,
  path: string,
  fallback: SeoFallback = {},
): Metadata {
  const title = seo?.metaTitle?.trim() || fallback.title;
  const description = seo?.metaDescription?.trim() || fallback.description;
  const keywords = normalizeKeywords(seo?.keywords ?? undefined, fallback.keywords);
  const canonical = canonicalFor(path, seo?.canonicalURL ?? undefined);

  const ogImage =
    absoluteUrl(seo?.shareImage?.url) ||
    absoluteUrl(fallback.ogImageUrl) ||
    OG_FALLBACK_URL;

  const ogType: "website" | "article" = fallback.ogType || "website";

  const fbSocial = pickSocial(seo, "Facebook");
  const twSocial = pickSocial(seo, "Twitter");

  const ogTitle = fbSocial?.title || title;
  const ogDescription = fbSocial?.description || description;
  const ogImageFromSocial = absoluteUrl(fbSocial?.image?.url);

  const twTitle = twSocial?.title || title;
  const twDescription = twSocial?.description || description;
  const twImageFromSocial = absoluteUrl(twSocial?.image?.url);

  return {
    title,
    description,
    keywords,
    alternates: { canonical },
    openGraph: {
      type: ogType,
      siteName: SITE_NAME,
      locale: SEO_CONFIG.locale,
      alternateLocale: [SEO_CONFIG.alternateLocale],
      url: canonical,
      title: ogTitle,
      description: ogDescription,
      images: [
        {
          url: ogImageFromSocial || ogImage,
          width: 1200,
          height: 630,
          alt: ogTitle || SITE_NAME,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: SEO_CONFIG.twitter.site,
      creator: SEO_CONFIG.twitter.creator,
      title: twTitle,
      description: twDescription,
      images: [twImageFromSocial || ogImage],
    },
    robots: parseRobots(seo?.metaRobots, seo?.preventIndexing),
  };
}

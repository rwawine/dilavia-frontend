/**
 * Маппинг shared.seo из Strapi в Next.js Metadata.
 * Используется на страницах продукта, блога и кастомных страницах,
 * чтобы единообразно собирать meta-теги, canonical и Open Graph.
 */

import type { Metadata } from "next";
import { APP_CONFIG } from "@/config/app.config";
import type { SeoComponent } from "@/services/strapi/types";

interface MapOptions {
  /** Путь страницы относительно корня для построения canonical (`/contacts`, `/blog/post-slug`). */
  path: string;
  /** Запасные значения, если соответствующие поля seo не заполнены. */
  fallback?: {
    title?: string;
    description?: string;
    image?: string;
  };
  /** Тип Open Graph: article для статей блога, website по умолчанию. */
  ogType?: "website" | "article";
}

const STRAPI_HOST = (
  process.env.NEXT_PUBLIC_STRAPI_URL || "https://admin.dilavia.by/api"
).replace(/\/api\/?$/, "");

function absolutizeMedia(url: string | undefined): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${STRAPI_HOST}${url.startsWith("/") ? "" : "/"}${url}`;
}

export function mapStrapiSeoToMetadata(
  seo: SeoComponent | null | undefined,
  opts: MapOptions,
): Metadata {
  const base = APP_CONFIG.baseUrl.replace(/\/$/, "");
  const canonical =
    seo?.canonicalURL ||
    (opts.path === "/" ? base : `${base}${opts.path.startsWith("/") ? "" : "/"}${opts.path}`);

  const title = seo?.metaTitle ?? opts.fallback?.title;
  const description = seo?.metaDescription ?? opts.fallback?.description;
  const ogImage =
    absolutizeMedia(seo?.shareImage?.url) ??
    absolutizeMedia(seo?.metaSocial?.find((s) => s.socialNetwork === "Facebook")?.image?.url) ??
    opts.fallback?.image;

  const keywords = Array.isArray(seo?.keywords)
    ? seo!.keywords.join(", ")
    : (seo?.keywords as string | undefined);

  const robots = seo?.preventIndexing
    ? "noindex, nofollow"
    : seo?.metaRobots ?? undefined;

  return {
    title,
    description,
    keywords,
    alternates: { canonical },
    openGraph: {
      url: canonical,
      title,
      description,
      type: opts.ogType ?? "website",
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
    robots: robots ?? undefined,
  };
}

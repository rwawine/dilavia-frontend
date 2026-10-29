import { BlogPost, getPostThumbnail } from "@/entities/blog";
import { seoFromCms } from "@/shared/lib/seo/fromCms";
import { APP_CONFIG } from "@/config/app.config";
import type { SeoComponent } from "@/services/strapi/types";
import { Metadata } from "next";
import { JsonLd } from "@/shared/seo/JsonLd";

/**
 * Превращает post.seo (Strapi shared.seo) в Next Metadata.
 * Fallback — title/excerpt/coverImage самого поста, если SEO-блок пуст.
 */
export function generateBlogMetadata(post: BlogPost): Metadata {
  const coverUrl = getPostThumbnail(post) || undefined;
  const postPath = `/blog/${post.slug}`;
  const cmsSeo = (post.seo as SeoComponent | null) ?? null;
  // Ручной canonicalURL из CMS бывает ошибочным (напр. без «/blog/») — тогда
  // страница указывает на несуществующий URL и выпадает из индекса. Принимаем
  // только override, ведущий на саму статью.
  const seo =
    cmsSeo?.canonicalURL && !cmsSeo.canonicalURL.replace(/\/$/, "").endsWith(postPath)
      ? { ...cmsSeo, canonicalURL: null }
      : cmsSeo;
  return seoFromCms(
    seo,
    `/blog/${post.slug}`,
    {
      title: post.title,
      description: post.excerpt || post.description,
      ogImageUrl: coverUrl,
      ogType: "article",
    },
  );
}

export function BlogSchema({ post }: { post: BlogPost }) {
  const publishedDate = post.publishedAt || post.createdAt;
  const modifiedDate = post.updatedAt || publishedDate;
  const imageUrl =
    getPostThumbnail(post) ||
    `${APP_CONFIG.baseUrl}/og-image.jpg`;
  const description = post.excerpt || post.description || post.title;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description,
    image: [imageUrl],
    datePublished: publishedDate,
    dateModified: modifiedDate,
    author: {
      "@type": "Organization",
      name: APP_CONFIG.name,
      url: APP_CONFIG.baseUrl,
    },
    publisher: {
      "@type": "Organization",
      name: APP_CONFIG.name,
      logo: {
        "@type": "ImageObject",
        url: `${APP_CONFIG.baseUrl}/images/logo.svg`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${APP_CONFIG.baseUrl}/blog/${post.slug}`,
    },
  };

  return <JsonLd data={articleSchema} />;
}

export function BlogListSchema({ posts }: { posts: BlogPost[] }) {
  const listSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `Блог мебельной фабрики ${APP_CONFIG.name}`,
    description:
      "Полезные статьи о выборе мебели, дизайне интерьера и тенденциях.",
    url: `${APP_CONFIG.baseUrl}/blog`,
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      url: `${APP_CONFIG.baseUrl}/blog/${post.slug}`,
      datePublished: post.publishedAt || post.createdAt,
    })),
  };

  return <JsonLd data={listSchema} />;
}

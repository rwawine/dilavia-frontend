/**
 * Динамический sitemap.xml.
 * Все источники — Strapi:
 *   - category-page → корневые категории и подкатегории каталога
 *   - product       → товары (URL строится через category-page.categoryCode → slug)
 *   - blog-post     → статьи блога
 *
 * /catalog — полноценная хаб-страница каталога (список корневых категорий),
 *   индексируется и служит точкой входа для internal linking (НЕ редирект).
 */
import type { MetadataRoute } from "next";
import { fetchProducts } from "@/entities/product";
import { fetchBlogPosts } from "@/entities/blog";
import { fetchCategoryPages } from "@/services/categoryPage";
import { APP_CONFIG } from "@/config/app.config";

const BASE_URL = APP_CONFIG.baseUrl.replace(/\/$/, "");

// ISR: пересобирается раз в час. On-demand revalidation по тегу "sitemap"
// триггерится lifecycle-хуками Strapi на изменения product/blog-post/category-page.
export const revalidate = 3600;
export const fetchCache = "default-cache";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // 1) Статические маршруты. /catalog — индексируемый хаб каталога (включаем).
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`,         lastModified: now, changeFrequency: "weekly",  priority: 1.0 },
    { url: `${BASE_URL}/catalog`,  lastModified: now, changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/about`,    lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/contacts`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/delivery`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/reviews`,  lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/blog`,     lastModified: now, changeFrequency: "weekly",  priority: 0.7 },
  ];

  // 2) Категории и подкатегории из CMS.
  let categoryRoutes: MetadataRoute.Sitemap = [];
  try {
    const categoryPages = await fetchCategoryPages();
    categoryRoutes = categoryPages.map((cp) => {
      const path = cp.parent?.slug
        ? `/catalog/${cp.parent.slug}/${cp.slug}`
        : `/catalog/${cp.slug}`;
      return {
        url: `${BASE_URL}${path}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        // Корневые — выше приоритетом, подкатегории — чуть ниже.
        priority: cp.parent ? 0.8 : 0.9,
      };
    });
  } catch (error) {
    console.error("[sitemap] category-pages fetch failed:", error);
  }

  // 3) Товары: product.category.code = slug категории (relation на category-page).
  let productRoutes: MetadataRoute.Sitemap = [];
  try {
    const products = await fetchProducts();
    productRoutes = products
      .filter((p) => !!p.slug && !!p.category?.code)
      .map((p) => ({
        url: `${BASE_URL}/catalog/${p.category!.code}/${p.slug}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }));
  } catch (error) {
    console.error("[sitemap] products fetch failed:", error);
  }

  // 4) Блог-посты
  let blogRoutes: MetadataRoute.Sitemap = [];
  try {
    const { data: posts } = await fetchBlogPosts(1, 100);
    blogRoutes = posts.map((post) => ({
      url: `${BASE_URL}/blog/${post.slug}`,
      lastModified: post.updatedAt ? new Date(post.updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.6,
    }));
  } catch (error) {
    console.error("[sitemap] blog fetch failed:", error);
  }

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...productRoutes,
    ...blogRoutes,
  ];
}

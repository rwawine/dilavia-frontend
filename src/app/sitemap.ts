/**
 * Динамический sitemap.xml.
 * Все источники — Strapi:
 *   - category-page → корневые категории и подкатегории каталога
 *   - product       → товары (URL строится через category-page.categoryCode → slug)
 *   - blog-post     → статьи блога
 *
 * /catalog — полноценная хаб-страница каталога (список корневых категорий),
 *   индексируется и служит точкой входа для internal linking (НЕ редирект).
 *
 * lastModified — реальная дата изменения записи в CMS (updatedAt). У страниц
 * без собственной даты (about/contacts/delivery/reviews) поле опущено: лучше
 * не указывать lastmod, чем отдавать Google ложный «обновлено сейчас».
 */
import type { MetadataRoute } from "next";
import { fetchProducts } from "@/entities/product";
import { fetchBlogPosts } from "@/entities/blog";
import { fetchCategoryPages } from "@/services/categoryPage";
import {
  fetchCategoryDates,
  fetchProductDates,
  latestDate,
} from "@/services/sitemapDates";
import { getTopicItems } from "@/features/catalog-topics/data";
import { TOPICS, MIN_TOPIC_ITEMS } from "@/features/catalog-topics/topics";
import { APP_CONFIG } from "@/config/app.config";

const BASE_URL = APP_CONFIG.baseUrl.replace(/\/$/, "");

// ISR: пересобирается раз в час. On-demand revalidation по тегу "sitemap"
// триггерится lifecycle-хуками Strapi на изменения product/blog-post/category-page.
export const revalidate = 3600;
export const fetchCache = "default-cache";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [productDates, categoryDates] = await Promise.all([
    fetchProductDates().catch(() => new Map<string, Date>()),
    fetchCategoryDates().catch(() => new Map<string, Date>()),
  ]);

  // 1) Блог-посты (нужны раньше остальных: от них зависит lastmod хаба /blog).
  let blogRoutes: MetadataRoute.Sitemap = [];
  try {
    const { data: posts } = await fetchBlogPosts(1, 100);
    blogRoutes = posts.map((post) => ({
      url: `${BASE_URL}/blog/${post.slug}`,
      lastModified: post.updatedAt ? new Date(post.updatedAt) : undefined,
      changeFrequency: "weekly",
      priority: 0.6,
    }));
  } catch (error) {
    console.error("[sitemap] blog fetch failed:", error);
  }

  const blogLatest = latestDate(blogRoutes.map((r) => r.lastModified as Date | undefined));
  const catalogLatest = latestDate([
    ...productDates.values(),
    ...categoryDates.values(),
  ]);

  // 2) Статические маршруты. /catalog — индексируемый хаб каталога (включаем).
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`,         lastModified: latestDate([catalogLatest, blogLatest]), changeFrequency: "weekly",  priority: 1.0 },
    { url: `${BASE_URL}/catalog`,  lastModified: catalogLatest, changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/mebel-na-zakaz`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/about`,    changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/contacts`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/delivery`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/rassrochka`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/garantiya`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/showroom`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/reviews`,  changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/blog`,     lastModified: blogLatest, changeFrequency: "weekly",  priority: 0.7 },
  ];

  // 3) Категории и подкатегории из CMS.
  let categoryRoutes: MetadataRoute.Sitemap = [];
  try {
    const categoryPages = await fetchCategoryPages();
    categoryRoutes = categoryPages.map((cp) => {
      const path = cp.parent?.slug
        ? `/catalog/${cp.parent.slug}/${cp.slug}`
        : `/catalog/${cp.slug}`;
      return {
        url: `${BASE_URL}${path}`,
        lastModified: categoryDates.get(cp.slug),
        changeFrequency: "weekly" as const,
        // Корневые — выше приоритетом, подкатегории — чуть ниже.
        priority: cp.parent ? 0.8 : 0.9,
      };
    });
  } catch (error) {
    console.error("[sitemap] category-pages fetch failed:", error);
  }

  // 4) Товары: product.category.code = slug категории (relation на category-page).
  let productRoutes: MetadataRoute.Sitemap = [];
  try {
    const products = await fetchProducts();
    productRoutes = products
      .filter((p) => !!p.slug && !!p.category?.code)
      .map((p) => ({
        url: `${BASE_URL}/catalog/${p.category!.code}/${p.slug}`,
        lastModified: productDates.get(p.slug),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }));
  } catch (error) {
    console.error("[sitemap] products fetch failed:", error);
  }

  // 5) Подборки диванов (только непустые — как и на самих страницах).
  let topicRoutes: MetadataRoute.Sitemap = [];
  try {
    const counts = await Promise.all(TOPICS.map((t) => getTopicItems(t)));
    topicRoutes = TOPICS.filter((_, i) => counts[i].length >= MIN_TOPIC_ITEMS).map((t) => ({
      url: `${BASE_URL}/catalog/${t.category}/${t.key}`,
      lastModified: catalogLatest,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
  } catch (error) {
    console.error("[sitemap] topics failed:", error);
  }

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...topicRoutes,
    ...productRoutes,
    ...blogRoutes,
  ];
}

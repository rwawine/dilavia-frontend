/**
 * Блок «Из нашего каталога» под статьёй блога — внутренняя перелинковка
 * информационного трафика на коммерческие страницы. Серверный, ISR-совместимый.
 * Категория выбирается по теме статьи (по умолчанию — диваны); товары — самые
 * популярные в категории. Нет товаров / ошибка CMS → блок не рендерится.
 */

import Link from "next/link";
import { getProductsByCategorySlug } from "@/entities/product";
import { FeaturedProducts } from "@/widgets/featured-products/FeaturedProducts";
import type { FeaturedProductCard } from "@/services/strapi/types";
import styles from "./BlogProducts.module.css";

const LIMIT = 4;

interface Topic {
  slug: string;
  title: string;
  linkLabel: string;
  pattern: RegExp;
}

const TOPICS: Topic[] = [
  {
    slug: "krovati",
    title: "Кровати из нашего каталога",
    linkLabel: "Все кровати",
    pattern: /кроват|матрас|спальн/i,
  },
  {
    slug: "kresla",
    title: "Кресла из нашего каталога",
    linkLabel: "Все кресла",
    pattern: /кресл/i,
  },
];

const DEFAULT_TOPIC: Topic = {
  slug: "divany",
  title: "Диваны из нашего каталога",
  linkLabel: "Все диваны",
  pattern: /./,
};

function pickTopic(text: string): Topic {
  return TOPICS.find((t) => t.pattern.test(text)) ?? DEFAULT_TOPIC;
}

export async function BlogProducts({ postTitle }: { postTitle: string }) {
  const topic = pickTopic(postTitle);

  let cards: FeaturedProductCard[] = [];
  try {
    const products = await getProductsByCategorySlug(topic.slug);
    cards = products
      .slice()
      .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
      .slice(0, LIMIT)
      .map((p) => ({
        slug: p.slug,
        name: p.name,
        price: p.price,
        images: p.images?.[0] ? [{ url: p.images[0] }] : null,
        categoryPage: { slug: p.category?.code ?? topic.slug },
      }));
  } catch (error) {
    console.error("[BlogProducts] failed to load products:", error);
    return null;
  }

  if (cards.length === 0) return null;

  return (
    <aside className={styles.wrap}>
      <FeaturedProducts products={cards} title={topic.title} />
      <Link href={`/catalog/${topic.slug}`} className={styles.more}>
        {topic.linkLabel} →
      </Link>
    </aside>
  );
}

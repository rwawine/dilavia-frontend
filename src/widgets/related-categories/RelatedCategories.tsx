/**
 * Блок внутренней перелинковки «Смотрите также» — серверный, SEO-ориентированный.
 * Данные из category-page.relatedCategories (scoped: slug/title/shortDescription/
 * coverImage.url/parent.slug). Краулящиеся ссылки, лёгкая разметка. Пусто → не рендерится.
 *
 * URL строится из собственного parent карточки: вложенная → /catalog/<parent>/<slug>,
 * корневая → /catalog/<slug>. Это корректно независимо от того, где сидит related.
 */

import Link from "next/link";
import Image from "next/image";
import type { RelatedCategoryCard } from "@/services/strapi/types";
import styles from "./RelatedCategories.module.css";

function categoryHref(c: RelatedCategoryCard): string {
  return c.parent?.slug
    ? `/catalog/${c.parent.slug}/${c.slug}`
    : `/catalog/${c.slug}`;
}

interface Props {
  categories?: RelatedCategoryCard[] | null;
  title?: string;
}

export function RelatedCategories({
  categories,
  title = "Смотрите также",
}: Props) {
  const items = (categories ?? []).filter((c) => c?.slug && c?.title);
  if (items.length === 0) return null;

  return (
    <nav className={styles.block} aria-label={title}>
      <h2 className={styles.title}>{title}</h2>
      <ul className={styles.grid}>
        {items.map((c) => {
          const img = c.coverImage?.url;
          return (
            <li key={c.slug} className={styles.card}>
              <Link href={categoryHref(c)} className={styles.link}>
                {img && (
                  <span className={styles.imageWrap}>
                    <Image
                      src={img}
                      alt={c.title}
                      fill
                      className={styles.image}
                      sizes="(max-width: 768px) 50vw, 220px"
                    />
                  </span>
                )}
                <span className={styles.body}>
                  <span className={styles.name}>{c.title}</span>
                  {c.shortDescription && (
                    <span className={styles.desc}>{c.shortDescription}</span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

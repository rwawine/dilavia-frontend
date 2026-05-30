/**
 * Секция главной `sections.categories-grid` — сетка категорий каталога.
 * Данные: relation на category-page (slug/title/shortDescription/coverImage/parent.slug).
 * Серверный, SEO-ориентированный (краулящиеся ссылки). Пусто → не рендерится.
 */

import Link from "next/link";
import Image from "next/image";
import { Container } from "@/shared/ui/Container";
import type { HomeCategoryCard } from "@/services/strapi/types";
import styles from "./HomeSections.module.css";

function categoryHref(c: HomeCategoryCard): string {
  return c.parent?.slug
    ? `/catalog/${c.parent.slug}/${c.slug}`
    : `/catalog/${c.slug}`;
}

export function CategoriesGridSection({
  title,
  categories,
  anchor,
}: {
  title?: string;
  categories?: HomeCategoryCard[] | null;
  anchor?: string;
}) {
  const items = (categories ?? []).filter((c) => c?.slug);
  if (items.length === 0) return null;

  return (
    <Container as="section" className={styles.section} id={anchor}>
      {title ? <h2 className={styles.heading}>{title}</h2> : null}
      <ul className={styles.catGrid}>
        {items.map((c) => {
          const img = c.coverImage?.url;
          const name = c.title ?? c.slug;
          return (
            <li key={c.slug} className={styles.catCard}>
              <Link href={categoryHref(c)} className={styles.catLink}>
                {img ? (
                  <span className={styles.catImageWrap}>
                    <Image
                      src={img}
                      alt={name}
                      fill
                      className={styles.catImage}
                      sizes="(max-width: 768px) 50vw, 240px"
                    />
                  </span>
                ) : null}
                <span className={styles.catBody}>
                  <span className={styles.catName}>{name}</span>
                  {c.shortDescription ? (
                    <span className={styles.catDesc}>{c.shortDescription}</span>
                  ) : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Container>
  );
}

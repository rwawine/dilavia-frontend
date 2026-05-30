/**
 * Блок «Хиты категории» — серверный, ISR-совместимый, без клиентской гидрации.
 * Данные из category-page.featuredProducts (scoped populate: slug/name/price/
 * images.url/categoryPage.slug). Пустой список → блок не рендерится (graceful).
 */

import Link from "next/link";
import Image from "next/image";
import type { FeaturedProductCard } from "@/services/strapi/types";
import styles from "./FeaturedProducts.module.css";

const PLACEHOLDER = "/images/no-image.png";

function productHref(p: FeaturedProductCard): string {
  const cat = p.categoryPage?.slug;
  // categoryPage.slug → канонический URL без редиректа; иначе сервер 308-редиректит.
  return cat ? `/catalog/${cat}/${p.slug}` : `/catalog/${p.slug}`;
}

function formatPrice(value?: number | null): string | null {
  if (value == null || !Number.isFinite(value)) return null;
  return `${Math.round(value).toLocaleString("ru-RU")} р.`;
}

interface Props {
  products?: FeaturedProductCard[] | null;
  title?: string;
}

export function FeaturedProducts({ products, title = "Хиты категории" }: Props) {
  const items = (products ?? []).filter((p) => p?.slug && p?.name);
  if (items.length === 0) return null;

  return (
    <section className={styles.block} aria-label={title}>
      <h2 className={styles.title}>{title}</h2>
      <ul className={styles.grid}>
        {items.map((p) => {
          const img = p.images?.[0]?.url || PLACEHOLDER;
          const current = formatPrice(p.price?.current);
          const old = formatPrice(p.price?.old);
          return (
            <li key={p.slug} className={styles.card}>
              <Link href={productHref(p)} className={styles.link}>
                <span className={styles.imageWrap}>
                  <Image
                    src={img}
                    alt={p.name}
                    fill
                    className={styles.image}
                    sizes="(max-width: 768px) 50vw, 180px"
                  />
                </span>
                <span className={styles.name}>{p.name}</span>
                {current && (
                  <span className={styles.priceRow}>
                    <span className={styles.price}>{current}</span>
                    {old && <span className={styles.oldPrice}>{old}</span>}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

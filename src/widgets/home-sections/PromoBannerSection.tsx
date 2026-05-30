/**
 * Секция главной `sections.promo-banner` — промо-баннер с фоном, текстом и CTA.
 * Если `showUntil` < now — баннер не рендерится (Strapi отдаёт его всё равно).
 * Серверный.
 */

import Image from "next/image";
import { Container } from "@/shared/ui/Container";
import type { StrapiMedia, HomeCta } from "@/services/strapi/types";
import { HomeCtaLink } from "./HomeCtaLink";
import styles from "./HomeSections.module.css";

export function PromoBannerSection({
  title,
  text,
  bgColor,
  showUntil,
  image,
  cta,
  anchor,
}: {
  title?: string;
  text?: string;
  bgColor?: string | null;
  showUntil?: string | null;
  image?: StrapiMedia | null;
  cta?: HomeCta | null;
  anchor?: string;
}) {
  // Скрываем просроченный баннер на стороне фронта.
  if (showUntil) {
    const until = new Date(showUntil).getTime();
    if (Number.isFinite(until) && until < Date.now()) return null;
  }
  if (!title && !text && !image?.url) return null;

  const img = image?.url;
  return (
    <Container as="section" className={styles.section} id={anchor}>
      <div
        className={`${styles.promo} ${img ? styles.hasImage : ""}`}
        style={bgColor ? { backgroundColor: bgColor } : undefined}
      >
        <div>
          {title ? <p className={styles.promoTitle}>{title}</p> : null}
          {text ? <p className={styles.promoText}>{text}</p> : null}
          <HomeCtaLink cta={cta} />
        </div>
        {img ? (
          <div className={styles.promoImageWrap}>
            <Image
              src={img}
              alt={image?.alternativeText ?? title ?? ""}
              fill
              className={styles.promoImage}
              sizes="(max-width: 768px) 100vw, 40vw"
            />
          </div>
        ) : null}
      </div>
    </Container>
  );
}

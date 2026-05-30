/**
 * Секция главной `sections.about-teaser` — тизер «о компании» с rich-text и CTA.
 * Серверный. `text` — blocks (rich text) из CMS.
 */

import Image from "next/image";
import { Container } from "@/shared/ui/Container";
import { RichTextRenderer } from "@/shared/ui/RichTextRenderer";
import type { StrapiMedia, HomeCta } from "@/services/strapi/types";
import { HomeCtaLink } from "./HomeCtaLink";
import styles from "./HomeSections.module.css";

export function AboutTeaserSection({
  title,
  text,
  image,
  cta,
  anchor,
}: {
  title?: string;
  text?: unknown;
  image?: StrapiMedia | null;
  cta?: HomeCta | null;
  anchor?: string;
}) {
  if (!title && !text && !image?.url) return null;
  const img = image?.url;

  return (
    <Container as="section" className={styles.section} id={anchor}>
      <div className={`${styles.about} ${img ? styles.hasImage : ""}`}>
        <div className={styles.aboutBody}>
          {title ? <h2 className={styles.heading}>{title}</h2> : null}
          {text ? <RichTextRenderer content={text} /> : null}
          <HomeCtaLink cta={cta} defaultVariant="secondary" />
        </div>
        {img ? (
          <div className={styles.aboutImageWrap}>
            <Image
              src={img}
              alt={image?.alternativeText ?? title ?? ""}
              fill
              className={styles.aboutImage}
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        ) : null}
      </div>
    </Container>
  );
}

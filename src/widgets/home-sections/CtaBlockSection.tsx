/**
 * Секция главной `sections.cta-block` — центрированный призыв к действию.
 * Серверный.
 */

import { Container } from "@/shared/ui/Container";
import type { HomeCta } from "@/services/strapi/types";
import { HomeCtaLink } from "./HomeCtaLink";
import styles from "./HomeSections.module.css";

export function CtaBlockSection({
  title,
  text,
  cta,
  anchor,
}: {
  title?: string;
  text?: string;
  cta?: HomeCta | null;
  anchor?: string;
}) {
  if (!title && !text && !cta) return null;

  return (
    <Container as="section" className={styles.section} id={anchor}>
      <div className={styles.ctaBlock}>
        {title ? <p className={styles.ctaBlockTitle}>{title}</p> : null}
        {text ? <p className={styles.ctaBlockText}>{text}</p> : null}
        <HomeCtaLink cta={cta} />
      </div>
    </Container>
  );
}

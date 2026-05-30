/**
 * CTA-кнопка секций главной. Серверный компонент.
 * Внешние ссылки открываются в новой вкладке с rel=noopener.
 */

import Link from "next/link";
import type { HomeCta } from "@/services/strapi/types";
import styles from "./HomeSections.module.css";

const VARIANT_CLASS: Record<NonNullable<HomeCta["variant"]>, string> = {
  primary: styles.ctaPrimary,
  secondary: styles.ctaSecondary,
  muted: styles.ctaMuted,
};

export function HomeCtaLink({
  cta,
  defaultVariant = "primary",
}: {
  cta?: HomeCta | null;
  defaultVariant?: NonNullable<HomeCta["variant"]>;
}) {
  if (!cta?.url || !cta?.label) return null;
  const variantClass = VARIANT_CLASS[cta.variant ?? defaultVariant];
  const className = `${styles.cta} ${variantClass}`;

  if (cta.isExternal) {
    return (
      <a
        href={cta.url}
        className={className}
        target="_blank"
        rel="noopener noreferrer"
      >
        {cta.label}
      </a>
    );
  }
  return (
    <Link href={cta.url} className={className}>
      {cta.label}
    </Link>
  );
}

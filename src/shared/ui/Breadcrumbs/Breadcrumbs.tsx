import React from "react";
import Link from "next/link";
import styles from "./Breadcrumbs.module.css";
import { APP_CONFIG } from "@/config/app.config";

import { BreadcrumbItem } from "@/types";

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  /** Если true, компонент НЕ будет генерировать JSON-LD Schema (для страниц, где Schema генерируется отдельно) */
  skipSchema?: boolean;
}

export function Breadcrumbs({ items, skipSchema = false }: BreadcrumbsProps) {
  if (!items || items.length === 0) {
    return null;
  }

  // Генерируем структурированные данные для хлебных крошек с абсолютными URL
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: item.href?.startsWith("http")
        ? item.href
        : `${APP_CONFIG.baseUrl}${item.href}`,
    })),
  };

  return (
    <>
      {!skipSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}
      <nav className={styles.breadcrumbs} aria-label="Хлебные крошки">
        <ol className={styles.breadcrumbs__list}>
          {items.map((item, index) => (
            <li key={index} className={styles.breadcrumbs__item}>
              {index === items.length - 1 ? (
                <span
                  className={styles.breadcrumbs__current}
                  aria-current="page"
                >
                  {item.label}
                </span>
              ) : (
                <>
                  <Link
                    href={item.href || "/"}
                    className={styles.breadcrumbs__link}
                  >
                    {item.label}
                  </Link>
                  <span className={styles.breadcrumbs__separator}>/</span>
                </>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

export default Breadcrumbs;

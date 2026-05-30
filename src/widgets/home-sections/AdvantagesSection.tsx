/**
 * Секция главной `sections.advantages` — преимущества с иконками (media).
 * Серверный. Пусто → не рендерится.
 */

import Image from "next/image";
import { Container } from "@/shared/ui/Container";
import type { StrapiMedia } from "@/services/strapi/client";
import styles from "./HomeSections.module.css";

interface AdvantageItem {
  icon?: StrapiMedia | null;
  title: string;
  text?: string;
}

export function AdvantagesSection({
  title,
  items,
  anchor,
}: {
  title?: string;
  items?: AdvantageItem[] | null;
  anchor?: string;
}) {
  const list = (items ?? []).filter((i) => i?.title);
  if (list.length === 0) return null;

  return (
    <Container as="section" className={styles.section} id={anchor}>
      {title ? <h2 className={styles.heading}>{title}</h2> : null}
      <div className={styles.advGrid}>
        {list.map((item, idx) => (
          <div key={idx} className={styles.advItem}>
            {item.icon?.url ? (
              <Image
                src={item.icon.url}
                alt={item.icon.alternativeText ?? ""}
                className={styles.advIcon}
                width={48}
                height={48}
              />
            ) : null}
            <h3 className={styles.advTitle}>{item.title}</h3>
            {item.text ? <p className={styles.advText}>{item.text}</p> : null}
          </div>
        ))}
      </div>
    </Container>
  );
}

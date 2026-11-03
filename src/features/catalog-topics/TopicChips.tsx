import Link from "next/link";
import { chipsFor, type TopicCategory } from "./topics";
import styles from "./TopicLanding.module.css";

/** Ряд «Популярные запросы»: внутренняя перелинковка на подборки диванов. */
export function TopicChips({
  category = "divany",
  activeHref,
}: {
  category?: TopicCategory;
  activeHref?: string;
}) {
  return (
    <nav className={styles.chipsWrap} aria-label="Популярные запросы">
      <span className={styles.chipsLabel}>Популярные запросы:</span>
      <div className={styles.chips}>
        {chipsFor(category).map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className={`${styles.chip} ${activeHref === c.href ? styles.chipActive : ""}`}
          >
            {c.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

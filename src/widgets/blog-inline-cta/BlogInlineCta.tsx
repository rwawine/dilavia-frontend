/**
 * Короткий блок в середине статьи блога: читатель, который не дочитает до конца,
 * всё равно видит, куда перейти (каталог по теме) и как заказать по своим размерам.
 * Серверный, без данных из CMS — ничего не может сломаться.
 */

import Link from "next/link";
import styles from "./BlogInlineCta.module.css";

interface Topic {
  pattern: RegExp;
  text: string;
  catalogHref: string;
  catalogLabel: string;
}

const TOPICS: Topic[] = [
  {
    pattern: /кроват|матрас|спальн/i,
    text: "Выбираете кровать? Изготовим по вашим размерам, срок до 35 рабочих дней, гарантия 18 месяцев.",
    catalogHref: "/catalog/krovati",
    catalogLabel: "Смотреть кровати",
  },
  {
    pattern: /кресл/i,
    text: "Выбираете кресло? Покажем модели в шоуруме и изготовим под ваш интерьер.",
    catalogHref: "/catalog/kresla",
    catalogLabel: "Смотреть кресла",
  },
];

const DEFAULT_TOPIC: Topic = {
  pattern: /./,
  text: "Выбираете диван? Изготовим на фабрике в Минске по вашим размерам, срок до 35 рабочих дней, гарантия 18 месяцев.",
  catalogHref: "/catalog/divany",
  catalogLabel: "Смотреть диваны",
};

export function BlogInlineCta({ title }: { title: string }) {
  const topic = TOPICS.find((t) => t.pattern.test(title)) ?? DEFAULT_TOPIC;
  return (
    <aside className={styles.box} aria-label="Подбор мебели">
      <p className={styles.text}>{topic.text}</p>
      <div className={styles.actions}>
        <Link href={topic.catalogHref} className={styles.primary}>
          {topic.catalogLabel}
        </Link>
        <Link href="/mebel-na-zakaz#zayavka" className={styles.secondary}>
          Заказать по своим размерам
        </Link>
      </div>
    </aside>
  );
}

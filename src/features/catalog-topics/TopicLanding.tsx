import Link from "next/link";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Container } from "@/shared/ui/Container";
import { JsonLd } from "@/shared/seo/JsonLd";
import { APP_CONFIG } from "@/config/app.config";
import type { Product } from "@/entities/product";
import { TopicGrid } from "./TopicGrid";
import { TopicChips } from "./TopicChips";
import { CATEGORY_META, type Topic, type TopicSofa } from "./topics";
import styles from "./TopicLanding.module.css";

const fmt = (n: number) => `${Math.round(n).toLocaleString("ru-RU")} BYN`;

export function TopicLanding({
  topic,
  sofas,
  products,
}: {
  topic: Topic;
  sofas: TopicSofa[];
  products: Product[];
}) {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const cards = sofas.map((s) => bySlug.get(s.slug)).filter((p): p is Product => !!p);
  const min = Math.min(...sofas.map((s) => s.price).filter((p) => p > 0));
  const meta = CATEGORY_META[topic.category];
  const path = `/catalog/${topic.category}/${topic.key}`;
  const note = topic.note?.(sofas);
  const url = `${APP_CONFIG.baseUrl}${path}`;

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: topic.h1,
    url,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: sofas.length,
      itemListElement: sofas.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${APP_CONFIG.baseUrl}/catalog/${topic.category}/${s.slug}`,
        name: s.name,
      })),
    },
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: topic.faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <Container>
      <div className={styles.wrap}>
        <JsonLd data={collectionLd} />
        <JsonLd data={faqLd} />
        <PageHeader
          breadcrumbs={[
            { label: "Главная", href: "/" },
            { label: "Каталог", href: "/catalog" },
            { label: meta.title, href: meta.path },
            { label: topic.navTitle, href: path },
          ]}
          title={topic.h1}
        />

        <p className={styles.lead}>{topic.intro}</p>

        <TopicChips category={topic.category} activeHref={path} />

        {note ? <p className={styles.note}>{note}</p> : null}

        <div className={styles.toolbar}>
          <span className={styles.count}>
            {sofas.length} {sofas.length === 1 ? "модель" : "моделей"}
            {Number.isFinite(min) ? ` · от ${fmt(min)}` : ""}
          </span>
        </div>

        <TopicGrid products={cards} />

        <section className={styles.textBlock}>
          {topic.seo.map((b) => (
            <div key={b.h}>
              <h2 className={styles.h2}>{b.h}</h2>
              {b.p.map((t, i) => (
                <p key={i}>{t}</p>
              ))}
            </div>
          ))}
          {topic.blog && (
            <p>
              Подробнее: <Link href={topic.blog.href}>{topic.blog.label}</Link>
            </p>
          )}
        </section>

        <section className={styles.faq}>
          <h2 className={styles.h2}>Частые вопросы</h2>
          {topic.faq.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>

        <section className={styles.cta}>
          <div>
            <h2>Не нашли подходящий размер или ткань?</h2>
            <p>
              Изготовим диван под ваши размеры на своей фабрике в Минске. Гарантия 18 месяцев, доставка до подъезда
              по Минску бесплатно.
            </p>
          </div>
          <Link href="/mebel-na-zakaz" className={styles.ctaBtn}>
            Заказать по своим размерам
          </Link>
        </section>
      </div>
    </Container>
  );
}

import React from "react";
import styles from "./Delivery.module.css";
import * as Accordion from "@/shared/ui/Accordion";
import { PageHeader } from "@/shared/ui/PageHeader";

import { seoFromCms } from "@/shared/lib/seo/fromCms";
import { FAQSchema } from "@/shared/seo/FAQSchema";
import { getPageByType } from "@/services/page";
import { findBlock, blocksToPlainText } from "@/services/strapi/blocks";
import type { Metadata } from "next";
import type { SeoComponent } from "@/services/strapi/types";

// SEO берётся из CMS (page.seo). Fallback — на случай, если страница ещё не заведена.
export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageByType("delivery-and-payment");
  return seoFromCms((page?.seo as SeoComponent | null) ?? null, "/delivery", {
    title: "Доставка мебели по Беларуси — условия, оплата, гарантия",
    description:
      "Бесплатная доставка мебели по Минску и Беларуси. Оплата наличными, картой, безнал для юрлиц. Гарантия 18 месяцев.",
    keywords:
      "доставка мебели минск, оплата мебели, гарантия на мебель, сборка мебели, доставка по беларуси",
  });
}

// Дефолтные FAQ — используются, если в CMS не задан блок FAQ.
const defaultFaqItems = [
  {
    title: "Как осуществляется доставка?",
    content:
      "Доставка осуществляется по всей Беларуси. В Минске доставка бесплатная. В другие города доставка осуществляется через транспортные компании - бесплатно.",
  },
  {
    title: "Какие способы оплаты доступны?",
    content:
      "Мы принимаем оплату наличными при получении, банковской картой через терминал курьера, а также безналичным расчетом для юридических лиц.",
  },
  {
    title: "Как долго изготавливается мебель?",
    content:
      "Срок изготовления мебели зависит от модели и загруженности производства. В среднем, изготовление занимает от 2 до 4 недель. Точные сроки уточняйте у менеджера.",
  },
  {
    title: "Есть ли гарантия на мебель?",
    content:
      "Да, на всю нашу мебель предоставляется гарантия 18 месяцев. В течение гарантийного срока мы бесплатно устраняем производственные дефекты.",
  },
  {
    title: "Можно ли вернуть или обменять мебель?",
    content:
      "Да, в течение 14 дней с момента получения вы можете вернуть или обменять мебель, если она осталась в заводской упаковке. Мебель должна быть в идеальном состоянии.",
  },
];

export default async function DeliveryPage() {
  const page = await getPageByType("delivery-and-payment");

  const title = page?.title ?? "Покупателю";

  // Блоки «Доставка» и «Оплата» из CMS (page.blocks dynamic zone). Раньше
  // страница рендерила только FAQ — контент этих блоков был в админке, но не
  // отображался. Теперь рендерим их из CMS (заголовок + способы).
  const deliveryBlock = findBlock(page, "blocks.delivery-section");
  const paymentBlock = findBlock(page, "blocks.payment-section");

  const faqBlock = findBlock(page, "blocks.faq");
  const faqItems =
    faqBlock?.items?.map((it) => ({
      title: it.question,
      content: blocksToPlainText(it.answer) || "",
    })) ?? defaultFaqItems;

  // Для FAQ JSON-LD дублируем тот же массив.
  const faqSchemaItems = faqItems.map((item) => ({
    question: item.title,
    answer: item.content,
  }));

  return (
    <main className={styles.container}>
      <FAQSchema items={faqSchemaItems} />
      <PageHeader
        breadcrumbs={[
          { label: "Главная", href: "/" },
          { label: "Покупателю", href: "/delivery" },
        ]}
        title={title}
      />

      {deliveryBlock ? (
        <section className={styles.contentSection}>
          <h2 className={styles.sectionTitle}>
            {deliveryBlock.heading ?? "Доставка"}
          </h2>
          {deliveryBlock.intro ? (
            <p className={styles.subTitle}>{blocksToPlainText(deliveryBlock.intro)}</p>
          ) : null}
          {deliveryBlock.methods?.map((m, i) => (
            <div key={i} className={styles.infoBlock}>
              <h3 className={styles.listTitle}>{m.name}</h3>
              {m.region ? <p>{m.region}</p> : null}
              {m.price ? <p><strong>{m.price}</strong></p> : null}
              {m.term ? <p>{m.term}</p> : null}
              {m.description ? <p>{blocksToPlainText(m.description)}</p> : null}
            </div>
          ))}
        </section>
      ) : null}

      {paymentBlock ? (
        <section className={styles.contentSection}>
          <h2 className={styles.sectionTitle}>
            {paymentBlock.heading ?? "Оплата"}
          </h2>
          {paymentBlock.intro ? (
            <p className={styles.subTitle}>{blocksToPlainText(paymentBlock.intro)}</p>
          ) : null}
          {paymentBlock.methods?.map((m, i) => {
            const banks = Array.isArray(m.partnerBanks)
              ? (m.partnerBanks as unknown[])
                  .map((b) => (typeof b === "string" ? b : (b as { name?: string })?.name))
                  .filter(Boolean)
                  .join(", ")
              : "";
            return (
              <div key={i} className={styles.infoBlock}>
                <h3 className={styles.listTitle}>{m.name}</h3>
                {m.description ? <p>{blocksToPlainText(m.description)}</p> : null}
                {banks ? <p>{banks}</p> : null}
              </div>
            );
          })}
        </section>
      ) : null}

      <h2 className={styles.sectionTitle}>Часто задаваемые вопросы</h2>

      <div>
        <Accordion.Root type="single" collapsible>
          {faqItems.map((item, index) => (
            <Accordion.Item key={index} value={`item-${index}`}>
              <Accordion.Header>
                <Accordion.Trigger>
                  {item.title}
                  <Accordion.Arrow />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content>{item.content}</Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </main>
  );
}

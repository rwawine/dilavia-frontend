import React from "react";
import styles from "./Delivery.module.css";
import { Accordion } from "@/shared/ui/Accordion";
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
      <h2 className={styles.sectionTitle}>Часто задаваемые вопросы</h2>

      <div>
        <Accordion items={faqItems} />
      </div>
    </main>
  );
}

import React from "react";
import styles from "./Delivery.module.css";
import * as Accordion from "@/shared/ui/Accordion";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Container } from "@/shared/ui/Container";
import { DeliverySection } from "./components/DeliverySection";
import { PaymentSection } from "./components/PaymentSection";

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
      "Доставка осуществляется по всей Беларуси. По Минску она бесплатная: мы привозим мебель до подъезда. В другие города отправляем через транспортные компании, стоимость уточняйте у менеджера.",
  },
  {
    title: "Какие способы оплаты доступны?",
    content:
      "Мы принимаем оплату наличными при получении, банковской картой через терминал курьера, а также безналичным расчетом для юридических лиц.",
  },
  {
    title: "Как долго изготавливается мебель?",
    content:
      "Срок изготовления — до 35 рабочих дней в зависимости от модели и загруженности производства. Если вам нужно раньше, скажите менеджеру: мы постараемся уложиться в ваш срок.",
  },
  {
    title: "Есть ли гарантия на мебель?",
    content:
      "Да, на всю нашу мебель предоставляется гарантия 18 месяцев. В течение гарантийного срока мы бесплатно устраняем производственные дефекты.",
  },
  {
    title: "Можно ли вернуть или обменять мебель?",
    content:
      "Готовую модель можно вернуть или обменять, если сохранены упаковка, товарный вид и потребительские свойства. Деньги возвращаем за вычетом стоимости доставки. Мебель, изготовленную на заказ по вашим размерам, вернуть нельзя. Подробнее на странице «Гарантия и возврат».",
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
    <Container>
      <FAQSchema items={faqSchemaItems} />
      <div className={styles.wrap}>
        <PageHeader
          breadcrumbs={[
            { label: "Главная", href: "/" },
            { label: "Покупателю", href: "/delivery" },
          ]}
          title={title}
        />

        {deliveryBlock ? <DeliverySection block={deliveryBlock} /> : null}

        {paymentBlock ? <PaymentSection block={paymentBlock} /> : null}

        <section className={styles.section}>
          <h2 className={styles.h2}>Частые вопросы</h2>
          <Accordion.Root type="single" collapsible className="flex flex-col gap-3">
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
        </section>
      </div>
    </Container>
  );
}

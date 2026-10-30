import React from "react";
import styles from "./Delivery.module.css";
import * as Accordion from "@/shared/ui/Accordion";
import { PageHeader } from "@/shared/ui/PageHeader";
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

      {deliveryBlock ? <DeliverySection block={deliveryBlock} /> : null}

      {paymentBlock ? <PaymentSection block={paymentBlock} /> : null}

      <div className="flex flex-col mt-16 mb-6">
        <div className="inline-flex items-center justify-center gap-2 whitespace-nowrap px-2 text-label-sm text-text-sub-600 shadow-custom-input-2 bg-bg-white-0 mb-3 h-7 w-fit rounded-[9px] pr-2.5 pl-1.75 capitalize has-[>.dot]:gap-1 lg:mx-auto">
          <div className="dot flex items-center justify-center before:rounded-full before:bg-current text-primary-base mx-0 size-4 before:size-1.5"></div>
          FAQ
        </div>
        <h2 className="text-paragraph-md text-text-sub-600 lg:text-center max-w-2xl lg:mx-auto">
          Ответы на самые популярные вопросы <span className="text-label-md text-text-sub-600 lg:flex lg:justify-center">о нашей мебели, оплате и доставке.</span>
        </h2>
      </div>

      <div className="w-full max-w-4xl mx-auto">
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
      </div>
    </main>
  );
}

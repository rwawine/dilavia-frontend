import React, { Suspense } from "react";
import { ProductSliderSkeleton } from "@/shared/ui/Skeleton";
import dynamic from "next/dynamic";
import { seoFromCms } from "@/shared/lib/seo/fromCms";
import { Metadata } from "next";
import { HomeSchema } from "@/shared/seo/GlobalSchema";
import { getSiteSettings } from "@/services/siteSettings";
import { getPageByType } from "@/services/page";
import { getHomePage } from "@/services/homePage";
import { findBlock, findBlocks } from "@/services/strapi/blocks";
import type { HomeSection } from "@/services/strapi/types";
import { RichTextRenderer } from "@/shared/ui/RichTextRenderer";
import styles from "./page.module.css";

// FSD Widgets
import { HeroBannerWidget } from "@/widgets/hero-banner";
import { ProductShowcaseWidget } from "@/widgets/product-showcase";

// Dynamic Widgets
const BenefitsBlock = dynamic(
  () => import("@/widgets/benefits-block/BenefitsBlock"),
);
const ReviewsBlock = dynamic(() =>
  import("@/features/reviews/ui/ReviewsBlock").then((mod) => mod.ReviewsBlock),
);
const MarqueeBlock = dynamic(
  () => import("@/widgets/marquee-block/MarqueeBlock"),
);
const CopirateBlock = dynamic(
  () => import("@/widgets/copyright-block/CopirateBlock"),
);

const FALLBACK_H1 = "Мягкая мебель от производителя в Минске — Dilavia";
const FALLBACK_SOFAS = {
  title: "Диваны в Минске — прямые и угловые модели",
  description:
    "Большой выбор диванов: прямые, угловые, раскладные диваны-кровати. Изготовление в Беларуси, бесплатная доставка по Минску.",
};
const FALLBACK_BEDS = {
  title: "Кровати в Минске — для спальни и детской",
  description:
    "В интернет-магазине Dilavia.by представлены только тщательно отобранные модели кроватей. Каждая модель из нашего интернет-каталога — это воплощение отличного дизайна.",
};

export async function generateMetadata(): Promise<Metadata> {
  const [settings, home, page] = await Promise.all([
    getSiteSettings(),
    getHomePage(),
    getPageByType("home"),
  ]);
  // Приоритет: SEO главной (home-page) > SEO страницы home > defaultSeo сайта > хардкод.
  return seoFromCms(
    home?.seo ?? page?.seo ?? settings.defaultSeo ?? null,
    "/",
    {
      title: "Диваны, кровати, кресла в Минске | Dilavia",
      description:
        "Купите качественные диваны, кровати и кресла от производителя в Минске. Гарантия 18 месяцев. Бесплатная консультация.",
      keywords:
        "мебель, диваны, кровати, кресла, мебельная фабрика, Минск, Беларусь, Dilavia, купить мебель, мягкая мебель от производителя",
    },
  );
}

/** H1-блок главной (выводится под баннером). */
function HeroHeading({ text }: { text: string }) {
  return (
    <div className={styles.seoBlock}>
      <h1 className={styles.heroTitle}>{text}</h1>
    </div>
  );
}

/**
 * Рендер одной секции главной страницы по данным CMS.
 * Реестр блоков: __component → виджет.
 */
function renderSection(section: HomeSection, h1: string): React.ReactNode {
  const key = `${section.__component}-${section.id ?? Math.random()}`;
  switch (section.__component) {
    case "sections.hero-banner":
      return (
        <React.Fragment key={key}>
          <HeroBannerWidget />
          {h1 ? <HeroHeading text={h1} /> : null}
        </React.Fragment>
      );

    case "sections.product-slider":
      return (
        <Suspense key={key} fallback={<ProductSliderSkeleton count={4} />}>
          <ProductShowcaseWidget
            category={[section.categoryCode]}
            title={section.title}
            description={section.description}
            titleTag={section.titleTag ?? "h2"}
            priority={section.priority}
            minRating={0}
          />
        </Suspense>
      );

    case "sections.benefits":
      return <BenefitsBlock key={key} />;

    case "sections.reviews":
      return <ReviewsBlock key={key} />;

    case "sections.marquee":
      return <MarqueeBlock key={key} />;

    case "sections.seo-text": {
      if (!section.body) return null;
      const HeadingTag = section.headingTag ?? "h2";
      return (
        <div className={styles.seoBlock} key={key} id={section.anchor}>
          {section.heading ? (
            <HeadingTag className={styles.heroTitle}>
              {section.heading}
            </HeadingTag>
          ) : null}
          <RichTextRenderer
            content={section.body}
            classNames={{ paragraph: styles.seoText }}
          />
        </div>
      );
    }

    default:
      return null;
  }
}

export default async function HomePage() {
  const [home, page] = await Promise.all([getHomePage(), getPageByType("home")]);

  const h1 = home?.heroHeading ?? page?.intro ?? FALLBACK_H1;

  // Видимые секции в заданном админом порядке.
  const sections = (home?.sections ?? []).filter((s) => s.enabled !== false);

  // CMS-driven режим: главная собирается полностью из секций админки.
  if (sections.length > 0) {
    return (
      <div className={styles.container}>
        <HomeSchema />
        {sections.map((s) => renderSection(s, h1))}
        <CopirateBlock />
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // Аварийная раскладка по умолчанию (CMS-секции ещё не заполнены).
  // Использует тексты из page(home) с хардкод-фолбэками.
  // ─────────────────────────────────────────────────────────────
  const richTextLead = findBlock(page, "blocks.rich-text");
  const featureList = findBlock(page, "blocks.feature-list");
  const sofasText = featureList?.items?.[0];
  const bedsText = featureList?.items?.[1];
  const sofasTitle = sofasText?.title ?? FALLBACK_SOFAS.title;
  const sofasDesc = sofasText?.description ?? FALLBACK_SOFAS.description;
  const bedsTitle = bedsText?.title ?? FALLBACK_BEDS.title;
  const bedsDesc = bedsText?.description ?? FALLBACK_BEDS.description;
  const extraRichBlocks = findBlocks(page, "blocks.rich-text").slice(1);

  return (
    <div className={styles.container}>
      <HomeSchema />

      <HeroBannerWidget />

      <div className={styles.seoBlock}>
        <h1 className={styles.heroTitle}>{h1}</h1>

        {richTextLead?.body ? (
          <RichTextRenderer
            content={richTextLead.body}
            classNames={{ paragraph: styles.seoText }}
          />
        ) : (
          <>
            <p className={styles.seoText}>
              Dilavia — производитель качественной мягкой мебели в Минске. Мы
              специализируемся на изготовлении диванов, кроватей и кресел,
              которые сочетают комфорт, надёжность и стиль. Каждая модель
              создаётся на собственном производстве с использованием
              качественных материалов и современных технологий.
            </p>
            <p className={styles.seoText}>
              Все товары имеют гарантию 18 месяцев и могут быть изготовлены в
              нестандартных размерах под ваш интерьер. Мы доставляем мебель по
              всей Беларуси в кратчайшие сроки (15–35 дней с момента заказа).
            </p>
          </>
        )}
      </div>

      <Suspense fallback={<ProductSliderSkeleton count={4} />}>
        <ProductShowcaseWidget
          category={["Диван"]}
          title={sofasTitle}
          description={sofasDesc}
          titleTag="h2"
          priority={true}
        />
      </Suspense>

      <BenefitsBlock />
      <ReviewsBlock />
      <MarqueeBlock />

      <Suspense fallback={<ProductSliderSkeleton count={4} />}>
        <ProductShowcaseWidget
          category={["Кровать"]}
          minRating={0}
          title={bedsTitle}
          description={bedsDesc}
          titleTag="h2"
        />
      </Suspense>

      {extraRichBlocks.length > 0 ? (
        <div className={styles.seoBlock}>
          {extraRichBlocks.map((block, i) => (
            <RichTextRenderer
              key={i}
              content={block.body}
              classNames={{ paragraph: styles.seoText }}
            />
          ))}
        </div>
      ) : null}

      <CopirateBlock />
    </div>
  );
}

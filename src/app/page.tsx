import React, { Suspense } from "react";
import { ProductSliderSkeleton } from "@/shared/ui/Skeleton";
import dynamic from "next/dynamic";
import { seoFromCms } from "@/shared/lib/seo/fromCms";
import { Metadata } from "next";
import { HomeSchema } from "@/shared/seo/GlobalSchema";
import { getSiteSettings } from "@/services/siteSettings";
import { getHomePage } from "@/services/homePage";
import type { HomeSection } from "@/services/strapi/types";
import { mapProduct } from "@/entities/product";
import type { ApiProduct } from "@/shared/lib/validation/strapiSchemas";
import { RichTextRenderer } from "@/shared/ui/RichTextRenderer";
import styles from "./page.module.css";

// FSD Widgets
import { HeroBannerWidget } from "@/widgets/hero-banner";
import { ProductShowcaseWidget } from "@/widgets/product-showcase";
import {
  CategoriesGridSection,
  AdvantagesSection,
  PromoBannerSection,
  AboutTeaserSection,
  CtaBlockSection,
  HomeFaqSection,
  HomePopularLinks,
} from "@/widgets/home-sections";

// Dynamic Widgets
const BenefitsBlock = dynamic(
  () => import("@/widgets/benefits-block/BenefitsBlock"),
);
const Reviews = dynamic(() =>
  import("@/features/reviews/ui/Reviews").then((mod) => mod.Reviews),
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
  const [settings, home] = await Promise.all([
    getSiteSettings(),
    getHomePage(),
  ]);
  // Источник истины главной — home-page single-type. Приоритет SEO:
  // home-page.seo > defaultSeo сайта > хардкод. (page("home") убран — дубль.)
  return seoFromCms(
    home?.seo ?? settings.defaultSeo ?? null,
    "/",
    {
      title: "Мягкая мебель в Минске от производителя: диваны, кровати | Dilavia",
      description:
        "Мягкая мебель от производителя в Минске: диваны, кровати, кресла. Изготовим на заказ по вашим размерам, гарантия 18 месяцев, бесплатная доставка по Минску.",
      keywords:
        "мебель, диваны, кровати, кресла, мебельная фабрика, Минск, Беларусь, Dilavia, купить мебель, мягкая мебель от производителя",
      ogImageUrl: "/images/og/home.jpg",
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

    case "sections.product-slider": {
      // Способ отбора товаров (CMS): manual → готовый список, by_badge → по бейджу,
      // by_category (по умолчанию) → relation category.slug через category-page.
      const sliderCategory = section.category?.slug;
      const manual =
        section.selectionType === "manual" && section.products?.length
          ? (section.products as ApiProduct[]).map(mapProduct)
          : undefined;
      const badge =
        section.selectionType === "by_badge" ? section.badge ?? undefined : undefined;
      return (
        <Suspense key={key} fallback={<ProductSliderSkeleton count={4} />}>
          <ProductShowcaseWidget
            category={sliderCategory ? [sliderCategory] : undefined}
            products={manual}
            badge={badge ?? undefined}
            limit={section.limit}
            title={section.title}
            description={section.description}
            titleTag={section.titleTag ?? "h2"}
            priority={section.priority}
            minRating={0}
          />
        </Suspense>
      );
    }

    case "sections.categories-grid":
      return (
        <CategoriesGridSection
          key={key}
          title={section.title}
          categories={section.categories}
          anchor={section.anchor}
        />
      );

    case "sections.advantages":
      return (
        <AdvantagesSection
          key={key}
          title={section.title}
          items={section.items}
          anchor={section.anchor}
        />
      );

    case "sections.promo-banner":
      return (
        <PromoBannerSection
          key={key}
          title={section.title}
          text={section.text}
          bgColor={section.bgColor}
          showUntil={section.showUntil}
          image={section.image}
          cta={section.cta}
          anchor={section.anchor}
        />
      );

    case "sections.about-teaser":
      return (
        <AboutTeaserSection
          key={key}
          title={section.title}
          text={section.text}
          image={section.image}
          cta={section.cta}
          anchor={section.anchor}
        />
      );

    case "sections.faq":
      return (
        <HomeFaqSection
          key={key}
          title={section.title}
          items={section.items}
          anchor={section.anchor}
        />
      );

    case "sections.cta-block":
      return (
        <CtaBlockSection
          key={key}
          title={section.title}
          text={section.text}
          cta={section.cta}
          anchor={section.anchor}
        />
      );

    case "sections.benefits":
      return <BenefitsBlock key={key} />;

    case "sections.reviews":
      return <Reviews key={key} hideHeader />;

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
  const home = await getHomePage();

  const h1 = home?.heroHeading ?? FALLBACK_H1;

  // Видимые секции в заданном админом порядке.
  const sections = (home?.sections ?? []).filter((s) => s.enabled !== false);

  // CMS-driven режим: главная собирается полностью из секций админки.
  if (sections.length > 0) {
    return (
      <div className={styles.container}>
        <HomeSchema />
        {sections.map((s) => renderSection(s, h1))}
        <HomePopularLinks />
        <CopirateBlock />
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // Аварийная раскладка по умолчанию (CMS-секции home-page ещё не заполнены).
  // Полностью хардкод-фолбэк — без зависимости от page(home).
  // ─────────────────────────────────────────────────────────────
  const sofasTitle = FALLBACK_SOFAS.title;
  const sofasDesc = FALLBACK_SOFAS.description;
  const bedsTitle = FALLBACK_BEDS.title;
  const bedsDesc = FALLBACK_BEDS.description;

  return (
    <div className={styles.container}>
      <HomeSchema />

      <HeroBannerWidget />

      <div className={styles.seoBlock}>
        <h1 className={styles.heroTitle}>{h1}</h1>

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
      </div>

      <Suspense fallback={<ProductSliderSkeleton count={4} />}>
        <ProductShowcaseWidget
          category={["divany"]}
          title={sofasTitle}
          description={sofasDesc}
          titleTag="h2"
          // Блок ниже баннера: предзагрузка 4 фото с высшим приоритетом отнимала
          // канал у картинки баннера (LCP), особенно на телефоне.
          priority={false}
        />
      </Suspense>

      <BenefitsBlock />
      <Reviews hideHeader />
      <MarqueeBlock />

      <Suspense fallback={<ProductSliderSkeleton count={4} />}>
        <ProductShowcaseWidget
          category={["krovati"]}
          minRating={0}
          title={bedsTitle}
          description={bedsDesc}
          titleTag="h2"
        />
      </Suspense>

      <CopirateBlock />
    </div>
  );
}

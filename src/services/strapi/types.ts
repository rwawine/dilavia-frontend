import type { StrapiMedia } from "./client";

// Реэкспорт, чтобы секции/виджеты импортировали media-тип из единого места (types).
export type { StrapiMedia } from "./client";

/* ───────── Компоненты ───────── */

export interface SeoComponent {
  metaTitle?: string | null;
  metaDescription?: string | null;
  shareImage?: StrapiMedia | null;
  keywords?: string[] | null;
  canonicalURL?: string | null;
  metaRobots?: string | null;
  preventIndexing?: boolean | null;
  metaSocial?: Array<{
    socialNetwork: "Facebook" | "Twitter" | "LinkedIn" | "Instagram" | "Telegram" | "VKontakte";
    title: string;
    description: string;
    image?: StrapiMedia | null;
  }>;
  /**
   * Ручное переопределение/дополнение JSON-LD из CMS (shared.seo.structuredDataJson).
   * Поля верхнего уровня перекрывают авто-сгенерированную разметку (shallow merge).
   */
  structuredDataJson?: Record<string, unknown> | null;
}

export interface PhoneComponent {
  number: string;
  tel: string;
  label?: string;
  messengers?: string[] | null;
}

export interface AddressComponent {
  label?: string;
  addressLine: string;
  city?: string;
  country?: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
  workingHours?: string;
  mapUrl?: string;
}

export interface LegalEntityComponent {
  legalName: string;
  shortName?: string;
  unp?: string;
  registrationNumber?: string;
  registrationDate?: string;
  registrationAuthority?: string;
  certificateText?: string;
}

export interface SocialLinkComponent {
  network:
    | "Instagram"
    | "Facebook"
    | "Telegram"
    | "WhatsApp"
    | "Viber"
    | "TikTok"
    | "YouTube"
    | "VKontakte"
    | "Pinterest"
    | "X";
  url: string;
  label?: string;
  enabled?: boolean;
  order?: number;
}

export interface LinkComponent {
  label: string;
  url: string;
  isExternal?: boolean;
  rel?: string;
  icon?: string;
}

export interface AnalyticsComponent {
  gtmId?: string;
  googleAdsId?: string;
  ga4Id?: string;
  yandexMetrikaId?: string;
  facebookPixelId?: string;
  tiktokPixelId?: string;
  vkPixelId?: string;
  clickChatId?: string;
  respectDoNotTrack?: boolean;
  consentRequired?: boolean;
}

/* ───────── Site Settings ───────── */

export interface SiteSettings {
  id?: number;
  documentId?: string;
  siteName: string;
  siteUrl?: string;
  siteDescription?: string;
  logo?: StrapiMedia | null;
  logoDark?: StrapiMedia | null;
  favicon?: StrapiMedia | null;
  ogDefaultImage?: StrapiMedia | null;
  workingHours?: string;
  phones?: PhoneComponent[];
  emails?: string[] | null;
  addresses?: AddressComponent[];
  legal?: LegalEntityComponent | null;
  socials?: SocialLinkComponent[];
  defaultSeo?: SeoComponent | null;
  analytics?: AnalyticsComponent | null;
  copyrightText?: string;
}

/* ───────── Footer ───────── */

export interface FooterColumn {
  title?: string;
  links?: LinkComponent[];
}

export interface FooterData {
  id?: number;
  tagline?: string;
  logo?: StrapiMedia | null;
  columns?: FooterColumn[];
  showContacts?: boolean;
  showSocials?: boolean;
  showLegalInfo?: boolean;
  paymentIcons?: StrapiMedia[];
  bottomLinks?: LinkComponent[];
  copyrightOverride?: string;
}

/* ───────── Header ───────── */

export interface MenuItem {
  label: string;
  url?: string;
  page?: { slug: string; pageType?: string } | null;
  openInNewTab?: boolean;
  highlight?: boolean;
  icon?: string;
  // `children` удалён: подменю в шапке не рендерится (мега-меню каталога
  // строится из category-page). Компонент layout.submenu-item тоже удалён.
}

export interface HeaderData {
  id?: number;
  mainMenu?: MenuItem[];
  topBarText?: string;
  showPhone?: boolean;
  showSearch?: boolean;
  showFavorites?: boolean;
  showCart?: boolean;
  ctaButton?: LinkComponent | null;
}

/* ───────── Page (dynamic zone) ───────── */

export type BlockComponent =
  | { __component: "blocks.hero"; heading: string; subheading?: string; backgroundImage?: StrapiMedia; alignment?: "left" | "center" | "right"; ctas?: LinkComponent[] }
  | { __component: "blocks.rich-text"; anchor?: string; body: unknown }
  | { __component: "blocks.image"; image: StrapiMedia; alt?: string; caption?: string; link?: LinkComponent | null }
  | { __component: "blocks.cta"; heading: string; text?: string; variant?: "primary" | "secondary" | "muted"; buttons?: LinkComponent[] }
  | {
      __component: "blocks.faq";
      heading?: string;
      items?: Array<{ question: string; answer: unknown }>;
    }
  | {
      __component: "blocks.feature-list";
      heading?: string;
      subheading?: string;
      columns?: number;
      items?: Array<{ title: string; description?: string; icon?: string; image?: StrapiMedia }>;
    }
  | {
      __component: "blocks.contact-info";
      heading?: string;
      useSiteSettings?: boolean;
      phones?: PhoneComponent[];
      emails?: string[] | null;
      addresses?: AddressComponent[];
      socials?: SocialLinkComponent[];
    }
  | {
      __component: "blocks.delivery-section";
      heading?: string;
      intro?: unknown;
      methods?: Array<{ name: string; icon?: string; region?: string; price?: string; term?: string; description?: unknown; highlight?: boolean }>;
    }
  | {
      __component: "blocks.payment-section";
      heading?: string;
      intro?: unknown;
      methods?: Array<{ name: string; code: string; icon?: string; logo?: StrapiMedia; description?: unknown; partnerBanks?: unknown }>;
    }
  | {
      __component: "blocks.map";
      heading?: string;
      provider?: "yandex" | "google" | "osm" | "embed";
      embedUrl?: string;
      latitude?: number;
      longitude?: number;
      zoom?: number;
      height?: number;
    }
  | {
      __component: "blocks.contact-form";
      heading?: string;
      subheading?: string;
      topics?: Array<{ label: string; value: string }>;
      successMessage?: string;
    };

export type PageType =
  | "contacts"
  | "delivery"
  | "payment"
  | "delivery-and-payment"
  | "privacy"
  | "terms"
  | "about"
  | "home"
  | "custom";

export interface PageData {
  id?: number;
  documentId?: string;
  title: string;
  slug: string;
  pageType: PageType;
  intro?: string;
  cover?: StrapiMedia | null;
  blocks?: BlockComponent[];
  seo?: SeoComponent | null;
}

/* ───────── Home Page (dynamic zone секций) ───────── */

/** CTA-кнопка секции (layout.link-подобный компонент в CMS). */
export interface HomeCta {
  label: string;
  url: string;
  isExternal?: boolean;
  /** Визуальный вариант, если задан в CMS. */
  variant?: "primary" | "secondary" | "muted";
}

/** Лёгкая карточка категории для блока categories-grid (relation на category-page). */
export interface HomeCategoryCard {
  slug: string;
  title?: string;
  shortDescription?: string | null;
  coverImage?: { url?: string } | null;
  parent?: { slug?: string } | null;
}

export type HomeSection =
  | { __component: "sections.hero-banner"; id?: number; enabled?: boolean; anchor?: string }
  | {
      __component: "sections.product-slider";
      id?: number;
      enabled?: boolean;
      anchor?: string;
      title?: string;
      description?: string;
      titleTag?: "h2" | "h3";
      /** Способ отбора товаров. by_category — по relation `category`; manual — список `products`; by_badge — по `badge`. */
      selectionType?: "by_category" | "manual" | "by_badge";
      /** Источник истины для by_category — relation на category-page (slug используется для фильтра). */
      category?: { slug: string; title?: string } | null;
      /** Готовые товары для selectionType=manual (raw Strapi product — мапятся через mapProduct). */
      products?: unknown[] | null;
      /** Бейдж для selectionType=by_badge. */
      badge?: "Хит" | "Новинка" | "Скидка" | null;
      limit?: number;
      sortBy?: "popularity" | "new" | "price-asc" | "price-desc";
      priority?: boolean;
    }
  | {
      __component: "sections.categories-grid";
      id?: number;
      enabled?: boolean;
      anchor?: string;
      title?: string;
      layout?: "grid" | "carousel" | "masonry";
      categories?: HomeCategoryCard[] | null;
    }
  | {
      __component: "sections.advantages";
      id?: number;
      enabled?: boolean;
      anchor?: string;
      title?: string;
      items?: Array<{ icon?: StrapiMedia | null; title: string; text?: string }> | null;
    }
  | {
      __component: "sections.promo-banner";
      id?: number;
      enabled?: boolean;
      anchor?: string;
      title?: string;
      text?: string;
      bgColor?: string | null;
      /** ISO-дата окончания показа. Если < now — баннер скрыть на фронте. */
      showUntil?: string | null;
      image?: StrapiMedia | null;
      cta?: HomeCta | null;
    }
  | {
      __component: "sections.about-teaser";
      id?: number;
      enabled?: boolean;
      anchor?: string;
      title?: string;
      text?: unknown; // blocks (rich text)
      image?: StrapiMedia | null;
      cta?: HomeCta | null;
    }
  | {
      __component: "sections.faq";
      id?: number;
      enabled?: boolean;
      anchor?: string;
      title?: string;
      items?: Array<{ question: string; answer: unknown }> | null;
    }
  | {
      __component: "sections.cta-block";
      id?: number;
      enabled?: boolean;
      anchor?: string;
      title?: string;
      text?: string;
      cta?: HomeCta | null;
    }
  | { __component: "sections.benefits"; id?: number; enabled?: boolean; anchor?: string }
  | { __component: "sections.reviews"; id?: number; enabled?: boolean; anchor?: string }
  | { __component: "sections.marquee"; id?: number; enabled?: boolean; anchor?: string }
  | {
      __component: "sections.seo-text";
      id?: number;
      enabled?: boolean;
      anchor?: string;
      heading?: string;
      headingTag?: "h1" | "h2" | "h3";
      body?: unknown;
    };

export interface HomePageData {
  id?: number;
  documentId?: string;
  heroHeading?: string;
  sections?: HomeSection[];
  seo?: SeoComponent | null;
}

/* ───────── Category Page (SEO-страницы каталога) ───────── */

export interface CategoryPageFaq {
  question: string;
  answer: unknown; // blocks (rich text)
}

export interface CategoryPageRef {
  id?: number;
  documentId?: string;
  title?: string;
  slug?: string;
  /** Заполняется для children (карточки подкатегорий), не для parent. */
  shortDescription?: string | null;
  sortOrder?: number;
  coverImage?: { url?: string } | null;
}

/** Лёгкая карточка товара для блока «Хиты категории» (scoped populate). */
export interface FeaturedProductCard {
  slug: string;
  name: string;
  price?: { current?: number | null; old?: number | null } | null;
  images?: Array<{ url?: string }> | null;
  /** Только slug категории — для канонического URL без редиректа. */
  categoryPage?: { slug?: string } | null;
}

/** Лёгкая карточка категории для блока внутренней перелинковки. */
export interface RelatedCategoryCard {
  slug: string;
  title: string;
  shortDescription?: string | null;
  coverImage?: { url?: string } | null;
  /** parent.slug — чтобы построить корректный URL (root vs вложенная). */
  parent?: { slug?: string } | null;
}

export interface CategoryPage {
  id?: number;
  documentId?: string;
  title: string;
  slug: string;
  h1: string;
  shortDescription?: string | null;
  seoText?: unknown; // blocks (rich text)
  parent?: CategoryPageRef | null;
  children?: CategoryPageRef[] | null;
  faq?: CategoryPageFaq[] | null;
  filtersConfig?: Record<string, unknown> | null;
  coverImage?: StrapiMedia | null;
  sortOrder?: number;
  showInMenu?: boolean;
  seo?: SeoComponent | null;
  /** Только на лендинге категории (scoped populate). */
  featuredProducts?: FeaturedProductCard[] | null;
  relatedCategories?: RelatedCategoryCard[] | null;
}


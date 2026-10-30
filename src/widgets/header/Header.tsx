/**
 * Серверный wrapper для шапки: тянет site-settings + header + категории
 * каталога из Strapi, пробрасывает данные в HeaderClient как props.
 * Дизайн и поведение шапки не меняются — мы только подменяем источник данных.
 */

import { getSiteSettings } from "@/services/siteSettings";
import { getHeader } from "@/services/header";
import { fetchCategoryMenu, type CategoryMenuNode } from "@/services/categoryPage";
import HeaderClient from "./HeaderClient";

interface NavLink {
  title: string;
  url: string;
  navTitle?: string;
}

interface CategoryCard {
  title: string;
  url: string;
  image: string;
  subcategories?: { title: string; url: string }[];
}

/**
 * Картинка-обложка карточки. Категории и их состав полностью CMS-driven;
 * это лишь fallback-АССЕТ, если у категории не загружена coverImage.
 */
const FALLBACK_IMAGES: Record<string, string> = {
  divany: "/images/categories/sofa.png?v=2",
  krovati: "/images/categories/bed.png?v=2",
  kresla: "/images/categories/armchair.png?v=2",
};
const DEFAULT_CATEGORY_IMAGE = "/images/categories/sofa.png?v=2";

const REVIEWS_LINK: NavLink = {
  title: "Отзывы",
  url: "/reviews",
  navTitle: "Отзывы клиентов",
};

const CUSTOM_LINK: NavLink = {
  title: "Мебель на заказ",
  url: "/mebel-na-zakaz",
  navTitle: "Мягкая мебель на заказ",
};

/**
 * Из CMS-меню убираем «Каталог» (он рендерится отдельным мега-меню с картинками
 * и завязан на фиксированный набор категорий) и берём только верхние пункты-ссылки.
 * Гарантируем что в навигации есть пункт «Отзывы» — это требование UX, мобильное
 * меню всегда его показывает, десктоп тоже должен.
 */
function buildNavLinks(
  menu: { label: string; url?: string; children?: unknown[] }[] | undefined,
): NavLink[] | undefined {
  if (!menu || menu.length === 0) return undefined;
  const filtered = menu
    .filter((item) => {
      const url = (item.url || "").toLowerCase();
      const isCatalogRoot =
        url === "/catalog" || /мебель|каталог/i.test(item.label);
      return !isCatalogRoot;
    })
    .map((item): NavLink => ({
      title: item.label,
      url: item.url || "#",
      navTitle: item.label,
    }));
  if (filtered.length === 0) return undefined;

  const hasReviews = filtered.some((l) => l.url.toLowerCase() === "/reviews");
  if (!hasReviews) {
    // Вставляем «Отзывы» перед «Контактами» если они есть, иначе в конец.
    const contactsIdx = filtered.findIndex((l) =>
      l.url.toLowerCase().includes("/contact"),
    );
    if (contactsIdx >= 0) {
      filtered.splice(contactsIdx, 0, REVIEWS_LINK);
    } else {
      filtered.push(REVIEWS_LINK);
    }
  }

  if (!filtered.some((l) => l.url.toLowerCase() === CUSTOM_LINK.url)) {
    // Ссылка на страницу «Мебель на заказ» — сразу после «Главной».
    filtered.splice(Math.min(1, filtered.length), 0, CUSTOM_LINK);
  }

  return filtered;
}

/**
 * Карточки категорий для мега-меню из CMS-дерева (lean): корневые category-page
 * + их дети (подкатегории). Обложка — coverImage из Strapi или fallback-ассет.
 * Никаких хардкод-списков категорий: состав, порядок и видимость — из админки.
 */
function buildCategoryCards(
  nodes: CategoryMenuNode[],
): CategoryCard[] | undefined {
  if (!nodes || nodes.length === 0) return undefined;

  // Мега-меню показывает только категории верхнего уровня — без подкатегорий
  // (решение UX: список подкатегорий уводил со страницы категории и плодил
  // ссылки на потенциально пустые лендинги). Подкатегории доступны на самой
  // странице категории через SubcategoryGrid (только непустые).
  return nodes.map((p) => ({
    title: p.title,
    url: `/catalog/${p.slug}`,
    image: p.coverImage?.url ?? FALLBACK_IMAGES[p.slug] ?? DEFAULT_CATEGORY_IMAGE,
  }));
}

export default async function Header() {
  const [settings, header, categoryMenu] = await Promise.all([
    getSiteSettings(),
    getHeader(),
    fetchCategoryMenu(),
  ]);

  const mts = settings.phones?.[0]?.number;
  const a1 = settings.phones?.[1]?.number ?? settings.phones?.[0]?.number;
  const navLinks = buildNavLinks(header.mainMenu);
  const categoryCards = buildCategoryCards(categoryMenu);

  return (
    <HeaderClient
      phones={{ mts, a1 }}
      navLinks={navLinks}
      categoryCards={categoryCards}
    />
  );
}

/**
 * Серверный wrapper для шапки: тянет site-settings + header + категории
 * каталога из Strapi, пробрасывает данные в HeaderClient как props.
 * Дизайн и поведение шапки не меняются — мы только подменяем источник данных.
 */

import { getSiteSettings } from "@/services/siteSettings";
import { getHeader } from "@/services/header";
import { fetchRootCategoryPages } from "@/services/categoryPage";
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
}

const FALLBACK_IMAGES: Record<string, string> = {
  divany: "/images/categories/sofa.png?v=2",
  krovati: "/images/categories/bed.png?v=2",
  kresla: "/images/categories/armchair.png?v=2",
};

const REVIEWS_LINK: NavLink = {
  title: "Отзывы",
  url: "/reviews",
  navTitle: "Отзывы клиентов",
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

  return filtered;
}

/**
 * Карточки категорий для мега-меню: берём корневые category-page,
 * для каждой используем coverImage из Strapi (если загружена) или
 * fallback PNG из public/images/categories.
 */
function buildCategoryCards(
  pages: Awaited<ReturnType<typeof fetchRootCategoryPages>>,
): CategoryCard[] | undefined {
  if (!pages || pages.length === 0) return undefined;
  const visible = pages
    .filter((p) => p.showInMenu !== false)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  if (visible.length === 0) return undefined;

  return visible.map((p) => {
    const cmsImage = p.coverImage?.url;
    const fallback = FALLBACK_IMAGES[p.slug];
    return {
      title: p.title,
      url: `/catalog/${p.slug}`,
      image: cmsImage ?? fallback ?? "/images/categories/sofa.png?v=2",
    };
  });
}

export default async function Header() {
  const [settings, header, categoryPages] = await Promise.all([
    getSiteSettings(),
    getHeader(),
    fetchRootCategoryPages(),
  ]);

  const mts = settings.phones?.[0]?.number;
  const a1 = settings.phones?.[1]?.number ?? settings.phones?.[0]?.number;
  const navLinks = buildNavLinks(header.mainMenu);
  const categoryCards = buildCategoryCards(categoryPages);

  return (
    <HeaderClient
      phones={{ mts, a1 }}
      navLinks={navLinks}
      categoryCards={categoryCards}
    />
  );
}

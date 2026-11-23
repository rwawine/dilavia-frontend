"use client";
import React from "react";
import Link from "next/link";
import styles from "./MobileMenu.module.css";
import Image from "next/image";
import { Button } from "@/shared/ui/Button";
import { useHeaderStrings } from "@/app/providers/UiStringsProvider";

// Категории с изображениями — fallback на случай, если CMS не настроена.
const DEFAULT_CATEGORY_CARDS = [
  {
    title: "Кровати",
    url: "/catalog/krovati",
    image: "/images/categories/bed.png?v=2",
  },
  {
    title: "Диваны",
    url: "/catalog/divany",
    image: "/images/categories/sofa.png?v=2",
  },
  {
    title: "Кресла",
    url: "/catalog/kresla",
    image: "/images/categories/armchair.png?v=2",
  },
];

// Навигационные ссылки с иконками
const NAV_ITEMS = [
  {
    title: "Избранное",
    url: "/favorites",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
    ),
  },
  {
    title: "Главная",
    url: "/",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    title: "Каталог",
    url: "/catalog",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
  },
  {
    title: "Мебель на заказ",
    url: "/mebel-na-zakaz",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />
      </svg>
    ),
  },
  {
    title: "Доставка и оплата",
    url: "/delivery",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <rect x="1" y="3" width="15" height="13" />
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    ),
  },
  {
    title: "Рассрочка и кредит",
    url: "/rassrochka",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
  {
    title: "Гарантия",
    url: "/garantiya",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    title: "Шоурум",
    url: "/showroom",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
  {
    title: "Отзывы",
    url: "/reviews",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    ),
  },
  {
    title: "Блог",
    url: "/blog",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
  },
  {
    title: "О нас",
    url: "/about",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    ),
  },
  {
    title: "Контакты",
    url: "/contacts",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      </svg>
    ),
  },
];

interface CategoryCard {
  title: string;
  url: string;
  image: string;
}

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  phones?: {
    mts?: string;
    a1?: string;
  };
  /** Карточки категорий с картинками из CMS. */
  categoryCards?: CategoryCard[];
}

export function MobileMenu({
  isOpen,
  onClose,
  phones = {
    mts: "+375 (33) 664-18-30",
    a1: "+375 (29) 801-92-71",
  },
  categoryCards,
}: MobileMenuProps) {
  const s = useHeaderStrings();
  if (!isOpen) return null;
  const cards =
    categoryCards && categoryCards.length > 0
      ? categoryCards
      : DEFAULT_CATEGORY_CARDS;
  const isGrid = cards.length > 3;

  return (
    <>
      {/* Overlay */}
      <div className={styles.overlay} onClick={onClose} />

      {/* Menu Panel */}
      <div className={styles.menuPanel}>
        {/* Header */}
        <div className={styles.menuHeader}>
          <h2 className={styles.menuTitle}>{s.mobileMenuTitle}</h2>
          <Button.Root
            className={styles.closeButton}
            onClick={onClose}
            aria-label={s.mobileMenuCloseLabel}
            variant="neutral"
            mode="ghost"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </Button.Root>
        </div>

        {/* Category Cards */}
        <div className={styles.categorySection}>
          <div className={`${styles.categoryCards} ${isGrid ? styles.categoryCards_grid : ""}`}>
            {cards.map((category) => (
              <Link
                key={category.url}
                href={category.url}
                className={styles.categoryCard}
                onClick={onClose}
              >
                <div className={styles.categoryImageWrapper}>
                  <Image
                    src={category.image}
                    alt={category.title}
                    width={56}
                    height={56}
                    className={styles.categoryImage}
                    unoptimized
                  />
                </div>
                <span className={styles.categoryTitle}>{category.title}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className={styles.navSection}>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.url}
              href={item.url}
              className={styles.navItem}
              onClick={onClose}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              <span className={styles.navTitle}>{item.title}</span>
            </Link>
          ))}
        </nav>

        {/* Contact Block */}
        <div className={styles.contactSection}>
          <div className={styles.contactPhones}>
            <a
              href={`tel:${phones.mts?.replace(/[\s()-]/g, "")}`}
              className={styles.phoneLink}
            >
              {phones.mts}
            </a>
            <a
              href={`tel:${phones.a1?.replace(/[\s()-]/g, "")}`}
              className={styles.phoneLink}
            >
              {phones.a1}
            </a>
          </div>
          <p className={styles.workingHours}>{s.mobileWorkingHoursHint}</p>
        </div>
      </div>
    </>
  );
}

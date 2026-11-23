"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import styles from "./Header.module.css";
import Link from "next/link";
import { useCartStore } from "@/entities/cart";
import { useFavoritesStore } from "@/entities/favorites";
import NumberFlow from "@number-flow/react";
import { useHeaderStrings } from "@/app/providers/UiStringsProvider";

// Импорт SVG иконок
import HeartIcon from "./icons/HeartIcon";
import CartIcon from "./icons/CartIcon";
import PhoneIcon from "./icons/PhoneIcon";
import ArrowDownIcon from "./icons/ArrowDownIcon";
import { MobileMenu } from "./MobileMenu";
import Image from "next/image";

// Дефолтные навигационные ссылки (используются как fallback, если CMS недоступен).
const DEFAULT_NAV_LINKS = [
  { title: "Главная", url: "/", navTitle: "Главная страница" },
  { title: "Мебель на заказ", url: "/mebel-na-zakaz", navTitle: "Мягкая мебель на заказ" },
  {
    title: "Доставка и оплата",
    url: "/delivery",
    navTitle: "Доставка и оплата",
  },
  { title: "Отзывы", url: "/reviews", navTitle: "Отзывы клиентов" },
  { title: "Блог", url: "/blog", navTitle: "Блог Dilavia" },
  { title: "О нас", url: "/about", navTitle: "Информация о компании" },
  { title: "Контакты", url: "/contacts", navTitle: "Контактная информация" },
];

// Определение интерфейсов
interface NavLink {
  title: string;
  url: string;
  navTitle?: string;
}

interface CategoryCard {
  title: string;
  url: string;
  image: string;
  /** Подкатегории (из category-page.children), управляются в Strapi. */
  subcategories?: { title: string; url: string }[];
}

interface HeaderProps {
  phones?: {
    mts?: string;
    a1?: string;
  };
  /** Навигационные ссылки в шапке (приходят из CMS через серверный wrapper). */
  navLinks?: NavLink[];
  /** Карточки категорий с картинками для мега-меню «Мебель». */
  categoryCards?: CategoryCard[];
}

import { APP_CONFIG } from "@/config/app.config";

// Выпадающие подпункты шапки: ключ — url основного пункта меню.
const NAV_SUBMENUS: Record<string, { title: string; url: string }[]> = {
  "/delivery": [
    { title: "Доставка и оплата", url: "/delivery" },
    { title: "Рассрочка и кредит", url: "/rassrochka" },
    { title: "Гарантия", url: "/garantiya" },
  ],
  "/contacts": [
    { title: "Контакты", url: "/contacts" },
    { title: "Шоурум", url: "/showroom" },
  ],
};

const DEFAULT_CATEGORY_CARDS: CategoryCard[] = [
  { title: "Кровати", url: "/catalog/krovati", image: "/images/categories/bed.png?v=2" },
  { title: "Диваны", url: "/catalog/divany", image: "/images/categories/sofa.png?v=2" },
  { title: "Кресла", url: "/catalog/kresla", image: "/images/categories/armchair.png?v=2" },
];

const Header: React.FC<HeaderProps> = ({
  phones = {
    mts: APP_CONFIG.contacts.phone,
    a1: APP_CONFIG.contacts.phoneSecondary,
  },
  navLinks,
  categoryCards,
}) => {
  const h = useHeaderStrings();
  // Хардкод-«Главная» рендерится отдельным элементом до каталога,
  // поэтому из дефолтного списка пропускаем первый элемент.
  // Из CMS приходит список без «Главной» (она генерируется автоматически).
  const NAV_LINKS_AFTER_CATALOG =
    navLinks && navLinks.length > 0 ? navLinks : DEFAULT_NAV_LINKS.slice(1);
  // Состояния для выпадающих меню
  const [isPhoneExpanded, setIsPhoneExpanded] = useState(false);
  const [isMenuExpanded, setIsMenuExpanded] = useState(false);
  const [isNavMenuExpanded, setIsNavMenuExpanded] = useState(false); // TEMP: set to false later
  const [isMobile, setIsMobile] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const phoneCloseTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Stores for cart and favorites - called unconditionally per hooks rules
  const cart = useCartStore();
  const favorites = useFavoritesStore();

  // Use values only after mounting to avoid hydration issues
  const cartTotalItems = isMounted ? cart.totalItems : 0;
  const favoritesTotalItems = isMounted
    ? favorites.items?.length || 0
    : 0;

  // Check if hydrated
  const isHydrated = isMounted;

  // Определение мобильного устройства
  useEffect(() => {
    if (!isHydrated) return;

    const checkIfMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkIfMobile();
    window.addEventListener("resize", checkIfMobile);

    return () => {
      window.removeEventListener("resize", checkIfMobile);
    };
  }, [isHydrated]);

  // Мега-меню «Мебель»: данные из CMS (Header.tsx → category-page.coverImage).
  // Fallback на хардкод, если CMS пуст или не настроены изображения.
  const navMenuItems =
    categoryCards && categoryCards.length > 0
      ? categoryCards
      : DEFAULT_CATEGORY_CARDS;

  const hasManyCategories = navMenuItems.length > 3;

  // Мобильное меню
  // const mobileMenuItems = [
  //   { title: "Главная", url: "/" },
  //   { title: "Каталог", url: "/catalog", items: navMenuItems },
  //   ...NAV_LINKS.slice(1), // Пропускаем главную, так как она уже есть или добавим вручную
  // ];

  // const handleMobileMenuClick = () => {
  //   setIsMenuExpanded(false);
  //   setIsNavMenuExpanded(false);
  //   setIsPhoneExpanded(false);
  // };

  // Функция для закрытия блока телефонов
  const closePhoneDropdown = useCallback(() => {
    setIsPhoneExpanded(false);
    if (phoneCloseTimeoutRef.current) {
      clearTimeout(phoneCloseTimeoutRef.current);
      phoneCloseTimeoutRef.current = null;
    }
  }, []);

  // Функция для открытия блока телефонов (для мобильных устройств)
  const openPhoneDropdown = useCallback(() => {
    setIsPhoneExpanded(true);
    // Очищаем предыдущий таймер
    if (phoneCloseTimeoutRef.current) {
      clearTimeout(phoneCloseTimeoutRef.current);
    }
    // Устанавливаем новый таймер на 5 секунд
    phoneCloseTimeoutRef.current = setTimeout(() => {
      closePhoneDropdown();
    }, 5000);
  }, [closePhoneDropdown]);

  // Обработка скролла - закрываем блок телефонов
  useEffect(() => {
    if (!isHydrated || !isMobile) return;

    let lastScrollY = window.scrollY;
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      // Если скроллим вниз - закрываем
      if (currentScrollY > lastScrollY && currentScrollY > 50) {
        closePhoneDropdown();
      }
      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isHydrated, isMobile, closePhoneDropdown]);

  // Закрываем блок телефонов при открытии меню
  useEffect(() => {
    if (isMenuExpanded && isPhoneExpanded) {
      closePhoneDropdown();
    }
  }, [isMenuExpanded, isPhoneExpanded, closePhoneDropdown]);

  // Очистка таймера при размонтировании
  useEffect(() => {
    return () => {
      if (phoneCloseTimeoutRef.current) {
        clearTimeout(phoneCloseTimeoutRef.current);
      }
    };
  }, []);

  return (
    <>
      <header className={styles.header}>
        <div className={styles.header__wrapper}>
          <div className={styles.header__content}>
            {/* Логотип */}
            <div className={styles.header__logo} tabIndex={0}>
              <Link href="/" title="Dilavia - Главная страница">
                <span>Dilavia</span>
              </Link>
            </div>

            {/* Навигация */}
            <nav className={styles.header__navigation} suppressHydrationWarning>
              <Link
                key="home"
                className={styles.header__link}
                href="/"
                title={h.homeLinkTitle}
              >
                <span>{h.homeLinkLabel}</span>
              </Link>
               <div
                className={`${styles.header__link_menu} ${hasManyCategories ? styles.header__link_menu_static : ""}`}
                onMouseEnter={() => setIsNavMenuExpanded(true)}
                onMouseLeave={() => setIsNavMenuExpanded(false)}
              >
                <div className={styles.header__link}>
                  <Link
                    href="/catalog"
                    className={styles.header__link_text}
                    title={h.catalogLinkTitle}
                  >
                    <span>{h.catalogLinkLabel}</span>
                  </Link>
                  <div
                    className={styles.header__link_arrow}
                    onClick={
                      isHydrated
                        ? () => setIsNavMenuExpanded(!isNavMenuExpanded)
                        : undefined
                    }
                  >
                    <ArrowDownIcon
                      className={`${styles.icon} ${isNavMenuExpanded ? styles.icon_rotated : ""}`}
                    />
                  </div>
                </div>
                {isNavMenuExpanded && (
                  <div className={`${styles.header__expander} ${hasManyCategories ? styles.header__expander_alignLeft : ""}`}>
                    <div
                      className={`${styles.expander} ${styles.menu_expander}`}
                    >
                      <div className={styles.menu_expander__content}>
                        {navMenuItems.map((item, index) => (
                          <div
                            key={`nav-item-${index}`}
                            className={styles.menu_expander__item}
                          >
                            <Link
                              href={item.url}
                              className={styles.menu_expander__cardLink}
                              title={`Перейти в раздел ${item.title}`}
                            >
                              <Image
                                src={item.image}
                                alt={item.title}
                                width={120}
                                height={120}
                                className={styles.menu_expander__image}
                                unoptimized
                              />
                              <span>{item.title}</span>
                              <span className={styles.menu_expander__button}>
                                {h.megaMenuSelectLabel}
                              </span>
                            </Link>
                            {item.subcategories && item.subcategories.length > 0 && (
                              <ul className={styles.menu_expander__sublist}>
                                {item.subcategories.map((sub) => (
                                  <li key={sub.url}>
                                    <Link
                                      href={sub.url}
                                      className={styles.menu_expander__sublink}
                                    >
                                      {sub.title}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              {NAV_LINKS_AFTER_CATALOG.map((link) => {
                const subLinks = NAV_SUBMENUS[link.url];
                if (!subLinks) {
                  return (
                    <Link
                      key={link.url}
                      className={styles.header__link}
                      href={link.url}
                      title={link.navTitle}
                    >
                      <span>{link.title}</span>
                    </Link>
                  );
                }
                return (
                  <div key={link.url} className={styles.header__submenuWrap}>
                    <Link
                      className={styles.header__link}
                      href={link.url}
                      title={link.navTitle}
                      aria-haspopup="true"
                    >
                      <span>{link.title}</span>
                      <span className={styles.header__link_arrow} aria-hidden="true">
                        <ArrowDownIcon className={styles.icon} />
                      </span>
                    </Link>
                    <ul className={styles.header__submenu}>
                      {subLinks.map((sub) => (
                        <li key={sub.url}>
                          <Link href={sub.url} className={styles.header__submenuLink}>
                            {sub.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </nav>

            {/* Информация (телефон, избранное, корзина) */}
            <div className={styles.header__info}>
              {/* Телефон */}
              <div
                className={styles.header__info_phone}
                onMouseEnter={
                  isHydrated
                    ? () => !isMobile && setIsPhoneExpanded(true)
                    : undefined
                }
                onMouseLeave={
                  isHydrated
                    ? () => !isMobile && setIsPhoneExpanded(false)
                    : undefined
                }
                onClick={
                  isHydrated
                    ? () => {
                      if (isMobile) {
                        if (isPhoneExpanded) {
                          closePhoneDropdown();
                        } else {
                          openPhoneDropdown();
                        }
                      }
                    }
                    : undefined
                }
              >
                <div className={styles.header__info_link}>
                  <PhoneIcon className={styles.icon} />
                  <a
                    className={styles.header__info_title}
                    href={`tel:${phones.a1}`}
                    title={h.phoneCallTitle}
                  >
                    {phones.a1}
                  </a>
                </div>
                {isPhoneExpanded && (
                  <div
                    className={styles.header__expander}
                    suppressHydrationWarning
                    onMouseEnter={
                      isHydrated && isMobile
                        ? () => {
                          // При наведении на блок - продлеваем таймер
                          if (phoneCloseTimeoutRef.current) {
                            clearTimeout(phoneCloseTimeoutRef.current);
                          }
                          phoneCloseTimeoutRef.current = setTimeout(() => {
                            closePhoneDropdown();
                          }, 5000);
                        }
                        : undefined
                    }
                  >
                    <div
                      className={`${styles.expander} ${styles.phone_expander}`}
                    >
                      <div className={styles.phone_expander__links}>
                        <a
                          className={`${styles.phone_expander__link} ${styles.mts}`}
                          href={`tel:${phones.mts}`}
                          title={h.phoneCallMtsTitle}
                          onClick={closePhoneDropdown}
                        >
                          <span className={styles.icon}>МТС</span> {phones.mts}
                        </a>
                        <a
                          className={`${styles.phone_expander__link} ${styles.life}`}
                          href={`tel:${phones.a1}`}
                          title={h.phoneCallTitle}
                          onClick={closePhoneDropdown}
                        >
                          <span className={styles.icon}>МТС</span> {phones.a1}
                        </a>
                      </div>
                      <div className={styles.expander__small}>
                        {h.phonesWorkingHoursHint}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Избранное */}
              <div className={styles.header__info_favorite}>
                <Link
                  href="/favorites"
                  className={styles.header__info_link}
                  title={h.favoritesLinkTitle}
                >
                  <HeartIcon />
                  <span
                    className={`${styles.badge} ${!isHydrated ? styles.badge_hidden : ""}`}
                    suppressHydrationWarning
                  >
                    <NumberFlow
                      value={favoritesTotalItems > 99 ? 99 : favoritesTotalItems}
                      format={{ useGrouping: false }}
                      suffix={favoritesTotalItems > 99 ? "+" : ""}
                      locales="ru-RU"
                      respectMotionPreference={false}
                    />
                  </span>
                </Link>
              </div>

              {/* Корзина */}
              <div className={styles.header__info_cart}>
                <Link
                  href="/cart"
                  className={styles.header__info_link}
                  title={h.cartLinkTitle}
                >
                  <CartIcon />
                  <span
                    className={`${styles.badge} ${!isHydrated ? styles.badge_hidden : ""}`}
                    suppressHydrationWarning
                  >
                    <NumberFlow
                      value={cartTotalItems > 99 ? 99 : cartTotalItems}
                      format={{ useGrouping: false }}
                      suffix={cartTotalItems > 99 ? "+" : ""}
                      locales="ru-RU"
                      respectMotionPreference={false}
                    />
                  </span>
                </Link>
              </div>

              {/* Мобильное меню */}
              <div className={styles.header__info_menu}>
                <div
                  className={`${styles.header__info_menu_btn} ${styles.menu_btn} ${isMenuExpanded ? styles.menu_btn_active : ""}`}
                  onClick={
                    isHydrated
                      ? () => {
                        if (isMobile && isPhoneExpanded) {
                          closePhoneDropdown();
                        }
                        setIsMenuExpanded(!isMenuExpanded);
                      }
                      : undefined
                  }
                >
                  <span className={styles.menu_btn__span}></span>
                  <span className={styles.menu_btn__span}></span>
                  <span className={styles.menu_btn__span}></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Мобильная навигация */}
        <MobileMenu
          isOpen={isMenuExpanded}
          onClose={() => setIsMenuExpanded(false)}
          phones={phones}
          categoryCards={categoryCards}
        />

        {/* Оверлей для закрытия меню при клике вне */}
        {(isPhoneExpanded || isMenuExpanded) && isMobile && (
          <div
            className={styles.header__overlay}
            onClick={() => {
              if (isPhoneExpanded) {
                closePhoneDropdown();
              }
              if (isMenuExpanded) {
                setIsMenuExpanded(false);
              }
            }}
          />
        )}
      </header>
    </>
  );
};

export default Header;

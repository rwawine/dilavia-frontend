import Link from "next/link";
import { formatPhone } from "@/shared/lib/utils";
import styles from "./Footer.module.css";

import { APP_CONFIG } from "@/config/app.config";
import { getSiteSettings } from "@/services/siteSettings";
import { getFooter } from "@/services/footer";
import type { LinkComponent, SocialLinkComponent } from "@/services/strapi/types";

const defaultClientLinks: LinkComponent[] = [
  { label: "О фабрике", url: "/about" },
  { label: "Доставка", url: "/delivery" },
  { label: "Рассрочка и кредит", url: "/rassrochka" },
  { label: "Гарантия", url: "/garantiya" },
  { label: "Шоурум", url: "/showroom" },
  { label: "Контакты", url: "/contacts" },
  { label: "Отзывы", url: "/reviews" },
];

const defaultFurnitureLinks: LinkComponent[] = [
  { label: "Диваны в Минске", url: "/catalog/divany" },
  { label: "Кровати для спальни", url: "/catalog/krovati" },
  { label: "Мягкие кресла", url: "/catalog/kresla" },
  { label: "Мебель на заказ", url: "/mebel-na-zakaz" },
];

const defaultSiteLinks: LinkComponent[] = [
  { label: "Главная", url: "/" },
  { label: "Каталог мебели", url: "/catalog" },
  { label: "Мебель на заказ", url: "/mebel-na-zakaz" },
  { label: "Доставка и оплата", url: "/delivery" },
  { label: "Рассрочка и кредит", url: "/rassrochka" },
  { label: "Гарантия", url: "/garantiya" },
  { label: "Шоурум", url: "/showroom" },
  { label: "Отзывы клиентов", url: "/reviews" },
  { label: "О компании", url: "/about" },
  { label: "Блог о мебели", url: "/blog" },
  { label: "Контакты", url: "/contacts" },
  { label: "Избранное", url: "/favorites" },
  { label: "Корзина покупок", url: "/cart" },
];

/** Найти колонку футера по нескольким возможным названиям (regex). */
function pickColumn(
  columns: { title?: string; links?: LinkComponent[] }[] | undefined,
  matchers: RegExp[],
): LinkComponent[] | undefined {
  if (!columns) return undefined;
  const found = columns.find((c) => c.title && matchers.some((re) => re.test(c.title!)));
  return found?.links;
}

function ContactIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function EmailIcon() {
  return (
    <ContactIcon>
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
      <polyline points="22,6 12,13 2,6"></polyline>
    </ContactIcon>
  );
}

function PhoneIcon() {
  return (
    <ContactIcon>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
    </ContactIcon>
  );
}

function TelegramIcon() {
  return (
    <ContactIcon>
      <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z"></path>
    </ContactIcon>
  );
}

function InstagramIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M16.19 2H7.81C4.17 2 2 4.17 2 7.81V16.18C2 19.83 4.17 22 7.81 22H16.18C19.82 22 21.99 19.83 21.99 16.19V7.81C22 4.17 19.83 2 16.19 2ZM12 15.88C9.86 15.88 8.12 14.14 8.12 12C8.12 9.86 9.86 8.12 12 8.12C14.14 8.12 15.88 9.86 15.88 12C15.88 14.14 14.14 15.88 12 15.88ZM17.92 6.88C17.87 7 17.8 7.11 17.71 7.21C17.61 7.3 17.5 7.37 17.38 7.42C17.26 7.47 17.13 7.5 17 7.5C16.73 7.5 16.48 7.4 16.29 7.21C16.2 7.11 16.13 7 16.08 6.88C16.03 6.76 16 6.63 16 6.5C16 6.37 16.03 6.24 16.08 6.12C16.13 5.99 16.2 5.89 16.29 5.79C16.52 5.56 16.87 5.45 17.19 5.52C17.26 5.53 17.32 5.55 17.38 5.58C17.44 5.6 17.5 5.63 17.56 5.67C17.61 5.7 17.66 5.75 17.71 5.79C17.8 5.89 17.87 5.99 17.92 6.12C17.97 6.24 18 6.37 18 6.5C18 6.63 17.97 6.76 17.92 6.88Z"
        fill="currentColor"
      />
    </svg>
  );
}

function findSocial(socials: SocialLinkComponent[] | undefined, network: SocialLinkComponent["network"]): string | undefined {
  return socials?.find((s) => s.network === network)?.url;
}

export async function Footer() {
  const [settings, footer] = await Promise.all([getSiteSettings(), getFooter()]);

  const primaryPhone = settings.phones?.[0]?.number ?? APP_CONFIG.contacts.phone;
  const secondaryPhone = settings.phones?.[1]?.number ?? APP_CONFIG.contacts.phoneSecondary;
  const primaryPhoneTel = settings.phones?.[0]?.tel ?? APP_CONFIG.contacts.phone;
  const secondaryPhoneTel = settings.phones?.[1]?.tel ?? APP_CONFIG.contacts.phoneSecondary;
  const email = settings.emails?.[0] ?? APP_CONFIG.contacts.email;
  const telegram = findSocial(settings.socials, "Telegram") ?? APP_CONFIG.socials.telegram;
  const instagram = findSocial(settings.socials, "Instagram") ?? APP_CONFIG.socials.instagram;
  const workingHours = settings.workingHours ?? APP_CONFIG.ui.workingHours;
  const address = settings.addresses?.[0]?.addressLine ?? APP_CONFIG.contacts.address;
  const city = settings.addresses?.[0]?.city ?? "Минск";
  const country = settings.addresses?.[0]?.country ?? "Беларусь";
  const postalCode = settings.addresses?.[0]?.postalCode ?? "220089";

  const legalName = settings.legal?.legalName ?? APP_CONFIG.company.legalName;
  const certificate =
    settings.legal?.certificateText ?? APP_CONFIG.company.certificate;
  const registration =
    settings.legal?.certificateText ?? APP_CONFIG.company.registration;
  const authority =
    settings.legal?.registrationAuthority ?? APP_CONFIG.company.registrationAuthority;
  const copyrightHolder = settings.legal?.shortName ?? APP_CONFIG.ui.copyrightHolder;

  const clientLinks =
    pickColumn(footer.columns, [/^Покупателю$/i, /^Клиентам$/i]) ?? defaultClientLinks;
  const furnitureBase =
    pickColumn(footer.columns, [/^Каталог$/i, /^Мебель$/i]) ?? defaultFurnitureLinks;
  const furnitureLinks = furnitureBase.some((l) => l.url === "/mebel-na-zakaz")
    ? furnitureBase
    : [...furnitureBase, { label: "Мебель на заказ", url: "/mebel-na-zakaz" }];
  const siteLinks =
    pickColumn(footer.columns, [/^Разделы сайта$/i, /^Навигация$/i]) ?? defaultSiteLinks;

  return (
    <footer
      className={styles.footer}
      itemScope
      itemType="http://schema.org/WPFooter"
    >
      <meta itemProp="copyrightYear" content={new Date().getFullYear().toString()} />
      <meta itemProp="copyrightHolder" content={copyrightHolder} />

      <div className="">
        <div className={styles.grid}>
          {/* Блок 1: Контактная информация */}
          <div className={styles.column}>
            <h3 className={styles.title}>Свяжитесь с нами</h3>
            <div
              className={styles.block}
              itemScope
              itemType="http://schema.org/Organization"
            >
              <meta itemProp="name" content={legalName} />
              <link itemProp="url" href="https://dilavia.by" />

              <div className={styles.contactItem}>
                <a href={`mailto:${email}`} className={styles.link}>
                  <EmailIcon />
                  <span itemProp="email">{email}</span>
                </a>
              </div>

              <div className={styles.contactItem}>
                <a
                  href={`tel:${primaryPhoneTel}`}
                  className={styles.link}
                  title="Основной телефон"
                >
                  <PhoneIcon />
                  <span itemProp="telephone">{formatPhone(primaryPhone)}</span>
                </a>
              </div>

              {secondaryPhone ? (
                <div className={styles.contactItem}>
                  <a
                    href={`tel:${secondaryPhoneTel}`}
                    className={styles.link}
                    title="Дополнительный телефон"
                  >
                    <PhoneIcon />
                    <span itemProp="telephone">{formatPhone(secondaryPhone)}</span>
                  </a>
                </div>
              ) : null}

              {telegram ? (
                <div className={styles.contactItem}>
                  <a
                    href={telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.link}
                    title="Написать в Telegram"
                  >
                    <TelegramIcon />
                    Telegram
                  </a>
                </div>
              ) : null}

              {instagram ? (
                <div className={styles.contactItem}>
                  <a
                    href={instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.link}
                    title="Наш Instagram"
                  >
                    <InstagramIcon />
                    Instagram
                  </a>
                </div>
              ) : null}

              <div
                className={styles.hours}
                itemProp="openingHours"
                content="Mo-Su 00:00-23:59"
              >
                {workingHours}
              </div>

              <div
                itemProp="address"
                itemScope
                itemType="https://schema.org/PostalAddress"
              >
                <meta itemProp="streetAddress" content={address} />
                <meta itemProp="postalCode" content={postalCode} />
                <meta itemProp="addressLocality" content={city} />
                <meta itemProp="addressCountry" content={country} />
              </div>
            </div>
          </div>

          {/* Блок 2: Информация для клиентов */}
          <div className={styles.column}>
            <h3 className={styles.title}>Клиентам</h3>
            <div className={styles.block}>
              <div className={styles.linksGroup}>
                {clientLinks.map((link, index) => (
                  <Link
                    key={index}
                    href={link.url}
                    className={styles.link}
                    title={link.label}
                    target={link.isExternal ? "_blank" : undefined}
                    rel={link.rel}
                  >
                    {link.label}
                  </Link>
                ))}
                <a
                  href={APP_CONFIG.google.reviewUrl}
                  className={styles.link}
                  title="Оставить отзыв о Dilavia в Google"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Отзыв в Google
                </a>
              </div>
            </div>
          </div>

          {/* Блок 3: Категории мебели */}
          <div className={styles.column}>
            <h3 className={styles.title}>Мебель</h3>
            <div className={styles.block}>
              <div className={styles.linksGroup}>
                {furnitureLinks.map((link, index) => (
                  <Link
                    key={index}
                    href={link.url}
                    className={styles.link}
                    title={link.label}
                    target={link.isExternal ? "_blank" : undefined}
                    rel={link.rel}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Блок 4: Юридическая информация */}
          {footer.showLegalInfo !== false ? (
            <div className={styles.column}>
              <div className={styles.block}>
                <div className={styles.legalInfo}>
                  <div>
                    {legalName}
                    <br />
                    {certificate}
                  </div>
                  <div style={{ marginTop: 12 }}>{address}</div>
                  <div style={{ marginTop: 12 }}>
                    {registration}
                    <br />
                    {authority}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* Блок 5: Разделы сайта для быстрых ссылок */}
          <div className={styles.column}>
            <h3 className={styles.title}>Разделы сайта</h3>
            <nav aria-label="Разделы сайта">
              <ul className={styles.linksGroup}>
                {siteLinks.map((link, index) => (
                  <li key={index}>
                    <Link href={link.url} className={styles.link}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}

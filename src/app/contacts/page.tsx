import React from "react";
import type { Metadata } from "next";
import { seoFromCms } from "@/shared/lib/seo/fromCms";
import styles from "./ContactsPage.module.css";
import { ContactForm } from "@/features/contact";
import { PageHeader } from "@/shared/ui/PageHeader";
import { APP_CONFIG } from "@/config/app.config";
import { getSiteSettings } from "@/services/siteSettings";
import { getPageByType } from "@/services/page";
import { findBlock } from "@/services/strapi/blocks";
import { JsonLd } from "@/shared/seo/JsonLd";

// Без собственных метаданных страница наследовала canonical главной («/»):
// Google склеивал /contacts с главной и не индексировал отдельно.
export const metadata: Metadata = seoFromCms(null, "/contacts", {
  title: `Контакты — ${APP_CONFIG.name}, мебельная фабрика в Минске`,
  description: `Адрес, шоурум в Минске (пр-т Независимости 154Д), телефоны и режим работы мебельной фабрики ${APP_CONFIG.name}. Свяжитесь с нами или оставьте заявку на консультацию.`,
});

export default async function ContactsPage() {
  // Тянем данные из CMS параллельно. При любой ошибке используем fallback из APP_CONFIG.
  const [settings, page] = await Promise.all([
    getSiteSettings(),
    getPageByType("contacts"),
  ]);

  const phonePrimary =
    settings.phones?.[0]?.number ?? APP_CONFIG.contacts.phone;
  const phoneSecondary =
    settings.phones?.[1]?.number ?? APP_CONFIG.contacts.phoneSecondary;
  const email = settings.emails?.[0] ?? APP_CONFIG.contacts.email;
  const addressLine =
    settings.addresses?.[0]?.addressLine ?? APP_CONFIG.contacts.address;
  const showroomAddress = APP_CONFIG.contacts.showroom.address;
  const city = settings.addresses?.[0]?.city ?? "Минск";
  const country = settings.addresses?.[0]?.country ?? "Беларусь";
  const postalCode = settings.addresses?.[0]?.postalCode ?? "220089";
  const latitude =
    settings.addresses?.[0]?.latitude ?? APP_CONFIG.contacts.coordinates.lat;
  const longitude =
    settings.addresses?.[0]?.longitude ?? APP_CONFIG.contacts.coordinates.lng;

  const title = page?.title ?? "Наши контакты";

  // Карта берётся из блока blocks.map в CMS, если он есть.
  const mapBlock = findBlock(page, "blocks.map");
  const mapEmbedUrl =
    mapBlock?.embedUrl ??
    "https://yandex.ru/map-widget/v1/?um=constructor%3Acb083bc486aed45f850ece7385add2f7e81cb687e9d55eb869b506291fac6df9&source=constructor";

  // Темы для формы — из CMS если задано, иначе текущий хардкод.
  const contactForm = findBlock(page, "blocks.contact-form");
  const contactDropdownItems = contactForm?.topics ?? [
    { label: "Сотрудничество", value: "cooperation" },
    { label: "Вопрос по заказу", value: "order_question" },
    { label: "Вопрос по товару", value: "product_question" },
    { label: "Другое", value: "other" },
  ];

  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: title,
    description:
      "Контактная информация мебельной фабрики Dilavia: адрес, телефоны, email, карта проезда.",
    url: "https://dilavia.by/contacts",
    mainEntity: [
      {
        "@type": "LocalBusiness",
        name: "Dilavia",
        image: "https://dilavia.by/images/logo.svg",
        priceRange: "$$",
        telephone: phonePrimary,
        email: email,
        address: {
          "@type": "PostalAddress",
          streetAddress: addressLine,
          addressLocality: city,
          postalCode,
          addressCountry: country === "Беларусь" ? "BY" : country,
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude,
          longitude,
        },
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
            opens: "09:00",
            closes: "18:00",
          },
        ],
      },
      {
        "@type": "FurnitureStore",
        name: "Dilavia — шоурум",
        parentOrganization: { "@type": "Organization", name: "Dilavia" },
        telephone: phonePrimary,
        address: {
          "@type": "PostalAddress",
          streetAddress: APP_CONFIG.contacts.showroom.streetAddress,
          addressLocality: "Минск",
          addressCountry: "BY",
        },
      },
    ],
  };

  return (
    <div className={styles.pageContainer}>
      <JsonLd data={contactSchema} />

      <PageHeader
        breadcrumbs={[
          { label: "Главная", href: "/" },
          { label: "Контакты", href: "/contacts" },
        ]}
        title={title}
      />

      <div className={styles.contentWrapper}>
        <aside className={styles.contactInfo}>
          <div className={styles.contactGrid}>
            <div className={styles.contactCard}>
              <div className={styles.iconWrapper}>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </div>
              <div className={styles.cardContent}>
                <div className={styles.cardTitle}>Адрес</div>
                <div className={styles.cardValue}>{addressLine}</div>
              </div>
            </div>

            <div className={styles.contactCard}>
              <div className={styles.iconWrapper}>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </div>
              <div className={styles.cardContent}>
                <div className={styles.cardTitle}>Шоурум</div>
                <div className={styles.cardValue}>
                  {showroomAddress}
                  <div style={{ marginTop: 6 }}>
                    <a href="/showroom">Как добраться</a>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.contactCard}>
              <div className={styles.iconWrapper}>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </div>
              <div className={styles.cardContent}>
                <div className={styles.cardTitle}>Телефон</div>
                <div className={styles.cardValue}>
                  <div style={{ marginBottom: "4px" }}>
                    <a href={`tel:${phonePrimary}`}>{phonePrimary}</a>
                  </div>
                  {phoneSecondary ? (
                    <div>
                      <a href={`tel:${phoneSecondary}`}>{phoneSecondary}</a>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className={styles.contactCard}>
              <div className={styles.iconWrapper}>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </div>
              <div className={styles.cardContent}>
                <div className={styles.cardTitle}>Email</div>
                <div className={styles.cardValue}>
                  <a href={`mailto:${email}`}>{email}</a>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <ContactForm
          showTopic={true}
          showPhone={true}
          title="Форма обратной связи"
          contactDropdownItems={contactDropdownItems}
        />
      </div>

      <div className={styles.mapContainer}>
        <iframe
          src={mapEmbedUrl}
          width="100%"
          height="100%"
          frameBorder="0"
          title="Карта проезда к мебельной фабрике Dilavia"
          loading="lazy"
        />
      </div>
    </div>
  );
}

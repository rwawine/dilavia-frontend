import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Container } from "@/shared/ui/Container";
import { ContactForm } from "@/features/contact";
import { seoFromCms } from "@/shared/lib/seo/fromCms";
import { FAQSchema } from "@/shared/seo/FAQSchema";
import { JsonLd } from "@/shared/seo/JsonLd";
import { APP_CONFIG } from "@/config/app.config";
import styles from "./page.module.css";

const PATH = "/showroom";
const YANDEX_ORG = "https://yandex.by/maps/org/dilavia/224622524576/";
const GOOGLE_MAPS =
  "https://www.google.com/maps/search/?api=1&query=Dilavia+%D0%9F%D1%80%D0%BE%D1%81%D0%BF%D0%B5%D0%BA%D1%82+%D0%9D%D0%B5%D0%B7%D0%B0%D0%B2%D0%B8%D1%81%D0%B8%D0%BC%D0%BE%D1%81%D1%82%D0%B8+154%D0%94+%D0%9C%D0%B8%D0%BD%D1%81%D0%BA";
// Карта привязана к карточке организации Dilavia (пр-т Независимости 154Д) на Яндекс Картах.
const MAP_EMBED =
  "https://yandex.ru/map-widget/v1/?ol=biz&oid=224622524576&z=16";

export const metadata: Metadata = seoFromCms(null, PATH, {
  title: "Шоурум Dilavia в Минске — где купить диван, адрес и как добраться",
  description:
    "Шоурум мягкой мебели Dilavia: пр-т Независимости 154Д, ТЦ «КоронаДом», павильон 130. Ежедневно 10:00–20:00. Как добраться на метро, транспорте и авто, парковка, телефоны.",
  ogImageUrl: "/images/og/showroom.jpg",
  keywords:
    "шоурум dilavia, где купить диван в минске, магазин мягкой мебели минск, коронадом диваны, мебельный салон независимости 154",
});

const FAQ = [
  {
    question: "Где находится шоурум Dilavia?",
    answer:
      "В Минске, пр-т Независимости 154Д, торговый центр «КоронаДом», павильон 130, 1 этаж.",
  },
  {
    question: "Какой режим работы шоурума?",
    answer:
      "Шоурум работает ежедневно с 10:00 до 20:00. Перед поездкой можно позвонить и уточнить, что мы на месте.",
  },
  {
    question: "Как добраться до шоурума на общественном транспорте?",
    answer:
      "Ближайшая остановка «Магистр» находится примерно в 440 метрах пешком. До станции метро «Борисовский тракт» около километра пешком. Можно доехать на такси.",
  },
  {
    question: "Есть ли рядом парковка?",
    answer: "Да, у торгового центра есть парковка.",
  },
  {
    question: "Можно ли оформить рассрочку или кредит в шоуруме?",
    answer:
      "Да. Рассрочку и кредит можно оформить в шоуруме, по телефону или онлайн. Подробные условия описаны на странице «Рассрочка и кредит».",
  },
];

export default function ShowroomPage() {
  const { phone, phoneSecondary, showroom } = APP_CONFIG.contacts;

  const schema = {
    "@context": "https://schema.org",
    "@type": "FurnitureStore",
    name: "Dilavia — шоурум",
    url: `${APP_CONFIG.baseUrl}${PATH}`,
    telephone: phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: showroom.streetAddress,
      addressLocality: "Минск",
      addressCountry: "BY",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "10:00",
        closes: "20:00",
      },
    ],
    parentOrganization: { "@type": "Organization", name: "Dilavia" },
  };

  return (
    <Container>
      <JsonLd data={schema} />
      <FAQSchema items={FAQ} />
      <div className={styles.wrap}>
        <PageHeader
          breadcrumbs={[
            { label: "Главная", href: "/" },
            { label: "Контакты", href: "/contacts" },
            { label: "Где купить", href: PATH },
          ]}
          title="Шоурум Dilavia в Минске: где купить"
        />

        <div className={styles.top}>
          <figure className={styles.hero}>
            <Image
              src="/images/showroom/showroom-pavilion-130.jpg"
              alt="Шоурум Dilavia, павильон 130 в торговом центре «КоронаДом» в Минске: вывеска и витрина с диванами"
              width={958}
              height={720}
              priority
              sizes="(max-width: 900px) 100vw, 640px"
              className={styles.heroImg}
            />
            <figcaption>Шоурум Dilavia, павильон 130, 1 этаж ТЦ «КоронаДом»</figcaption>
          </figure>
          <div>
            <p className={styles.lead}>
              Приезжайте в наш шоурум на проспекте Независимости: здесь можно увидеть мягкую мебель вживую,
              обсудить размеры, выбрать модель и оформить заказ, в том числе в рассрочку или в кредит.
              Шоурум находится в торговом центре «КоронаДом», павильон 130.
            </p>
            <ul className={styles.facts}>
              <li className={styles.fact}><b>10:00–20:00</b>ежедневно</li>
              <li className={styles.fact}><b>павильон 130</b>1 этаж, ТЦ «КоронаДом»</li>
              <li className={styles.fact}><b>440 м</b>до остановки «Магистр»</li>
              <li className={styles.fact}><b>есть парковка</b>у торгового центра</li>
            </ul>
          </div>
        </div>

        <section className={styles.section}>
          <h2 className={styles.h2}>Адрес и контакты</h2>
          <div className={styles.info}>
            <div className={styles.infoCard}>
              <h3>Адрес шоурума</h3>
              <p>{showroom.address}</p>
            </div>
            <div className={styles.infoCard}>
              <h3>Режим работы</h3>
              <p>Ежедневно с 10:00 до 20:00</p>
            </div>
            <div className={styles.infoCard}>
              <h3>Телефоны</h3>
              <p><a href={`tel:${phone}`}>{phone}</a></p>
              {phoneSecondary ? <p><a href={`tel:${phoneSecondary}`}>{phoneSecondary}</a></p> : null}
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>Как добраться</h2>
          <ul className={styles.route}>
            <li><b>Общественный транспорт</b>Ближайшая остановка «Магистр» — около 440 метров пешком.</li>
            <li><b>Метро</b>Станция «Борисовский тракт» — около километра пешком.</li>
            <li><b>На автомобиле</b>Торговый центр находится на проспекте Независимости, рядом с кольцевой дорогой. У ТЦ есть парковка.</li>
            <li><b>Такси</b>Назовите адрес: пр-т Независимости 154Д, ТЦ «КоронаДом».</li>
          </ul>
          <figure className={styles.entrance}>
            <Image
              src="/images/showroom/korona-dom-entrance.jpg"
              alt="Главный вход в торговый центр «КоронаДом» на проспекте Независимости, 154Д в Минске"
              width={958}
              height={720}
              sizes="(max-width: 900px) 100vw, 560px"
              className={styles.heroImg}
            />
            <figcaption>Так выглядит главный вход в ТЦ «КоронаДом». Шоурум находится на 1 этаже, павильон 130.</figcaption>
          </figure>
          <p className={styles.links} style={{ marginTop: 16 }}>
            <a href={YANDEX_ORG} target="_blank" rel="noopener noreferrer">Маршрут в Яндекс Картах</a>
            <a href={GOOGLE_MAPS} target="_blank" rel="noopener noreferrer">Маршрут в Google Картах</a>
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>Мы на карте</h2>
          <iframe
            className={styles.map}
            src={MAP_EMBED}
            title="Шоурум Dilavia на карте Минска"
            loading="lazy"
          />
        </section>

        <section className={`${styles.section} ${styles.text}`}>
          <h2 className={styles.h2}>Что можно сделать в шоуруме</h2>
          <p>
            Посмотреть модели вживую, обсудить размеры и особенности, оформить заказ, договориться об
            индивидуальных размерах. Условия покупки в рассрочку и в кредит описаны на странице{" "}
            <Link href="/rassrochka">«Рассрочка и кредит»</Link>, гарантия и возврат — на странице{" "}
            <Link href="/garantiya">«Гарантия»</Link>, доставка — на странице{" "}
            <Link href="/delivery">«Доставка и оплата»</Link>. Мебель по вашим размерам —{" "}
            <Link href="/mebel-na-zakaz">мебель на заказ</Link>. Весь ассортимент:{" "}
            <Link href="/catalog/divany">диваны</Link>, <Link href="/catalog/krovati">кровати</Link>,{" "}
            <Link href="/catalog/kresla">кресла</Link>.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>Частые вопросы</h2>
          <div className={styles.faq}>
            {FAQ.map((f) => (
              <details key={f.question}>
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={styles.section} id="zayavka">
          <h2 className={styles.h2}>Заранее обсудить визит</h2>
          <div className={styles.formBox}>
            <ContactForm
              title="Оставьте заявку, мы перезвоним"
              leadSource="showroom"
              showPhone
              showTopic={false}
            />
          </div>
        </section>
      </div>
    </Container>
  );
}

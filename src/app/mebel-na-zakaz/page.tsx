import Link from "next/link";
import type { Metadata } from "next";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Container } from "@/shared/ui/Container";
import { ContactForm } from "@/features/contact";
import { seoFromCms } from "@/shared/lib/seo/fromCms";
import { FAQSchema } from "@/shared/seo/FAQSchema";
import { JsonLd } from "@/shared/seo/JsonLd";
import { APP_CONFIG } from "@/config/app.config";
import styles from "./page.module.css";

const PATH = "/mebel-na-zakaz";

export const metadata: Metadata = seoFromCms(null, PATH, {
  title: "Мягкая мебель на заказ в Минске от производителя | Dilavia",
  description:
    "Диваны, кровати и кресла на заказ по вашим размерам: изготовим на своей фабрике в Минске, ткань подберём в шоуруме. Гарантия 18 месяцев, бесплатная доставка по Минску.",
  keywords:
    "мебель на заказ минск, мягкая мебель на заказ, диван на заказ, угловой диван на заказ, кровать на заказ, кресло на заказ",
});

const TYPES = [
  {
    title: "Диваны на заказ",
    text: "Прямые и угловые, с механизмом еврокнижка или тик-так, с ящиком для белья. Размер и сторону угла подбираем под вашу комнату.",
    href: "/catalog/divany",
  },
  {
    title: "Кровати на заказ",
    text: "Мягкие кровати с высоким изголовьем и подъёмным механизмом. Размер под ваш матрас, обивка на выбор.",
    href: "/catalog/krovati",
  },
  {
    title: "Кресла и пуфики",
    text: "Кресла, которые подходят по стилю к дивану или кровати. Можно заказать в той же обивке, чтобы собрать комплект.",
    href: "/catalog/kresla",
  },
];

const STEPS = [
  { t: "Заявка", d: "Оставьте телефон или позвоните: расскажите, что нужно и для какой комнаты." },
  { t: "Выбор модели", d: "Берём за основу модель из каталога и меняем размеры, обивку и детали под вас." },
  { t: "Шоурум", d: "Ткани и цвета подбираем в нашем шоуруме: можно потрогать материал и сравнить оттенки." },
  { t: "Изготовление", d: "Шьём и собираем на собственной фабрике в Минске. Срок изготовления — до 35 рабочих дней, а если вам нужно раньше, постараемся уложиться в ваш срок." },
  { t: "Доставка", d: "По Минску доставляем бесплатно, до подъезда. В другие города отправляем через транспортные компании." },
];

const FAQ = [
  {
    question: "Сколько занимает изготовление мебели на заказ?",
    answer:
      "Срок изготовления — до 35 рабочих дней. Если вам нужно раньше, скажите об этом менеджеру: мы постараемся уложиться в ваш срок. Точную дату назовём после согласования модели, размеров и обивки.",
  },
  {
    question: "Можно ли изменить размер дивана?",
    answer:
      "Да. Размер, сторону угла и высоту можно подобрать под вашу комнату и проём. Расскажите менеджеру, куда будет ставиться мебель, и он предложит подходящий вариант.",
  },
  {
    question: "Где выбрать ткань?",
    answer:
      "Ткани и цвета подбираем в нашем шоуруме: так можно увидеть материал вживую и сравнить оттенки при дневном свете.",
  },
  {
    question: "Сколько стоит мягкая мебель на заказ в Минске?",
    answer:
      "Цена зависит от модели, размеров, ткани и механизма. Ориентир по базовой модели указан в каталоге. Расскажите менеджеру, что нужно, и он рассчитает стоимость по вашей заявке.",
  },
  {
    question: "Есть ли гарантия на мебель на заказ?",
    answer:
      "Да, на всю мебель Dilavia действует гарантия 18 месяцев. Производственные дефекты в этот срок устраняем бесплатно.",
  },
  {
    question: "Вы доставляете мебель в другие города?",
    answer:
      "Да. По Минску доставка бесплатная, до подъезда. В другие города отправляем через транспортные компании.",
  },
];

export default function CustomFurniturePage() {
  const url = `${APP_CONFIG.baseUrl}${PATH}`;
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Изготовление мягкой мебели на заказ",
    serviceType: "Мягкая мебель на заказ",
    areaServed: { "@type": "Country", name: "Беларусь" },
    provider: { "@type": "Organization", name: APP_CONFIG.name, url: APP_CONFIG.baseUrl },
    url,
  };

  return (
    <Container>
      <JsonLd data={serviceSchema} />
      <FAQSchema items={FAQ} />
      <div className={styles.wrap}>
        <PageHeader
          breadcrumbs={[
            { label: "Главная", href: "/" },
            { label: "Мебель на заказ", href: PATH },
          ]}
          title="Мягкая мебель на заказ в Минске"
        />

        <p className={styles.lead}>
          Dilavia — мебельная фабрика в Минске. Изготавливаем диваны, кровати и кресла по вашим размерам: берём
          модель из каталога и подгоняем её под комнату, обивку и привычки семьи. Без посредников, с гарантией
          18 месяцев.
        </p>

        <ul className={styles.facts}>
          <li className={styles.fact}><b>до 35 дней</b>рабочих, можем быстрее</li>
          <li className={styles.fact}><b>18 месяцев</b>гарантия</li>
          <li className={styles.fact}><b>Бесплатно</b>доставка по Минску до подъезда</li>
          <li className={styles.fact}><b>Шоурум</b>подбор ткани вживую</li>
        </ul>

        <section className={styles.section}>
          <h2 className={styles.h2}>Что можно заказать</h2>
          <div className={styles.cards}>
            {TYPES.map((t) => (
              <Link key={t.href} href={t.href} className={styles.card}>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className={`${styles.section} ${styles.text}`}>
          <h2 className={styles.h2}>Диван на заказ по вашим размерам</h2>
          <p>
            Самый частый заказ — диван по размерам комнаты. Выберите тип: <Link href="/catalog/divany/uglovye">угловой диван на
            заказ</Link>, <Link href="/catalog/divany/pryamye">прямой</Link>,{" "}
            <Link href="/catalog/divany/p-obraznye">П-образный</Link> или{" "}
            <Link href="/catalog/divany/yashchik">диван с ящиком для белья</Link>. Механизм —{" "}
            <Link href="/catalog/divany/evroknizhka">еврокнижка</Link> или{" "}
            <Link href="/catalog/divany/tik-tak">тик-так</Link>, обивку подберём в шоуруме. Кровати, в том числе{" "}
            <Link href="/catalog/krovati/detskie">детские</Link>, делаем под ваш матрас.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>Как проходит заказ</h2>
          <ol className={styles.steps}>
            {STEPS.map((s) => (
              <li key={s.t}><b>{s.t}</b>{s.d}</li>
            ))}
          </ol>
        </section>

        <section className={`${styles.section} ${styles.text}`}>
          <h2 className={styles.h2}>Почему заказывать у производителя</h2>
          <p>
            Когда мебель делает фабрика, а не перекупщик, вы говорите напрямую с теми, кто её шьёт и собирает.
            Можно уточнить размеры, выбрать жёсткость и высоту сиденья, заменить ткань или добавить ящик для белья.
            Это особенно важно для нестандартных комнат: узкого проёма, мансарды или кухни-гостиной, куда обычный
            диван «из магазина» не встаёт.
          </p>
          <p>
            Если вы уже присмотрели модель, откройте её в каталоге и напишите нам, что хотите изменить. Если не
            определились, посмотрите подборки: <Link href="/catalog/divany">диваны</Link>,{" "}
            <Link href="/catalog/krovati">кровати</Link>, <Link href="/catalog/kresla">кресла</Link>. А как не
            ошибиться с выбором, читайте в статье{" "}
            <Link href="/blog/myagkaya-mebel-na-zakaz">про мягкую мебель на заказ</Link>.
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
          <h2 className={styles.h2}>Оставьте заявку</h2>
          <div className={styles.formBox}>
            <ContactForm
              title="Расскажите, что хотите заказать"
              leadSource="custom_furniture"
              showPhone
              showTopic={false}
            />
          </div>
        </section>
      </div>
    </Container>
  );
}

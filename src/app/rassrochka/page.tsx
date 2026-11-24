import Link from "next/link";
import type { Metadata } from "next";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Container } from "@/shared/ui/Container";
import { ContactForm } from "@/features/contact";
import { seoFromCms } from "@/shared/lib/seo/fromCms";
import { FAQSchema } from "@/shared/seo/FAQSchema";
import styles from "./page.module.css";

const PATH = "/rassrochka";

export const metadata: Metadata = seoFromCms(null, PATH, {
  title: "Диван в рассрочку в Минске и кредит под 4% | Dilavia",
  description:
    "Диваны и мягкая мебель в рассрочку до 12 месяцев без первого взноса и в кредит «Народный кредит» под 4% до 3 лет. Одобрение от 5 минут. Оформление в шоуруме, по телефону или онлайн.",
  keywords:
    "диван в рассрочку минск, купить диван в рассрочку, диван под 4 процента годовых, купить диван в кредит, народный кредит мебель, рассрочка на мебель, мягкая мебель в рассрочку",
});

const INSTALLMENT_BANKS = [
  "БНБ-Банк",
  "РРБ-Банк",
  "БелВЭБ Банк",
  "Сбер Банк",
  "Банк Дабрабыт",
];

const STEPS = [
  { t: "Выберите модель", d: "Любой диван, кровать или кресло из каталога подходит и для рассрочки, и для кредита." },
  { t: "Свяжитесь с нами", d: "Приезжайте в шоурум, позвоните или напишите нам в Instagram или Telegram. Можно оформить онлайн." },
  { t: "Одобрение", d: "Банк рассматривает заявку от 5 до 60 минут." },
  { t: "Оформление заказа", d: "После одобрения оформляем заказ. Срок изготовления — до 35 рабочих дней." },
];

const FAQ = [
  {
    question: "Можно ли купить диван в рассрочку?",
    answer:
      "Да. Рассрочка действует до 12 месяцев, без процентов и без первоначального взноса. Первоначальный взнос можно внести по желанию. Рассрочку оформляют банки-партнёры: БНБ-Банк, РРБ-Банк, БелВЭБ Банк, Сбер Банк и Банк Дабрабыт.",
  },
  {
    question: "Дороже ли диван в рассрочку, чем при оплате сразу?",
    answer:
      "Да. При оформлении рассрочки цена выбранной модели на 10% выше цены при оплате сразу. Сумму рассрочки вы видите заранее, до оформления заказа.",
  },
  {
    question: "Нужен ли первоначальный взнос?",
    answer:
      "Нет, рассрочка оформляется без первоначального взноса. Если хотите, взнос можно внести по желанию.",
  },
  {
    question: "Что такое «Народный кредит» и на каких условиях он действует?",
    answer:
      "Это кредит под 4% в Беларусбанке на срок до 3 лет. Все наши модели подходят под «Народный кредит».",
  },
  {
    question: "Как купить диван в кредит под 4% годовых?",
    answer:
      "Выберите модель, свяжитесь с нами и оформите «Народный кредит» в Беларусбанке: решение банка обычно приходит от 5 до 60 минут. Кредит под 4% выдаётся на срок до 3 лет и подходит для всех наших моделей.",
  },
  {
    question: "Есть ли ограничения по моделям?",
    answer:
      "Для рассрочки и кредита под 4% ограничений по моделям нет: можно выбрать любую модель из каталога.",
  },
  {
    question: "Сколько ждать одобрения?",
    answer: "Решение банка обычно приходит от 5 до 60 минут.",
  },
  {
    question: "Где можно оформить рассрочку или кредит?",
    answer:
      "В нашем шоуруме, по телефону, а также через наши официальные страницы в Instagram и Telegram. Онлайн-оформление тоже доступно.",
  },
];

export default function InstallmentPage() {
  return (
    <Container>
      <FAQSchema items={FAQ} />
      <div className={styles.wrap}>
        <PageHeader
          breadcrumbs={[
            { label: "Главная", href: "/" },
            { label: "Доставка и оплата", href: "/delivery" },
            { label: "Рассрочка и кредит", href: PATH },
          ]}
          title="Диван в рассрочку и в кредит под 4% в Минске"
        />

        <p className={styles.lead}>
          Купить мягкую мебель Dilavia можно в рассрочку до 12 месяцев без процентов и без первого взноса, а
          также в кредит «Народный кредит» под 4% на срок до 3 лет. Условия подходят для всех моделей из
          каталога. Решение банка приходит от 5 до 60 минут.
        </p>

        <ul className={styles.facts}>
          <li className={styles.fact}><b>до 12 месяцев</b>рассрочка без процентов</li>
          <li className={styles.fact}><b>0 BYN</b>первоначальный взнос</li>
          <li className={styles.fact}><b>4%, до 3 лет</b>«Народный кредит»</li>
          <li className={styles.fact}><b>5–60 минут</b>одобрение</li>
        </ul>

        <section className={styles.section}>
          <h2 className={styles.h2}>Два способа купить в рассрочку или в кредит</h2>
          <div className={styles.options}>
            <div className={styles.option}>
              <span className={styles.badge}>Рассрочка</span>
              <h3>Рассрочка до 12 месяцев</h3>
              <ul>
                <li>без процентов</li>
                <li>без первоначального взноса (взнос можно внести по желанию)</li>
                <li>подходит для всех моделей</li>
              </ul>
              <p style={{ margin: 0 }}>Банки-партнёры:</p>
              <ul className={styles.banks}>
                {INSTALLMENT_BANKS.map((bank) => (
                  <li key={bank}>{bank}</li>
                ))}
              </ul>
              <p className={styles.notice}>
                <b>Важно:</b> при оформлении рассрочки цена выбранной модели на 10% выше цены при оплате сразу.
              </p>
            </div>

            <div className={styles.option}>
              <span className={styles.badge}>Кредит</span>
              <h3>«Народный кредит» под 4%</h3>
              <ul>
                <li>банк — Беларусбанк</li>
                <li>ставка 4%</li>
                <li>срок до 3 лет</li>
                <li>подходят все наши модели</li>
              </ul>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>Пример расчёта рассрочки</h2>
          <div className={styles.example}>
            <p>Модель стоит 3 000 BYN при оплате сразу.</p>
            <p>В рассрочку цена на 10% выше: 3 300 BYN.</p>
            <p>На 12 месяцев это примерно 275 BYN в месяц без процентов и без первого взноса.</p>
            <small>Это пример для понимания, а не предложение по конкретной модели. Точную сумму назовём при оформлении.</small>
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>Как оформить</h2>
          <ol className={styles.steps}>
            {STEPS.map((s) => (
              <li key={s.t}><b>{s.t}</b>{s.d}</li>
            ))}
          </ol>
        </section>

        <section className={`${styles.section} ${styles.text}`}>
          <h2 className={styles.h2}>Как купить диван в рассрочку в Минске</h2>
          <p>
            Выберите диван в каталоге и свяжитесь с нами: приезжайте в шоурум, позвоните или напишите в
            Instagram или Telegram. Банк-партнёр рассматривает заявку от 5 до 60 минут, после одобрения мы
            оформляем заказ. Рассрочка до 12 месяцев действует без процентов и без первоначального взноса,
            цена модели при этом на 10% выше, чем при оплате сразу.
          </p>
          <p>
            Диван под 4% годовых можно купить в кредит «Народный кредит» в Беларусбанке на срок до 3 лет. Он
            подходит для всех моделей из каталога: <Link href="/catalog/divany/pryamye">прямых</Link>,{" "}
            <Link href="/catalog/divany/uglovye">угловых</Link> и{" "}
            <Link href="/catalog/divany/p-obraznye">П-образных диванов</Link>, а также кроватей и кресел.
            Подробный разбор программы читайте в статье{" "}
            <Link href="/blog/kredit-4-procenta-na-myagkuyu-mebel">«Кредит 4% на мягкую мебель»</Link>.
          </p>
        </section>

        <section className={`${styles.section} ${styles.text}`}>
          <h2 className={styles.h2}>С чего начать</h2>
          <p>
            Выберите модель в каталоге: <Link href="/catalog/divany">диваны</Link>,{" "}
            <Link href="/catalog/krovati">кровати</Link>, <Link href="/catalog/kresla">кресла</Link>. Если
            нужна мебель по вашим размерам, посмотрите <Link href="/mebel-na-zakaz">мебель на заказ</Link>.
            Условия доставки и другие способы оплаты описаны на странице{" "}
            <Link href="/delivery">«Доставка и оплата»</Link>. Адрес шоурума и телефоны — на странице{" "}
            <Link href="/contacts">«Контакты»</Link>.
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
          <h2 className={styles.h2}>Оставьте заявку на рассрочку или кредит</h2>
          <div className={styles.formBox}>
            <ContactForm
              title="Мы перезвоним и расскажем условия"
              leadSource="installment"
              showPhone
              showTopic={false}
            />
          </div>
        </section>
      </div>
    </Container>
  );
}

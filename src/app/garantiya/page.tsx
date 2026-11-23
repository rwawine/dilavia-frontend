import Link from "next/link";
import type { Metadata } from "next";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Container } from "@/shared/ui/Container";
import { ContactForm } from "@/features/contact";
import { seoFromCms } from "@/shared/lib/seo/fromCms";
import { FAQSchema } from "@/shared/seo/FAQSchema";
import { APP_CONFIG } from "@/config/app.config";
import styles from "./page.module.css";

const PATH = "/garantiya";

export const metadata: Metadata = seoFromCms(null, PATH, {
  title: "Гарантия на мебель 18 месяцев, возврат и обмен — Dilavia",
  description:
    "Гарантия 18 месяцев на всю мягкую мебель Dilavia. Что входит в гарантию, как обратиться по гарантийному случаю, условия возврата и обмена готовых моделей и мебели на заказ.",
  keywords:
    "гарантия на мебель, гарантия на диван, гарантийный случай, возврат дивана, обмен мебели, гарантия мебельная фабрика минск",
});

const NOT_COVERED = [
  "Мебель, которую покупатель собирал самостоятельно, без специалистов фабрики",
  "Повреждения при самовывозе и подъёме мебели не нашими экспедиторами",
  "Естественный износ ткани и пятна",
  "Нарушение правил эксплуатации",
];

const STEPS = [
  { t: "Свяжитесь с нами", d: "Позвоните по телефону из контактов или оставьте заявку в форме на этой странице. Опишите, что случилось." },
  { t: "Мы отвечаем", d: "Отвечаем на гарантийное обращение до 3 рабочих дней." },
  { t: "Осмотр и решение", d: "Рассматриваем обращение, согласуем с вами осмотр и дальнейшие действия: ремонт или замену." },
];

const FAQ = [
  {
    question: "Какая гарантия на мебель Dilavia?",
    answer:
      "На всю нашу мебель действует гарантия 18 месяцев. Срок отсчитывается с момента получения заказа.",
  },
  {
    question: "Как обратиться по гарантийному случаю?",
    answer:
      "Позвоните нам по телефону из раздела «Контакты» или оставьте заявку в форме на странице гарантии. Отвечаем на обращение до 3 рабочих дней, затем согласуем осмотр и решение.",
  },
  {
    question: "Что не входит в гарантию?",
    answer:
      "Не входят самостоятельная сборка без специалистов фабрики, повреждения при самовывозе и подъёме мебели, естественный износ ткани и пятна, а также нарушение правил эксплуатации.",
  },
  {
    question: "Можно ли вернуть диван?",
    answer:
      "Готовую модель можно вернуть или обменять, если сохранены упаковка, товарный вид и потребительские свойства, а также товарный и кассовый чеки. Мы возвращаем полную стоимость за вычетом стоимости доставки. Мебель, изготовленная на заказ по индивидуальным размерам, возврату не подлежит.",
  },
  {
    question: "Подлежит ли возврату мебель, сделанная по моим размерам?",
    answer:
      "Нет. Мебель на заказ по нестандартным размерам изготавливается под вас и не подлежит возврату. На такую мебель, как и на остальную, действует гарантия 18 месяцев.",
  },
];

export default function WarrantyPage() {
  return (
    <Container>
      <FAQSchema items={FAQ} />
      <div className={styles.wrap}>
        <PageHeader
          breadcrumbs={[
            { label: "Главная", href: "/" },
            { label: "Доставка и оплата", href: "/delivery" },
            { label: "Гарантия и возврат", href: PATH },
          ]}
          title="Гарантия на мебель, возврат и обмен"
        />

        <p className={styles.lead}>
          На всю мебель {APP_CONFIG.name} действует гарантия 18 месяцев. Мы производим мягкую мебель в Минске
          и сами отвечаем за её качество. Ниже описано, что входит в гарантию, как к нам обратиться и на
          каких условиях возможен возврат.
        </p>

        <ul className={styles.facts}>
          <li className={styles.fact}><b>18 месяцев</b>гарантия на всю мебель</li>
          <li className={styles.fact}><b>до 3 рабочих дней</b>ответ на обращение</li>
          <li className={styles.fact}><b>Своё производство</b>фабрика в Минске</li>
        </ul>

        <section className={styles.section}>
          <h2 className={styles.h2}>Что не входит в гарантию</h2>
          <div className={styles.cols}>
            <div className={styles.col}>
              <h3>Гарантия не распространяется на</h3>
              <ul>
                {NOT_COVERED.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>Как обратиться по гарантийному случаю</h2>
          <ol className={styles.steps}>
            {STEPS.map((s) => (
              <li key={s.t}><b>{s.t}</b>{s.d}</li>
            ))}
          </ol>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>Возврат и обмен</h2>
          <div className={styles.options}>
            <div className={styles.option}>
              <span className={styles.badge}>Готовые модели</span>
              <h3>Возврат возможен</h3>
              <ul>
                <li>если сохранены упаковка, товарный вид и потребительские свойства</li>
                <li>нужны товарный и кассовый чеки</li>
                <li>стоимость возвращается за вычетом доставки</li>
              </ul>
            </div>
            <div className={styles.option}>
              <span className={styles.badge}>Мебель на заказ</span>
              <h3>Возврату не подлежит</h3>
              <ul>
                <li>изготавливается по вашим размерам и выбранной ткани</li>
                <li>гарантия 18 месяцев действует так же, как на остальную мебель</li>
              </ul>
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.text}`}>
          <h2 className={styles.h2}>Условия обмена и возврата</h2>
          <ul>
            <li>
              <b>При получении</b> проверьте мебель: комплектность, размеры, ткань и внешний вид. Замечания,
              которые видны сразу, лучше указать в акте приёма, иначе по ним сложно будет что-то доказать.
            </li>
            <li>
              <b>Сборка и доставка своими силами.</b> Если вы собирали мебель сами или привозили и поднимали
              её без наших специалистов, гарантия на возникшие из-за этого повреждения не действует.
            </li>
            <li>
              <b>Мебель на заказ.</b> Изделие по вашим размерам и в выбранной ткани не подойдёт другому
              покупателю, поэтому вернуть его нельзя.
            </li>
            <li>
              <b>Готовые модели.</b> Возврат или обмен возможны, если сохранены упаковка, товарный вид и
              свойства товара и есть товарный и кассовый чеки. Деньги возвращаем за вычетом стоимости
              доставки. Если отказываетесь от товара прямо при доставке, доставка оплачивается вами.
            </li>
            <li>
              <b>Как оформить.</b> Позвоните нам или оставьте заявку в форме ниже.
            </li>
          </ul>
        </section>

        <section className={`${styles.section} ${styles.text}`}>
          <h2 className={styles.h2}>Что ещё полезно знать</h2>
          <p>
            Подробнее о сроках изготовления и доставке читайте на странице{" "}
            <Link href="/delivery">«Доставка и оплата»</Link>, об условиях покупки в рассрочку и в кредит
            — на странице <Link href="/rassrochka">«Рассрочка и кредит»</Link>. Если нужна мебель по вашим
            размерам, посмотрите <Link href="/mebel-na-zakaz">мебель на заказ</Link>. Телефоны и адрес
            шоурума — в разделе <Link href="/contacts">«Контакты»</Link>.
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
          <h2 className={styles.h2}>Гарантийное обращение</h2>
          <div className={styles.formBox}>
            <ContactForm
              title="Опишите проблему, мы свяжемся с вами"
              leadSource="warranty"
              showPhone
              showTopic={false}
            />
          </div>
        </section>
      </div>
    </Container>
  );
}

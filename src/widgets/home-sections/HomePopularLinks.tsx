import Link from "next/link";
import styles from "./HomePopularLinks.module.css";

/**
 * Блок «Популярные разделы каталога» внизу главной: прямые ссылки на подкатегории,
 * рассрочку, мебель на заказ, шоурум и статью про кредит. Внутренняя перелинковка:
 * с главной уходит больше всего веса, а эти страницы раньше получали его только из меню.
 */
const GROUPS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Диваны",
    links: [
      { label: "Прямые диваны", href: "/catalog/divany/pryamye" },
      { label: "Угловые диваны", href: "/catalog/divany/uglovye" },
      { label: "П-образные диваны", href: "/catalog/divany/p-obraznye" },
      { label: "Диваны еврокнижка", href: "/catalog/divany/evroknizhka" },
      { label: "Диваны тик-так", href: "/catalog/divany/tik-tak" },
      { label: "Раскладные диваны", href: "/catalog/divany/raskladnye" },
      { label: "Диваны с ящиком для белья", href: "/catalog/divany/yashchik" },
      { label: "Диваны лофт", href: "/catalog/divany/loft" },
    ],
  },
  {
    title: "Кровати, кресла и пуфы",
    links: [
      { label: "Двуспальные кровати", href: "/catalog/krovati/dvuspalnye" },
      { label: "Детские кровати", href: "/catalog/krovati/detskie" },
      { label: "Кровати с подъёмным механизмом", href: "/catalog/krovati/s-podemnym-mehanizmom" },
      { label: "Кровати с мягким изголовьем", href: "/catalog/krovati/myagkoe-izgolove" },
      { label: "Кресла", href: "/catalog/kresla" },
      { label: "Пуфы", href: "/catalog/pufiki" },
    ],
  },
  {
    title: "Как купить",
    links: [
      { label: "Диван в рассрочку и кредит под 4%", href: "/rassrochka" },
      { label: "Мягкая мебель на заказ в Минске", href: "/mebel-na-zakaz" },
      { label: "Шоурум в Минске", href: "/showroom" },
      { label: "Гарантия на мебель", href: "/garantiya" },
      { label: "Доставка и оплата", href: "/delivery" },
      { label: "Кредит 4% на мягкую мебель", href: "/blog/kredit-4-procenta-na-myagkuyu-mebel" },
    ],
  },
];

export function HomePopularLinks() {
  return (
    <nav className={styles.block} aria-label="Популярные разделы каталога">
      <h2 className={styles.title}>Популярные разделы каталога</h2>
      <div className={styles.groups}>
        {GROUPS.map((g) => (
          <div key={g.title} className={styles.group}>
            <h3 className={styles.groupTitle}>{g.title}</h3>
            <ul className={styles.list}>
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={styles.link}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}

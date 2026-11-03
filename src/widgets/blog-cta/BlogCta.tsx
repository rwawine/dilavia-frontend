/**
 * Блок «Подберём диван под вас» в конце статьи блога: превращает
 * информационный трафик в заявки и ведёт на подборки (внутренняя перелинковка).
 * Подборки выбираются по теме статьи; телефон — из настроек сайта.
 */

import Link from "next/link";
import { getSiteSettings } from "@/services/siteSettings";
import { APP_CONFIG } from "@/config/app.config";
import styles from "./BlogCta.module.css";

interface Chip {
  label: string;
  href: string;
}

const ALL: Record<string, Chip> = {
  tikTak: { label: "Диваны тик-так", href: "/catalog/divany/tik-tak" },
  euro: { label: "Диваны еврокнижка", href: "/catalog/divany/evroknizhka" },
  fold: { label: "Раскладные диваны", href: "/catalog/divany/raskladnye" },
  box: { label: "С ящиком для белья", href: "/catalog/divany/yashchik" },
  corner: { label: "Угловые диваны", href: "/catalog/divany/uglovye" },
  straight: { label: "Прямые диваны", href: "/catalog/divany/pryamye" },
  loft: { label: "Диваны лофт", href: "/catalog/divany/loft" },
};

/** Подборки, близкие по теме статьи. */
function pickChips(text: string): Chip[] {
  const t = text.toLowerCase();
  if (/механизм|еврокнижк|тик-?так|раскладн/.test(t)) {
    return [ALL.tikTak, ALL.euro, ALL.fold, ALL.box];
  }
  if (/пружин|наполнител|каркас|продавц|качеств/.test(t)) {
    return [ALL.fold, ALL.corner, ALL.straight, ALL.tikTak];
  }
  if (/велюр|запах|чистк|уход|ткан|обивк/.test(t)) {
    return [ALL.straight, ALL.corner, ALL.fold, ALL.loft];
  }
  return [ALL.corner, ALL.straight, ALL.tikTak, ALL.euro];
}

export async function BlogCta({ title, slug }: { title: string; slug: string }) {
  const settings = await getSiteSettings();
  const phone =
    settings.phones?.[1]?.number ??
    settings.phones?.[0]?.number ??
    APP_CONFIG.contacts.phone;
  const tel = phone ? `tel:${phone.replace(/[\s()-]/g, "")}` : null;
  const chips = pickChips(`${title} ${slug}`);

  return (
    <aside className={styles.cta} aria-label="Подбор дивана">
      <h2 className={styles.title}>Подберём диван под вас</h2>
      <p className={styles.text}>
        Расскажите, что нужно: подскажем модель и механизм, а если подходящего размера нет, изготовим диван
        на нашей фабрике в Минске. Срок изготовления до 35 рабочих дней, гарантия 18 месяцев.
      </p>
      <div className={styles.chips}>
        {chips.map((c) => (
          <Link key={c.href} href={c.href} className={styles.chip}>
            {c.label}
          </Link>
        ))}
      </div>
      <div className={styles.actions}>
        <Link href="/mebel-na-zakaz#zayavka" className={styles.primary}>
          Оставить заявку
        </Link>
        {tel && (
          <a href={tel} className={styles.secondary}>
            Позвонить {phone}
          </a>
        )}
      </div>
    </aside>
  );
}

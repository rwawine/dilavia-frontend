import Link from "next/link";
import type { CategoryPageRef } from "@/services/strapi/types";
import { RiArrowRightLine } from "@remixicon/react";

interface Props {
  /**
   * parent slug — для URL /catalog/<parent>/<child>.
   * Пустая строка → ссылки верхнего уровня /catalog/<slug> (обзор категорий).
   */
  parentSlug: string;
  items?: CategoryPageRef[] | null;
  /** Необязательная карта slug→кол-во товаров (из categoryStats, без доп. запроса). */
  counts?: Record<string, number>;
  title?: string;
  ctaLabel?: string;
}

export function SubcategoryGrid({
  parentSlug,
  items: subcategories,
  counts,
  title = "Подкатегории",
  ctaLabel = "Смотреть",
}: Props) {
  const items = (subcategories ?? [])
    .filter((c) => c?.slug && c?.title)
    // Если переданы счётчики товаров — показываем ТОЛЬКО непустые подкатегории
    .filter((c) => !counts || (counts[c.slug as string] ?? 0) > 0)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  if (items.length === 0) return null;

  return (
    <section className="w-full flex flex-col gap-4" aria-label={title}>
      {title && (
        <h2 className="text-title-h4 text-text-strong-950">
          {title}
        </h2>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 xl:gap-9 w-full mb-5">
        {items.map((c) => {
          const count = counts?.[c.slug as string];

          return (
            <Link
              key={c.slug}
              href={parentSlug ? `/catalog/${parentSlug}/${c.slug}` : `/catalog/${c.slug}`}
              className="flex flex-col p-6 bg-bg-white-0 rounded-[8px] border border-stroke-soft-200 group hover:border-text-strong-950 transition-colors duration-200"
            >
              <h3 className="text-title-h5 text-text-strong-950 !font-[550] mb-3">
                {c.title}
                {typeof count === "number" && count > 0 && (
                  <span className="text-text-sub-600 font-normal"> · {count}</span>
                )}
              </h3>

              <div className="flex items-center gap-1.5 text-label-md text-text-sub-600 mb-3 lg:mb-1 xl:mb-3 group-hover:text-text-strong-950 transition-colors duration-200">
                {ctaLabel}
                <RiArrowRightLine className="size-5" />
              </div>

              {c.shortDescription && (
                <p className="text-paragraph-md text-text-soft-400">
                  {c.shortDescription}
                </p>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

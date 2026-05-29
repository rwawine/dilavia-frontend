/**
 * Унифицированные интервалы ISR-кэширования для Next.js fetch.
 *
 * Все запросы к Strapi должны использовать одну из этих констант,
 * а не магические числа. Обновления контента приходят через on-demand
 * revalidation (см. /api/revalidate + Strapi webhooks), а эти интервалы —
 * безопасный TTL «на всякий случай».
 *
 * Подход:
 *  - SHORT  — динамика с обратной связью (главная: hero, marquee).
 *  - MEDIUM — обычный контент (страницы, блог-листинги, about).
 *  - LONG   — редко меняющийся контент (каталог, site-settings, header/footer).
 */
export const REVALIDATE = {
  SHORT: 60,
  MEDIUM: 300,
  LONG: 3600,
} as const;

export type RevalidateInterval = (typeof REVALIDATE)[keyof typeof REVALIDATE];

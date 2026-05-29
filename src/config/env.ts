import { z } from "zod";

/**
 * Единый валидатор переменных окружения.
 *
 * ВАЖНО: здесь валидируются ИМЕННО те переменные, которые реально читает код.
 * Раньше валидатор проверял `NEXT_PUBLIC_API_URL` (дефолт на домен фронта),
 * который никто не использовал, тогда как Strapi-клиент читал
 * `NEXT_PUBLIC_STRAPI_URL`. Это давало ложную уверенность и расхождение
 * конфигурации. Теперь источник истины один — `NEXT_PUBLIC_STRAPI_URL`.
 *
 * NEXT_PUBLIC_* инлайнятся Next.js на этапе сборки (доступны и на клиенте).
 * Остальное — только сервер.
 */
const envSchema = z.object({
  // ── Public (CLIENT + SERVER) ──────────────────────────────────────────
  /** REST-эндпоинт Strapi. ЕДИНСТВЕННЫЙ источник базового URL для API-клиента. */
  NEXT_PUBLIC_STRAPI_URL: z
    .string()
    .url()
    .default("https://admin.dilavia.by/api"),
  /** Базовый URL самого фронта (для canonical/OG/sitemap). */
  NEXT_PUBLIC_BASE_URL: z.string().url().default("https://dilavia.by"),

  // ── Server-only ───────────────────────────────────────────────────────
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  /** Bearer-токен для приватных эндпоинтов Strapi (read-only). Необязателен. */
  STRAPI_API_TOKEN: z.string().optional(),
  /** Общий секрет для on-demand ISR-ревалидации (совпадает со Strapi). */
  REVALIDATE_SECRET: z.string().optional(),
  /** SMTP-доступ для отправки форм (если пусто — формы вернут ошибку отправки). */
  GMAIL_USER: z.string().optional(),
  GMAIL_APP_PASSWORD: z.string().optional(),
});

const processEnv = {
  NEXT_PUBLIC_STRAPI_URL: process.env.NEXT_PUBLIC_STRAPI_URL,
  NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
  NODE_ENV: process.env.NODE_ENV,
  STRAPI_API_TOKEN: process.env.STRAPI_API_TOKEN,
  REVALIDATE_SECRET: process.env.REVALIDATE_SECRET,
  GMAIL_USER: process.env.GMAIL_USER,
  GMAIL_APP_PASSWORD: process.env.GMAIL_APP_PASSWORD,
};

const parsed = envSchema.safeParse(processEnv);

if (!parsed.success) {
  console.error(
    "❌ Invalid environment variables:",
    JSON.stringify(parsed.error.format(), null, 4),
  );
  // В проде падаем сразу: лучше упасть на старте, чем тихо работать с битым URL.
  if (process.env.NODE_ENV === "production") {
    throw new Error("Invalid environment variables — см. лог выше.");
  }
}

export const ENV = parsed.success
  ? parsed.data
  : (processEnv as z.infer<typeof envSchema>);

export const IS_PRODUCTION = ENV.NODE_ENV === "production";
export const IS_DEVELOPMENT = ENV.NODE_ENV === "development";
export const IS_TEST = ENV.NODE_ENV === "test";

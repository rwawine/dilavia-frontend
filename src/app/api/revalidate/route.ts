/**
 * On-demand revalidation для Next.js.
 * Вызывается:
 *   - Нативным Webhook'ом Strapi (Settings → Webhooks): payload `{ model, uid, entry }`.
 *     Теги выводятся из модели через MODEL_TO_TAGS — настраивать на фронте ничего не нужно.
 *   - Lifecycle-хуками Strapi или ручным вызовом: явный payload `{ tag | tags | path }`.
 *
 * Защищён секретом из переменной окружения REVALIDATE_SECRET.
 *
 * Использование:
 *   POST /api/revalidate?secret=...            (или header X-Revalidate-Secret)
 *   Body (нативный вебхук Strapi):  { "model": "product", "entry": { "slug": "divan-aspen" } }
 *   Body (явные теги):              { "tags": ["site-settings", "header"] }
 *                                   { "tag": "home-page" }  |  { "path": "/contacts" }
 */

import { revalidateTag, revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

/**
 * Карта моделей Strapi → теги ISR-кэша ЭТОГО приложения.
 * Источник истины по тегам — `next: { tags: [...] }` в сервисах (src/services, src/entities).
 * Держите её в синхроне с тегами в коде при добавлении новых коллекций.
 */
type StrapiEntry = Record<string, unknown>;
const MODEL_TO_TAGS: Record<string, (entry: StrapiEntry) => Array<string | null | undefined>> = {
  // Каталог
  product: (e) => ["products", "sitemap", e.slug ? `product:${e.slug}` : null],
  "category-page": (e) => ["category-pages", e.slug ? `category-page:${e.slug}` : null],

  // Главная и её блоки
  "home-page": () => ["home-page"],
  "home-slide": () => ["home-slides", "home-page"],

  // Глобальные single-types (layout)
  "site-settings": () => ["site-settings"],
  header: () => ["header"],
  footer: () => ["footer"],
  "ui-strings": () => ["ui-strings"],
  "checkout-settings": () => ["checkout-settings"],
  about: () => ["about"],
  "benefit-section": () => ["benefit-section"],

  // Контентные коллекции
  // pageType — основной ключ маршрутизации; slug дублируем как запасной тег.
  page: (e) => [
    e.pageType ? `page:${e.pageType}` : null,
    e.slug ? `page:${e.slug}` : null,
  ],
  "blog-post": () => ["blog-posts", "sitemap"],
  review: (e) => ["reviews", e.productSlug ? `reviews:${e.productSlug}` : null],
};

/** Извлекает короткое имя модели из payload вебхука (`model` или хвост `uid`). */
function resolveModel(body: Record<string, unknown>): string | undefined {
  if (typeof body.model === "string") return body.model;
  if (typeof body.uid === "string") return body.uid.split(".").pop();
  return undefined;
}

export async function POST(request: NextRequest) {
  const secret =
    request.headers.get("x-revalidate-secret") ||
    request.nextUrl.searchParams.get("secret");

  if (!process.env.REVALIDATE_SECRET) {
    return NextResponse.json(
      { ok: false, error: "REVALIDATE_SECRET не настроен на фронте" },
      { status: 500 },
    );
  }
  if (secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    // Тело может быть пустым — это нормально для query-варианта.
  }

  // Собираем теги из всех поддерживаемых источников (можно комбинировать).
  const tagSet = new Set<string>();

  // 1) Явные теги — { tag } / { tags } / ?tag=
  const explicitTag =
    (typeof body.tag === "string" ? body.tag : undefined) ??
    request.nextUrl.searchParams.get("tag") ??
    undefined;
  if (explicitTag) tagSet.add(explicitTag);
  if (Array.isArray(body.tags)) {
    for (const t of body.tags) if (typeof t === "string") tagSet.add(t);
  }

  // 2) Нативный вебхук Strapi — выводим теги из модели.
  const model = resolveModel(body);
  if (model && MODEL_TO_TAGS[model]) {
    const entry = (body.entry as StrapiEntry) ?? {};
    for (const t of MODEL_TO_TAGS[model](entry)) {
      if (t) tagSet.add(t);
    }
  }

  const path =
    (typeof body.path === "string" ? body.path : undefined) ??
    request.nextUrl.searchParams.get("path") ??
    undefined;

  const revalidated: string[] = [];
  for (const t of tagSet) {
    revalidateTag(t);
    revalidated.push(`tag:${t}`);
  }
  if (path) {
    revalidatePath(path);
    revalidated.push(`path:${path}`);
  }

  return NextResponse.json({
    ok: true,
    model: model ?? null,
    revalidated,
    now: Date.now(),
  });
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    usage:
      'POST /api/revalidate?secret=... — нативный вебхук Strapi { model, entry } ИЛИ явные { tag | tags | path }',
  });
}

/**
 * On-demand revalidation для Next.js.
 * Вызывается:
 *   - Webhook'ом Strapi (publish/unpublish любой коллекции).
 *   - Lifecycle-хуками Strapi (см. dilavia-strapi/src/api/*\/content-types/*\/lifecycles.ts).
 *
 * Защищён секретом из переменной окружения REVALIDATE_SECRET.
 *
 * Использование:
 *   POST /api/revalidate
 *   Headers: { "X-Revalidate-Secret": "..." }
 *   Body:    { "tag": "site-settings" }    — или
 *            { "tags": ["site-settings", "header", "footer"] } — или
 *            { "path": "/contacts" }
 */

import { revalidateTag, revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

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

  let body: { tag?: string; tags?: string[]; path?: string } = {};
  try {
    body = await request.json();
  } catch {
    // Тело может быть пустым — это нормально для query-варианта.
  }

  const tag = body.tag ?? request.nextUrl.searchParams.get("tag") ?? undefined;
  const tags = body.tags ?? (tag ? [tag] : []);
  const path = body.path ?? request.nextUrl.searchParams.get("path") ?? undefined;

  const revalidated: string[] = [];

  for (const t of tags) {
    revalidateTag(t);
    revalidated.push(`tag:${t}`);
  }
  if (path) {
    revalidatePath(path);
    revalidated.push(`path:${path}`);
  }

  return NextResponse.json({ ok: true, revalidated, now: Date.now() });
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    usage:
      'POST /api/revalidate с заголовком "X-Revalidate-Secret" и body { "tag" | "tags" | "path" }',
  });
}

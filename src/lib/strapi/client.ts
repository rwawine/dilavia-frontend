/**
 * Единый клиент Strapi.
 *
 * Все обращения к /api Strapi с фронта (server и client-компоненты) должны идти
 * через этот модуль. Покрывает:
 *   - get<T>(path, params?, opts?)      — GET с populate-helper и Next.js ISR-кэшем.
 *   - post<T>(path, body, opts?)        — POST для submit-эндпоинтов.
 *   - getOne<T>(path, params?, opts?)   — GET с распаковкой `.data` и возвратом null при 404.
 *   - getList<T>(path, params?, opts?)  — GET с распаковкой `.data` массивом.
 *
 * Особенности:
 *   - Базовый URL берётся из NEXT_PUBLIC_STRAPI_URL (с дефолтом на прод).
 *   - Retry на 5xx (экспоненциальная задержка).
 *   - Timeout 30s через AbortController.
 *   - Ошибки 4xx (кроме 404) — выбрасываются как StrapiError.
 *   - 404 — возвращает null (для опциональных ресурсов).
 *
 * Не используйте `fetch` напрямую для Strapi нигде в src/.
 */

import { logger } from "@/shared/lib/logger";
import { REVALIDATE } from "@/shared/config/revalidate";
import { ENV } from "@/config/env";

const DEFAULT_TIMEOUT_MS = 30_000;
const DEFAULT_RETRIES = 2;

export interface StrapiResponse<T> {
  data: T;
  meta?: {
    pagination?: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

export interface StrapiMedia {
  id?: number;
  documentId?: string;
  url: string;
  alternativeText?: string | null;
  width?: number;
  height?: number;
  formats?: Record<string, { url: string; width: number; height: number }>;
}

export class StrapiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    public url: string,
    public details?: unknown,
  ) {
    super(`Strapi ${status} ${statusText} @ ${url}`);
    this.name = "StrapiError";
  }
}

export interface StrapiRequestOptions {
  /** Параметры для query-string (populate, filters, pagination, sort). */
  params?: Record<string, unknown>;
  /** Next.js fetch options. */
  next?: { revalidate?: number; tags?: string[] };
  /** Override cache strategy ("no-store" для всегда-свежих ответов). */
  cache?: RequestCache;
  /** Кастомные заголовки. */
  headers?: Record<string, string>;
  /** Таймаут в мс (default: 30s). */
  timeout?: number;
  /** Кол-во ретраев для 5xx (default: 2). */
  retries?: number;
  /** Bearer токен (для приватных эндпоинтов). По умолчанию — из STRAPI_API_TOKEN env. */
  token?: string;
}

export function getStrapiBaseUrl(): string {
  // Источник истины — валидированный ENV (config/env.ts), а не сырой process.env.
  return ENV.NEXT_PUBLIC_STRAPI_URL.replace(/\/+$/, "");
}

/** Server-only токен Strapi из валидированного ENV (undefined в браузере). */
function getApiToken(): string | undefined {
  return ENV.STRAPI_API_TOKEN;
}

function buildUrl(path: string, params?: Record<string, unknown>): string {
  const base = getStrapiBaseUrl();
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  // Не используем URL() — он ломает квадратные скобки в populate[…].
  const qs = params ? toQueryString(params) : "";
  return `${base}${cleanPath}${qs ? `?${qs}` : ""}`;
}

/**
 * Преобразует объект параметров в query-string в формате Strapi.
 * Поддерживает вложенные объекты (populate[seo][populate]=*) и массивы (fields[0]=slug).
 */
function toQueryString(
  params: Record<string, unknown>,
  prefix = "",
): string {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    const k = prefix ? `${prefix}[${key}]` : key;
    if (Array.isArray(value)) {
      value.forEach((v, i) => {
        if (v && typeof v === "object") {
          parts.push(toQueryString(v as Record<string, unknown>, `${k}[${i}]`));
        } else {
          parts.push(`${encodeURIComponent(`${k}[${i}]`)}=${encodeURIComponent(String(v))}`);
        }
      });
    } else if (value && typeof value === "object") {
      parts.push(toQueryString(value as Record<string, unknown>, k));
    } else {
      parts.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(value))}`);
    }
  }
  return parts.filter(Boolean).join("&");
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function request<T>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  path: string,
  body: unknown,
  opts: StrapiRequestOptions,
): Promise<T | null> {
  const url = buildUrl(path, opts.params);
  const timeout = opts.timeout ?? DEFAULT_TIMEOUT_MS;
  const retries = opts.retries ?? DEFAULT_RETRIES;
  const token = opts.token ?? getApiToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(opts.headers ?? {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  let lastError: unknown = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    const startedAt = Date.now();

    try {
      const res = await fetch(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
        cache: opts.cache,
        ...(opts.next ? { next: opts.next } : {}),
      });
      clearTimeout(timeoutId);

      const duration = Date.now() - startedAt;
      logger.api(method, url, duration);

      if (res.status === 404) return null;

      if (!res.ok) {
        let details: unknown = undefined;
        try {
          details = await res.json();
        } catch {
          /* body may be empty */
        }
        if (res.status >= 500 && attempt < retries) {
          logger.warn(`[strapi] retry ${attempt + 1}/${retries} ${res.status} ${url}`);
          await sleep(150 * Math.pow(2, attempt));
          continue;
        }
        throw new StrapiError(res.status, res.statusText, url, details);
      }

      if (res.status === 204) return null;
      return (await res.json()) as T;
    } catch (err) {
      clearTimeout(timeoutId);
      lastError = err;
      if (err instanceof StrapiError) throw err;
      if (attempt < retries) {
        await sleep(150 * Math.pow(2, attempt));
        continue;
      }
    }
  }

  if (lastError instanceof Error) {
    logger.warn(`[strapi] failed ${method} ${url}: ${lastError.message}`);
    throw lastError;
  }
  throw new Error(`[strapi] failed ${method} ${url}`);
}

/**
 * GET с возвратом полного StrapiResponse<T>.
 * Возвращает null при 404 или сетевой ошибке (для опциональных ресурсов используйте `getSafe`).
 */
export async function get<T>(
  path: string,
  options: StrapiRequestOptions = {},
): Promise<StrapiResponse<T> | null> {
  return request<StrapiResponse<T>>("GET", path, undefined, {
    next: { revalidate: REVALIDATE.SHORT, ...options.next },
    ...options,
  });
}

/**
 * GET, который никогда не throw'ает (для опциональных ресурсов).
 * Возвращает null при любой ошибке.
 */
export async function getSafe<T>(
  path: string,
  options: StrapiRequestOptions = {},
): Promise<StrapiResponse<T> | null> {
  try {
    return await get<T>(path, options);
  } catch (err) {
    logger.warn(`[strapi] getSafe swallowed: ${(err as Error).message}`);
    return null;
  }
}

/**
 * GET singleton/single-type: возвращает только .data, либо null.
 */
export async function getOne<T>(
  path: string,
  options: StrapiRequestOptions = {},
): Promise<T | null> {
  const res = await getSafe<T>(path, options);
  return res?.data ?? null;
}

/**
 * GET collection: возвращает массив .data и мета (для пагинации).
 */
export async function getList<T>(
  path: string,
  options: StrapiRequestOptions = {},
): Promise<{ data: T[]; meta: StrapiResponse<T>["meta"] }> {
  const res = await getSafe<T[]>(path, options);
  return { data: (res?.data as T[]) ?? [], meta: res?.meta };
}

/**
 * POST с произвольным body. Для Strapi submit-эндпоинтов оборачиваем в `{ data: ... }`,
 * если body не помечен `raw`.
 */
export async function post<TRes, TBody = unknown>(
  path: string,
  body: TBody,
  options: StrapiRequestOptions & { raw?: boolean } = {},
): Promise<TRes> {
  const wrapped = options.raw ? body : { data: body };
  // POST не кэшируем
  const res = await request<TRes>("POST", path, wrapped, {
    cache: "no-store",
    ...options,
  });
  if (res === null) {
    throw new Error(`[strapi] POST ${path} returned null/204`);
  }
  return res;
}

// ============================================================================
// Backwards-compat re-exports (используются в существующих сервисах).
// Когда мигрируем все вызовы, эти алиасы можно будет удалить.
// ============================================================================

/** @deprecated Используйте `get` или `getSafe` из @/lib/strapi/client */
export const strapiFetch = getSafe;

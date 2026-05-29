/**
 * @deprecated Этот модуль — тонкая обёртка над @/lib/strapi/client.
 * Все новые вызовы должны использовать новый клиент напрямую:
 *   import { get, getSafe, getOne, getList, post } from "@/lib/strapi/client";
 */

import { getSafe, type StrapiRequestOptions } from "@/lib/strapi/client";
import type { StrapiResponse } from "@/lib/strapi/client";

export {
  getStrapiBaseUrl,
  type StrapiResponse,
  type StrapiMedia,
} from "@/lib/strapi/client";

type LegacyFetchInit = Omit<RequestInit, "next"> & {
  next?: { revalidate?: number; tags?: string[] };
};

/**
 * @deprecated Compat-обёртка: старая сигнатура `(path, params?, init?)`.
 * Используйте `getSafe(path, { params, next, ... })` напрямую.
 */
export async function strapiFetch<T>(
  path: string,
  _legacyParams?: Record<string, unknown>,
  init?: LegacyFetchInit,
): Promise<StrapiResponse<T> | null> {
  const options: StrapiRequestOptions = {
    params: _legacyParams,
    next: init?.next,
    headers: init?.headers as Record<string, string> | undefined,
  };
  return getSafe<T>(path, options);
}

/**
 * @deprecated Используйте `get` или throw-вариант из @/lib/strapi/client.
 */
export async function strapiFetchRequired<T>(
  path: string,
  _legacyParams?: Record<string, unknown>,
  init?: LegacyFetchInit,
): Promise<StrapiResponse<T>> {
  const res = await strapiFetch<T>(path, _legacyParams, init);
  if (!res) throw new Error(`Strapi resource not found: ${path}`);
  return res;
}

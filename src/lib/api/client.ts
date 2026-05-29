/**
 * @deprecated Этот модуль — тонкая обёртка над @/lib/strapi/client для совместимости.
 * Новый код должен использовать @/lib/strapi/client напрямую.
 */

import { logger } from "@/shared/lib/logger";
import { StrapiError } from "@/lib/strapi/client";

export { getStrapiBaseUrl } from "@/lib/strapi/client";

const DEFAULT_TIMEOUT = 30_000;
const DEFAULT_RETRIES = 2;

interface FetchOptions extends RequestInit {
  timeout?: number;
  retries?: number;
}

/** @deprecated Используйте StrapiError из @/lib/strapi/client. */
export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    public url: string,
    message?: string,
  ) {
    super(message || `API Error ${status}: ${statusText}`);
    this.name = "ApiError";
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Generic JSON fetch с retry+timeout. Используется blog/product API.
 * Кэш и теги задаются через options.next (Next.js fetch).
 *
 * @deprecated Для Strapi-эндпоинтов используйте @/lib/strapi/client → get/getOne/getList.
 */
export async function fetchJson<T>(
  url: string,
  options: FetchOptions = {},
): Promise<T> {
  const {
    timeout = DEFAULT_TIMEOUT,
    retries = DEFAULT_RETRIES,
    ...fetchOptions
  } = options;

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const startTime = Date.now();
      const response = await fetch(url, {
        ...fetchOptions,
        signal: controller.signal,
      });

      if (!response.ok) {
        clearTimeout(timeoutId);
        if (response.status >= 500 && attempt < retries) {
          logger.warn(`Retry ${attempt + 1}/${retries} for ${url} - status ${response.status}`);
          await sleep(100 * Math.pow(2, attempt));
          continue;
        }
        throw new ApiError(response.status, response.statusText, url);
      }

      const data = (await response.json()) as T;
      clearTimeout(timeoutId);
      logger.api("GET", url, Date.now() - startTime);
      return data;
    } catch (error) {
      clearTimeout(timeoutId);

      const isInternalAbort = controller.signal.aborted;
      const originalError = error instanceof Error ? error : new Error(String(error));

      let wrappedError: Error;
      if (originalError.name === "AbortError" && isInternalAbort) {
        wrappedError = new Error(`Timeout after ${timeout}ms fetching ${url}`);
      } else if (originalError.name === "AbortError") {
        wrappedError = new Error(`AbortError (external): ${originalError.message} (${url})`);
      } else {
        wrappedError = new Error(`${originalError.message} (${url})`);
      }

      lastError = wrappedError;
      logger.warn(lastError.message);

      if (attempt < retries) {
        await sleep(100 * Math.pow(2, attempt));
        continue;
      }
    }
  }

  throw lastError || new Error(`Failed to fetch ${url}`);
}

/** @deprecated Не используется — оставлен для возможной legacy-совместимости. */
export async function fetchWithRetry(
  url: string,
  options: FetchOptions = {},
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    options.timeout || DEFAULT_TIMEOUT,
  );
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timeoutId);
    return res;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}

export { StrapiError };

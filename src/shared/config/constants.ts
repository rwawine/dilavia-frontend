/**
 * @deprecated Use @/config/index instead.
 * This file exists for backward compatibility.
 */

import { UI_CONFIG } from "@/config";
import { SEO_CONFIG } from "@/config/seo.config";

export const STATUS_LABELS = UI_CONFIG.STATUS_LABELS as Record<string, string>;

export const STORAGE_KEYS = UI_CONFIG.STORAGE;

export const PAGINATION_DEFAULTS = {
  PAGE_SIZE: UI_CONFIG.PAGINATION.DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE: UI_CONFIG.PAGINATION.MAX_PAGE_SIZE,
} as const;

export const ANIMATION_DURATIONS = UI_CONFIG.ANIMATION;

export const BREAKPOINTS = UI_CONFIG.BREAKPOINTS;

export const CART_CONSTANTS = UI_CONFIG.CART;

export const SEO_DEFAULTS = SEO_CONFIG;

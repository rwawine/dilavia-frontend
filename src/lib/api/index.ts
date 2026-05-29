/**
 * API module barrel exports
 * Provides clean import path for low-level generic API utilities.
 */

// Core client utilities
export { ApiError, fetchJson, getStrapiBaseUrl } from "./client";

// Helper utilities
export { blocksToText, safeParse } from "./helpers";

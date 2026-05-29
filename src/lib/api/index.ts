/**
 * API module barrel exports.
 *
 * Единственный Strapi-клиент живёт в @/lib/strapi/client
 * (get/getSafe/getOne/getList/post). Здесь — только утилиты-хелперы.
 */

// Низкоуровневые утилиты единого клиента
export { getStrapiBaseUrl, StrapiError } from "@/lib/strapi/client";

// Helper utilities
export { blocksToText, safeParse } from "./helpers";

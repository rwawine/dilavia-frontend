/**
 * General utility functions
 * Core utilities used across the application
 *
 * Note: Domain-specific utilities have been organized into separate modules:
 * - @/lib/formatting - Price, date, phone, file size formatting
 * - @/lib/text - Text manipulation (truncate, slug generation)
 * - @/lib/validation/validators - Input validation functions
 */

// ============================================================================
// Re-exports for backward compatibility
// ============================================================================

// Formatting utilities
export {
  formatPrice,
  formatDate,
  formatDateTime,
  formatFileSize,
  formatPhone,
} from "./formatting";

// Text utilities
export { truncateText, generateSlug } from "./text";

// Validation utilities
export { isValidEmail, isValidPhone } from "../validation/validators";

// ============================================================================
// Core Utilities
// ============================================================================

/**
 * Combines CSS class names (similar to clsx)
 * Filters out falsy values and joins with space
 * @param classes - Class names to combine
 * @returns Combined class string
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Generates a unique ID
 * Combines random string with timestamp for uniqueness
 * @returns Unique identifier string
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
}

/**
 * Checks if a value is empty
 * Handles null, undefined, strings, arrays, Maps, Sets, and objects
 * @param value - Value to check
 * @returns true if value is considered empty
 */
export function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  if (value instanceof Map || value instanceof Set) return value.size === 0;
  if (typeof value === "object") return Object.keys(value).length === 0;
  return false;
}

/**
 * Delays execution for specified milliseconds
 * @param ms - Milliseconds to wait
 * @returns Promise that resolves after delay
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Safely parses JSON with optional fallback
 * @param json - JSON string to parse
 * @param fallback - Fallback value if parsing fails
 * @returns Parsed value or fallback
 */
export function safeJsonParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

/**
 * Creates a debounced version of a function
 * @param fn - Function to debounce
 * @param ms - Delay in milliseconds
 * @returns Debounced function
 */
export function debounce<T extends (...args: Parameters<T>) => void>(
  fn: T,
  ms: number,
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), ms);
  };
}

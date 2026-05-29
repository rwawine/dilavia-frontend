/**
 * Formatting utilities
 * Functions for formatting various data types for display
 */

// ============================================================================
// Currency Formatting
// ============================================================================

/**
 * Formats a price in BYN currency
 * @param price - The price value to format
 * @returns Formatted price string (e.g., "1 500 BYN")
 */
export function formatPrice(price: number): string {
  if (typeof price !== "number") return "0 BYN";
  return new Intl.NumberFormat("ru-BY", {
    style: "currency",
    currency: "BYN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

// ============================================================================
// Date Formatting
// ============================================================================

/**
 * Formats a date to Russian locale format (DD.MM.YYYY)
 * @param date - Date string or Date object
 * @returns Formatted date string
 */
export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString("ru-RU", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
}

/**
 * Formats a date and time to Russian locale format
 * @param date - Date string or Date object
 * @returns Formatted date and time string
 */
export function formatDateTime(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleString("ru-RU", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ============================================================================
// File Size Formatting
// ============================================================================

/**
 * Formats bytes to human-readable file size
 * @param bytes - Size in bytes
 * @returns Formatted size string (e.g., "1.5 МБ")
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Б";
  const k = 1024;
  const sizes = ["Б", "КБ", "МБ", "ГБ", "ТБ"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

// ============================================================================
// Phone Formatting
// ============================================================================

/**
 * Formats a phone number to readable format
 * Supports Russian (+7) and Belarusian (+375) numbers
 * @param phone - Raw phone number string
 * @returns Formatted phone string
 */
export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length === 11 && cleaned.startsWith("7")) {
    return `+7 (${cleaned.substring(1, 4)}) ${cleaned.substring(4, 7)}-${cleaned.substring(7, 9)}-${cleaned.substring(9)}`;
  }
  if (cleaned.length === 12 && cleaned.startsWith("375")) {
    return `+375 (${cleaned.substring(3, 5)}) ${cleaned.substring(5, 8)}-${cleaned.substring(8, 10)}-${cleaned.substring(10)}`;
  }
  return phone;
}

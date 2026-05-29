/**
 * Validation utilities
 * Functions for validating user input and data
 */

// ============================================================================
// Email Validation
// ============================================================================

/**
 * Validates an email address format
 * @param email - Email string to validate
 * @returns true if email format is valid
 */
export function isValidEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

// ============================================================================
// Phone Validation
// ============================================================================

/**
 * Validates a phone number (basic validation)
 * Checks if the cleaned number has 10-15 digits
 * @param phone - Phone string to validate
 * @returns true if phone format is valid
 */
export function isValidPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, "");
  return cleaned.length >= 10 && cleaned.length <= 15;
}

/**
 * Validates a Belarusian phone number
 * @param phone - Phone string to validate
 * @returns true if phone is a valid Belarusian number
 */
export function isValidBelarusianPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, "");
  // Belarusian numbers: +375 XX XXX XX XX (12 digits with country code)
  return cleaned.length === 12 && cleaned.startsWith("375");
}

/**
 * Validates a Russian phone number
 * @param phone - Phone string to validate
 * @returns true if phone is a valid Russian number
 */
export function isValidRussianPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, "");
  // Russian numbers: +7 XXX XXX XX XX (11 digits with country code)
  return cleaned.length === 11 && cleaned.startsWith("7");
}

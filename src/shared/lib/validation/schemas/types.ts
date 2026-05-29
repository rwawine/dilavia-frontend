/**
 * Common Types
 * Shared types used across validation and actions
 */

/**
 * Standard response type for server actions
 */
export interface ServerActionResponse<T = unknown> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
  validationErrors?: Record<string, string[]>;
  serverError?: string;
}

/**
 * Centralized logger with environment-aware behavior
 * In production, debug logs are suppressed
 */

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: unknown;
}

const isDev = process.env.NODE_ENV === "development";

function formatLogEntry(
  level: LogLevel,
  message: string,
  data?: unknown,
): LogEntry {
  return {
    level,
    message,
    timestamp: new Date().toISOString(),
    data,
  };
}

function formatMessage(entry: LogEntry): string {
  const prefix = `[${entry.level.toUpperCase()}] ${entry.timestamp}`;
  return `${prefix}: ${entry.message}`;
}

export const logger = {
  /**
   * Debug logs - only shown in development
   */
  debug(message: string, data?: unknown): void {
    if (!isDev) return;
    const entry = formatLogEntry("debug", message, data);
    console.log(formatMessage(entry), data !== undefined ? data : "");
  },

  /**
   * Info logs - shown in all environments
   */
  info(message: string, data?: unknown): void {
    const entry = formatLogEntry("info", message, data);
    console.info(formatMessage(entry), data !== undefined ? data : "");
  },

  /**
   * Warning logs - shown in all environments
   */
  warn(message: string, data?: unknown): void {
    const entry = formatLogEntry("warn", message, data);
    console.warn(formatMessage(entry), data !== undefined ? data : "");
  },

  /**
   * Error logs - shown in all environments, accepts Error objects
   */
  error(message: string, error?: unknown): void {
    const entry = formatLogEntry("error", message, error);
    console.error(formatMessage(entry));
    if (error instanceof Error) {
      console.error("Stack:", error.stack);
    } else if (error !== undefined) {
      console.error("Details:", error);
    }
  },

  /**
   * API-specific logging for Strapi requests
   */
  api(method: string, url: string, duration?: number): void {
    if (!isDev) return;
    const durationStr = duration !== undefined ? ` (${duration}ms)` : "";
    this.debug(`API ${method} ${url}${durationStr}`);
  },
};

export type { LogLevel, LogEntry };

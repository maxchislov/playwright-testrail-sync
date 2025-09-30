/**
 * Log formatter
 * Handles log formatting and output formatting
 */

import winston from "winston";

/**
 * Create console format for logging
 */
export function createConsoleFormat(context: string): winston.Logform.Format {
  return winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    winston.format.colorize(),
    winston.format.printf(({ timestamp, level, message, ...meta }) => {
      const metaStr =
        Object.keys(meta).length > 0 ? JSON.stringify(meta, null, 2) : "";
      return `[${timestamp}] [${context}] ${level}: ${message} ${metaStr}`;
    })
  );
}

/**
 * Create file format for logging
 */
export function createFileFormat(): winston.Logform.Format {
  return winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  );
}

/**
 * Sanitize headers to remove sensitive information
 */
export function sanitizeHeaders(
  headers?: Record<string, string>
): Record<string, string> | undefined {
  if (!headers) return undefined;

  const sanitized = { ...headers };
  const sensitiveKeys = ["authorization", "cookie", "x-api-key", "password"];

  for (const key of sensitiveKeys) {
    if (sanitized[key]) {
      sanitized[key] = "***REDACTED***";
    }
  }

  return sanitized;
}

/**
 * API Logger
 * Handles API-specific logging operations
 */

import { sanitizeHeaders } from "./formatter";

/**
 * API logging utilities
 */
export class ApiLogger {
  private debugLogger: (
    message: string,
    meta?: Record<string, unknown>
  ) => void;

  constructor(
    debugLogger: (message: string, meta?: Record<string, unknown>) => void
  ) {
    this.debugLogger = debugLogger;
  }

  /**
   * Log API request details
   */
  logApiRequest(
    method: string,
    url: string,
    headers?: Record<string, string>,
    body?: unknown
  ): void {
    this.debugLogger(`API Request: ${method} ${url}`, {
      headers: sanitizeHeaders(headers),
      body: body ? JSON.stringify(body, null, 2) : undefined,
    });
  }

  /**
   * Log API response details
   */
  logApiResponse(
    status: number,
    statusText: string,
    data?: unknown,
    duration?: number
  ): void {
    this.debugLogger(`API Response: ${status} ${statusText}`, {
      data: data ? JSON.stringify(data, null, 2) : undefined,
      duration: duration ? `${duration}ms` : undefined,
    });
  }
}

/**
 * TestRail Logger Implementation
 * Provides comprehensive logging with multiple outputs and levels
 */

import winston from "winston";
import { Logger } from "./testrail-types";

/**
 * TestRail logger implementation with Winston
 * Supports multiple transports and log levels
 */
export class TestRailLogger implements Logger {
  private logger: winston.Logger;
  private context: string;
  private isVerbose: boolean;

  constructor(
    context: string = "Playwright-TestRail-Sync",
    options: {
      level?: "error" | "warn" | "info" | "debug";
      console?: boolean;
      file?: boolean;
      filePath?: string;
      verbose?: boolean;
    } = {}
  ) {
    this.context = context;
    this.isVerbose = options.verbose ?? false;
    this.logger = this.createLogger(options);
  }

  private createLogger(options: {
    level?: "error" | "warn" | "info" | "debug";
    console?: boolean;
    file?: boolean;
    filePath?: string;
  }): winston.Logger {
    const transports: winston.transport[] = [];

    // Console transport
    if (options.console !== false) {
      transports.push(
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
            winston.format.colorize(),
            winston.format.printf(({ timestamp, level, message, ...meta }) => {
              const metaStr =
                Object.keys(meta).length > 0
                  ? JSON.stringify(meta, null, 2)
                  : "";
              return `[${timestamp}] [${this.context}] ${level}: ${message} ${metaStr}`;
            })
          ),
        })
      );
    }

    // File transport
    if (options.file && options.filePath) {
      transports.push(
        new winston.transports.File({
          filename: options.filePath,
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json()
          ),
        })
      );
    }

    return winston.createLogger({
      level: options.level || "info",
      transports,
      exitOnError: false,
    });
  }

  error(message: string, ...args: any[]): void {
    this.logger.error(message, ...args);
  }

  warn(message: string, ...args: any[]): void {
    this.logger.warn(message, ...args);
  }

  info(message: string, ...args: any[]): void {
    this.logger.info(message, ...args);
  }

  debug(message: string, ...args: any[]): void {
    this.logger.debug(message, ...args);
  }

  /**
   * Log API request details
   */
  logApiRequest(
    method: string,
    url: string,
    headers?: Record<string, string>,
    body?: any
  ): void {
    this.debug(`API Request: ${method} ${url}`, {
      headers: this.sanitizeHeaders(headers),
      body: body ? JSON.stringify(body, null, 2) : undefined,
    });
  }

  /**
   * Log API response details
   */
  logApiResponse(
    status: number,
    statusText: string,
    data?: any,
    duration?: number
  ): void {
    this.debug(`API Response: ${status} ${statusText}`, {
      data: data ? JSON.stringify(data, null, 2) : undefined,
      duration: duration ? `${duration}ms` : undefined,
    });
  }

  /**
   * Log test execution details
   */
  logTestExecution(testTitle: string, status: string): void {
    if (status === "failed" || status === "error") {
      this.error(`Test Failed: ${testTitle}`);
    } else if (status === "skipped") {
      this.warn(`Test skipped: ${testTitle}`);
    } else {
      this.info(`Test ${status}: ${testTitle}`);
    }
  }

  /**
   * Log TestRail integration details
   */
  logTestRailIntegration(action: string, details: any): void {
    this.info(`TestRail ${action}`, details);
  }

  /**
   * Log configuration validation
   */
  logConfigValidation(isValid: boolean, errors: string[]): void {
    if (isValid) {
      // Only log validation success in verbose mode
      this.verbose("Configuration validation passed");
    } else {
      this.error("Configuration validation failed", { errors });
    }
  }

  /**
   * Log performance metrics
   */
  logPerformance(operation: string, duration: number, details?: any): void {
    this.info(`Performance: ${operation} completed in ${duration}ms`, details);
  }

  /**
   * Smart logging - only shows detailed logs when verbose is enabled
   */
  verbose(message: string, meta?: any): void {
    if (this.isVerbose) {
      this.info(message, meta);
    }
  }

  /**
   * Smart logging for API calls - only shows in verbose mode
   */
  verboseApiCall(message: string, meta?: any): void {
    if (this.isVerbose) {
      this.info(message, meta);
    }
  }

  /**
   * Smart logging for attachment operations - only shows in verbose mode
   */
  verboseAttachment(message: string, meta?: any): void {
    if (this.isVerbose) {
      this.info(message, meta);
    }
  }

  /**
   * Log attachment operations
   */
  logAttachment(
    operation: string,
    filePath: string,
    size?: number,
    result?: any
  ): void {
    this.info(`Attachment ${operation}: ${filePath}`, {
      size: size ? `${(size / 1024 / 1024).toFixed(2)}MB` : undefined,
      result,
    });
  }

  /**
   * Sanitize headers to remove sensitive information
   */
  private sanitizeHeaders(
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

  /**
   * Create a child logger with additional context
   */
  child(additionalContext: string): TestRailLogger {
    return new TestRailLogger(`${this.context}:${additionalContext}`);
  }
}

/**
 * Default logger instance
 */
export const defaultLogger = new TestRailLogger();

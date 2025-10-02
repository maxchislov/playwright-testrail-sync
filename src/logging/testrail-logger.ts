/**
 * TestRail Logger Implementation
 * Provides comprehensive logging with multiple outputs and levels
 */

import winston from "winston"
import { Logger } from "../types"
import { VerboseHandler } from "./verbose-handler"
import { ApiLogger } from "./api-logger"
import { TestLogger } from "./test-reporter"
import { createWinstonLogger, TransportOptions } from "./transport-manager"

/**
 * TestRail logger implementation with Winston
 * Supports multiple transports and log levels
 */
export class TestRailLogger implements Logger {
  private logger: winston.Logger
  private context: string
  private verboseHandler: VerboseHandler
  private apiLogger: ApiLogger
  private testLogger: TestLogger

  constructor(
    context: string = "Playwright-TestRail-Sync",
    options: TransportOptions & { verbose?: boolean } = {}
  ) {
    this.context = context
    this.logger = createWinstonLogger(context, options)
    this.verboseHandler = new VerboseHandler(
      options.verbose ?? false,
      (message: string, meta?: Record<string, unknown>) =>
        this.logger.info(message, meta)
    )
    this.apiLogger = new ApiLogger(
      (message: string, meta?: Record<string, unknown>) =>
        this.logger.debug(message, meta)
    )
    this.testLogger = new TestLogger(
      (message: string, ...args: unknown[]) =>
        this.logger.error(message, ...args),
      (message: string, ...args: unknown[]) =>
        this.logger.warn(message, ...args),
      (message: string, ...args: unknown[]) =>
        this.logger.info(message, ...args),
      (message: string, ...args: unknown[]) =>
        this.logger.debug(message, ...args)
    )
  }

  // Core logging methods
  error(message: string, ...args: unknown[]): void {
    this.logger.error(message, ...args)
  }

  warn(message: string, ...args: unknown[]): void {
    this.logger.warn(message, ...args)
  }

  info(message: string, ...args: unknown[]): void {
    this.logger.info(message, ...args)
  }

  debug(message: string, ...args: unknown[]): void {
    this.logger.debug(message, ...args)
  }

  // API logging methods
  logApiRequest(
    method: string,
    url: string,
    headers?: Record<string, string>,
    body?: unknown
  ): void {
    this.apiLogger.logApiRequest(method, url, headers, body)
  }

  logApiResponse(
    status: number,
    statusText: string,
    data?: unknown,
    duration?: number
  ): void {
    this.apiLogger.logApiResponse(status, statusText, data, duration)
  }

  // Test logging methods
  logTestExecution(testTitle: string, status: string): void {
    this.testLogger.logTestExecution(testTitle, status)
  }

  logTestRailIntegration(
    action: string,
    details: Record<string, unknown>
  ): void {
    this.testLogger.logTestRailIntegration(action, details)
  }

  logConfigValidation(isValid: boolean, errors: string[]): void {
    this.testLogger.logConfigValidation(isValid, errors)
  }

  logPerformance(
    operation: string,
    duration: number,
    details?: Record<string, unknown>
  ): void {
    this.testLogger.logPerformance(operation, duration, details)
  }

  logAttachment(
    operation: string,
    filePath: string,
    size?: number,
    result?: Record<string, unknown>
  ): void {
    this.testLogger.logAttachment(operation, filePath, size, result)
  }

  // Verbose logging methods
  verbose(message: string, meta?: Record<string, unknown>): void {
    this.verboseHandler.verbose(message, meta)
  }

  verboseApiCall(message: string, meta?: Record<string, unknown>): void {
    this.verboseHandler.verboseApiCall(message, meta)
  }

  verboseAttachment(message: string, meta?: Record<string, unknown>): void {
    this.verboseHandler.verboseAttachment(message, meta)
  }

  // Utility methods
  child(additionalContext: string): TestRailLogger {
    return new TestRailLogger(`${this.context}:${additionalContext}`)
  }
}

/**
 * Default logger instance
 */
export const defaultLogger = new TestRailLogger()

/**
 * Test Logger
 * Handles test execution and TestRail-specific logging
 */

/**
 * Test logging utilities
 */
export class TestLogger {
  private errorLogger: (message: string, ...args: unknown[]) => void
  private warnLogger: (message: string, ...args: unknown[]) => void
  private infoLogger: (message: string, ...args: unknown[]) => void
  private debugLogger: (message: string, ...args: unknown[]) => void

  constructor(
    errorLogger: (message: string, ...args: unknown[]) => void,
    warnLogger: (message: string, ...args: unknown[]) => void,
    infoLogger: (message: string, ...args: unknown[]) => void,
    debugLogger: (message: string, ...args: unknown[]) => void
  ) {
    this.errorLogger = errorLogger
    this.warnLogger = warnLogger
    this.infoLogger = infoLogger
    this.debugLogger = debugLogger
  }

  /**
   * Log test execution details
   */
  logTestExecution(testTitle: string, status: string): void {
    if (status === "failed" || status === "error" || status === "timedOut") {
      this.errorLogger(`Test Failed: ${testTitle}`)
    } else if (status === "skipped") {
      this.warnLogger(`Test skipped: ${testTitle}`)
    } else {
      this.infoLogger(`Test ${status}: ${testTitle}`)
    }
  }

  /**
   * Log TestRail integration details
   */
  logTestRailIntegration(
    action: string,
    details: Record<string, unknown>
  ): void {
    this.infoLogger(`TestRail ${action}`, details)
  }

  /**
   * Log configuration validation
   */
  logConfigValidation(isValid: boolean, errors: string[]): void {
    if (isValid) {
      // Only log validation success in verbose mode
      this.debugLogger("Configuration validation passed")
    } else {
      this.errorLogger("Configuration validation failed", { errors })
    }
  }

  /**
   * Log performance metrics
   */
  logPerformance(
    operation: string,
    duration: number,
    details?: Record<string, unknown>
  ): void {
    this.infoLogger(
      `Performance: ${operation} completed in ${duration}ms`,
      details
    )
  }

  /**
   * Log attachment operations
   */
  logAttachment(
    operation: string,
    filePath: string,
    size?: number,
    result?: Record<string, unknown>
  ): void {
    this.infoLogger(`Attachment ${operation}: ${filePath}`, {
      size: size ? `${(size / 1024 / 1024).toFixed(2)}MB` : undefined,
      result,
    })
  }
}

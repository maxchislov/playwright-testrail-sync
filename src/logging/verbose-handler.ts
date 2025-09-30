/**
 * Verbose handler
 * Handles verbose logging logic and conditional logging
 */

/**
 * Verbose logging handler
 */
export class VerboseHandler {
  private isVerbose: boolean;
  private infoLogger: (message: string, meta?: Record<string, unknown>) => void;

  constructor(
    isVerbose: boolean,
    infoLogger: (message: string, meta?: Record<string, unknown>) => void
  ) {
    this.isVerbose = isVerbose;
    this.infoLogger = infoLogger;
  }

  /**
   * Log verbose message if verbose mode is enabled
   */
  logVerbose(message: string, meta?: Record<string, unknown>): void {
    if (this.isVerbose) {
      this.infoLogger(message, meta);
    }
  }

  /**
   * Smart logging - only shows detailed logs when verbose is enabled
   */
  verbose(message: string, meta?: Record<string, unknown>): void {
    this.logVerbose(message, meta);
  }

  /**
   * Smart logging for API calls - only shows in verbose mode
   */
  verboseApiCall(message: string, meta?: Record<string, unknown>): void {
    this.logVerbose(message, meta);
  }

  /**
   * Smart logging for attachment operations - only shows in verbose mode
   */
  verboseAttachment(message: string, meta?: Record<string, unknown>): void {
    this.logVerbose(message, meta);
  }
}

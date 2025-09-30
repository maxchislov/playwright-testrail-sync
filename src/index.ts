/**
 * Modern TestRail Reporter for Playwright
 * Main entry point and configuration
 */

// Factory methods for creating reporters
export {
  createReporterFromEnvironment,
  createReporterWithOptions,
  createReporterWithTestRailConfig,
  createReporterWithLoggingConfig,
  createReporterWithAttachmentsConfig,
} from "./factory";

// Playwright compatibility wrapper
export { TestRailReporter } from "./compatibility";

// Configuration utilities
export * from "./config";

// Core classes and types
export { PlaywrightTestRailSync } from "./reporter/playwright-testrail-sync";
export { TestRailApiClient } from "./testrail-api-client";
export { TestRailLogger } from "./testrail-logger";
export * from "./testrail-types";
export * from "./utils";

// Default export for Playwright compatibility
export { TestRailReporter as default } from "./compatibility";

/**
 * Modern TestRail Reporter for Playwright
 * Main entry point and configuration
 */

import { PlaywrightTestRailSync } from "./playwright-testrail-sync";
import {
  PlaywrightTestRailSyncOptions,
  TestRailConfig,
} from "./testrail-types";
import { parseEnvVar } from "./testrail-utils";
import { TestCase, TestResult } from "@playwright/test/reporter";

/**
 * Create TestRail configuration from environment variables
 */
function createTestRailConfigFromEnv(): TestRailConfig {
  const config: TestRailConfig = {
    host: process.env.TESTRAIL_HOST || "",
    username: process.env.TESTRAIL_USERNAME || "",
    password: process.env.TESTRAIL_PASSWORD || "",
    projectId: parseEnvVar("TESTRAIL_PROJECT_ID", 0, "number"),
    suiteId: parseEnvVar("TESTRAIL_SUITE_ID", 0, "number"),
    runName:
      process.env.TESTRAIL_RUN_NAME ||
      `Test Run - ${new Date().toISOString().split("T")[0]} ${new Date().toLocaleTimeString("en-US", { hour12: false })}`,
    includeAll: parseEnvVar("TESTRAIL_INCLUDE_ALL", true, "boolean"),
  };

  // Add optional properties only if they exist
  const runId = parseEnvVar("TESTRAIL_RUN_ID", undefined, "number");
  if (runId !== undefined) {
    config.runId = runId;
  }

  const caseIds = process.env.TESTRAIL_CASE_IDS?.split(",")
    .map(id => parseInt(id.trim(), 10))
    .filter(id => !isNaN(id));
  if (caseIds && caseIds.length > 0) {
    config.caseIds = caseIds;
  }

  const milestoneId = parseEnvVar("TESTRAIL_MILESTONE_ID", undefined, "number");
  if (milestoneId !== undefined) {
    config.milestoneId = milestoneId;
  }

  const assignedToId = parseEnvVar(
    "TESTRAIL_ASSIGNED_TO_ID",
    undefined,
    "number"
  );
  if (assignedToId !== undefined) {
    config.assignedToId = assignedToId;
  }

  const refs = process.env.TESTRAIL_REFS;
  if (refs) {
    config.refs = refs;
  }

  return config;
}

/**
 * Create reporter options from environment variables
 */
function createReporterOptionsFromEnv(): PlaywrightTestRailSyncOptions {
  const testRail = createTestRailConfigFromEnv();

  return {
    testRail,
    logging: {
      level:
        (process.env.TESTRAIL_LOG_LEVEL as
          | "debug"
          | "info"
          | "warn"
          | "error") || "info",
      console: parseEnvVar("TESTRAIL_LOG_CONSOLE", true, "boolean"),
      file: parseEnvVar("TESTRAIL_LOG_FILE", false, "boolean"),
      filePath: process.env.TESTRAIL_LOG_FILE_PATH || "./testrail-reporter.log",
      verbose: parseEnvVar("TESTRAIL_VERBOSE_LOGGING", false, "boolean"),
    },
    attachments: {
      enabled: parseEnvVar("TESTRAIL_ATTACHMENTS_ENABLED", true, "boolean"),
      maxSize: parseEnvVar("TESTRAIL_ATTACHMENTS_MAX_SIZE", 10, "number"),
      allowedTypes: process.env.TESTRAIL_ATTACHMENTS_TYPES?.split(",").map(t =>
        t.trim()
      ) || [
        "png",
        "jpg",
        "jpeg",
        "gif",
        "txt",
        "log",
        "webm",
        "mp4",
        "avi",
        "mov",
      ],
      screenshotOnFailure: parseEnvVar(
        "TESTRAIL_SCREENSHOT_ON_FAILURE",
        true,
        "boolean"
      ),
      uploadVideos: parseEnvVar("TESTRAIL_UPLOAD_VIDEOS", false, "boolean"),
    },
    retry: {
      enabled: parseEnvVar("TESTRAIL_RETRY_ENABLED", true, "boolean"),
      maxAttempts: parseEnvVar("TESTRAIL_RETRY_MAX_ATTEMPTS", 3, "number"),
      delay: parseEnvVar("TESTRAIL_RETRY_DELAY", 1000, "number"),
    },
    validation: {
      strictMode: parseEnvVar("TESTRAIL_STRICT_MODE", true, "boolean"),
      validateCaseIds: parseEnvVar(
        "TESTRAIL_VALIDATE_CASE_IDS",
        true,
        "boolean"
      ),
      validateRunId: parseEnvVar("TESTRAIL_VALIDATE_RUN_ID", true, "boolean"),
    },
  };
}

/**
 * Create reporter instance with environment-based configuration
 */
export function createReporter(): PlaywrightTestRailSync {
  const options = createReporterOptionsFromEnv();
  return new PlaywrightTestRailSync(options);
}

/**
 * Create reporter instance with custom options
 */
export function createReporterWithOptions(
  options: PlaywrightTestRailSyncOptions
): PlaywrightTestRailSync {
  return new PlaywrightTestRailSync(options);
}

/**
 * Playwright-compatible reporter class
 * This is the main export that Playwright expects
 */
class TestRailReporter {
  private reporter: PlaywrightTestRailSync;

  constructor() {
    const options = createReporterOptionsFromEnv();
    this.reporter = new PlaywrightTestRailSync(options);
  }

  // Delegate all Playwright reporter methods to the modern reporter
  async onBegin(): Promise<void> {
    return this.reporter.onBegin();
  }

  async onTestEnd(test: TestCase, result: TestResult): Promise<void> {
    return this.reporter.onTestEnd(test, result);
  }

  async onEnd(): Promise<void> {
    return this.reporter.onEnd();
  }

  onError(error: Error): void {
    return this.reporter.onError(error);
  }
}

// Export the Playwright-compatible class as default
export default TestRailReporter;

// Re-export types and classes for advanced usage
export { PlaywrightTestRailSync } from "./playwright-testrail-sync";
export { TestRailApiClient } from "./testrail-api-client";
export { TestRailLogger } from "./testrail-logger";
export * from "./testrail-types";
export * from "./testrail-utils";

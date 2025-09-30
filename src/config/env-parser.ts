/**
 * Environment variable parser
 * Handles parsing and validation of environment variables
 */

import { parseEnvVar } from "../utils";
import {
  TestRailConfig,
  PlaywrightTestRailSyncOptions,
} from "../testrail-types";

/**
 * Parse TestRail configuration from environment variables
 */
export function parseTestRailConfig(): TestRailConfig {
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
 * Parse logging configuration from environment variables
 */
export function parseLoggingConfig(): PlaywrightTestRailSyncOptions["logging"] {
  return {
    level:
      (process.env.TESTRAIL_LOG_LEVEL as "debug" | "info" | "warn" | "error") ||
      "info",
    console: parseEnvVar("TESTRAIL_LOG_CONSOLE", true, "boolean"),
    file: parseEnvVar("TESTRAIL_LOG_FILE", false, "boolean"),
    filePath: process.env.TESTRAIL_LOG_FILE_PATH || "./testrail-reporter.log",
    verbose: parseEnvVar("TESTRAIL_VERBOSE_LOGGING", false, "boolean"),
  };
}

/**
 * Parse attachments configuration from environment variables
 */
export function parseAttachmentsConfig(): PlaywrightTestRailSyncOptions["attachments"] {
  return {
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
  };
}

/**
 * Parse retry configuration from environment variables
 */
export function parseRetryConfig(): PlaywrightTestRailSyncOptions["retry"] {
  return {
    enabled: parseEnvVar("TESTRAIL_RETRY_ENABLED", true, "boolean"),
    maxAttempts: parseEnvVar("TESTRAIL_RETRY_MAX_ATTEMPTS", 3, "number"),
    delay: parseEnvVar("TESTRAIL_RETRY_DELAY", 1000, "number"),
  };
}

/**
 * Parse validation configuration from environment variables
 */
export function parseValidationConfig(): PlaywrightTestRailSyncOptions["validation"] {
  return {
    strictMode: parseEnvVar("TESTRAIL_STRICT_MODE", true, "boolean"),
    validateCaseIds: parseEnvVar("TESTRAIL_VALIDATE_CASE_IDS", true, "boolean"),
    validateRunId: parseEnvVar("TESTRAIL_VALIDATE_RUN_ID", true, "boolean"),
  };
}

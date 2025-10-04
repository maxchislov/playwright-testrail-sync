/**
 * Environment variable parser
 * Handles parsing and validation of environment variables
 */

import { TestRailConfig, PlaywrightTestRailSyncOptions } from "../types"

/**
 * Parse environment variables with type conversion
 */
function parseEnvVar<T>(
  key: string,
  defaultValue: T,
  type: "string" | "number" | "boolean"
): T {
  const value = process.env[key]

  if (value === undefined) {
    return defaultValue
  }

  switch (type) {
    case "number":
      const num = Number(value)
      return (isNaN(num) ? defaultValue : num) as T
    case "boolean":
      return (value.toLowerCase() === "true") as T
    case "string":
    default:
      return value as T
  }
}

/**
 * Parse TestRail configuration from environment variables
 */
export function parseTestRailConfig(): TestRailConfig {
  // Support both TESTRAIL_API_KEY and TESTRAIL_PASSWORD for backward compatibility
  const apiKey =
    process.env.TESTRAIL_API_KEY || process.env.TESTRAIL_PASSWORD || ""

  const config: TestRailConfig = {
    host: process.env.TESTRAIL_HOST || "",
    username: process.env.TESTRAIL_USERNAME || "",
    projectId: parseEnvVar("TESTRAIL_PROJECT_ID", 0, "number"),
    suiteId: parseEnvVar("TESTRAIL_SUITE_ID", 0, "number"),
    testRunName: process.env.TESTRAIL_RUN_NAME || "",
  }

  // Set apiKey if available, otherwise fall back to password for backward compatibility
  if (process.env.TESTRAIL_API_KEY) {
    config.apiKey = apiKey
  } else if (process.env.TESTRAIL_PASSWORD) {
    config.password = apiKey
  }

  // Add optional properties only if they exist
  const runId = parseEnvVar("TESTRAIL_RUN_ID", undefined, "number")
  if (runId !== undefined) {
    config.runId = runId
  }

  const caseIds = process.env.TESTRAIL_CASE_IDS?.split(",")
    .map(id => parseInt(id.trim(), 10))
    .filter(id => !isNaN(id))
  if (caseIds && caseIds.length > 0) {
    config.caseIds = caseIds
  }

  const milestoneId = parseEnvVar("TESTRAIL_MILESTONE_ID", undefined, "number")
  if (milestoneId !== undefined) {
    config.milestoneId = milestoneId
  }

  const assignedToId = parseEnvVar(
    "TESTRAIL_ASSIGNED_TO_ID",
    undefined,
    "number"
  )
  if (assignedToId !== undefined) {
    config.assignedToId = assignedToId
  }

  const refs = process.env.TESTRAIL_REFS
  if (refs) {
    config.refs = refs
  }

  return config
}

/**
 * Parse logging configuration from environment variables
 */
export function parseLoggingConfig(): PlaywrightTestRailSyncOptions["logging"] {
  const config: any = {}

  if (process.env.TESTRAIL_LOG_LEVEL) {
    config.level = process.env.TESTRAIL_LOG_LEVEL as
      | "debug"
      | "info"
      | "warn"
      | "error"
  }

  if (process.env.TESTRAIL_LOG_CONSOLE !== undefined) {
    config.console = parseEnvVar("TESTRAIL_LOG_CONSOLE", true, "boolean")
  }

  if (process.env.TESTRAIL_LOG_FILE !== undefined) {
    config.file = parseEnvVar("TESTRAIL_LOG_FILE", false, "boolean")
  }

  if (process.env.TESTRAIL_LOG_FILE_PATH) {
    config.filePath = process.env.TESTRAIL_LOG_FILE_PATH
  }

  if (process.env.TESTRAIL_VERBOSE_LOGGING !== undefined) {
    config.verbose = parseEnvVar("TESTRAIL_VERBOSE_LOGGING", false, "boolean")
  }

  return config
}

/**
 * Parse attachments configuration from environment variables
 */
export function parseAttachmentsConfig(): PlaywrightTestRailSyncOptions["attachments"] {
  const config: any = {}

  if (process.env.TESTRAIL_ATTACHMENTS_ENABLED !== undefined) {
    config.enabled = parseEnvVar(
      "TESTRAIL_ATTACHMENTS_ENABLED",
      true,
      "boolean"
    )
  }

  if (process.env.TESTRAIL_ATTACHMENTS_MAX_SIZE !== undefined) {
    config.maxSize = parseEnvVar("TESTRAIL_ATTACHMENTS_MAX_SIZE", 10, "number")
  }

  if (process.env.TESTRAIL_ATTACHMENTS_TYPES) {
    config.allowedTypes = process.env.TESTRAIL_ATTACHMENTS_TYPES.split(",").map(
      t => t.trim()
    )
  }

  if (process.env.TESTRAIL_SCREENSHOT_ON_FAILURE !== undefined) {
    config.screenshotOnFailure = parseEnvVar(
      "TESTRAIL_SCREENSHOT_ON_FAILURE",
      true,
      "boolean"
    )
  }

  if (process.env.TESTRAIL_UPLOAD_VIDEOS !== undefined) {
    config.uploadVideos = parseEnvVar(
      "TESTRAIL_UPLOAD_VIDEOS",
      false,
      "boolean"
    )
  }

  return config
}

/**
 * Parse validation configuration from environment variables
 */
export function parseValidationConfig(): PlaywrightTestRailSyncOptions["validation"] {
  const config: any = {}

  if (process.env.TESTRAIL_STRICT_MODE !== undefined) {
    config.strictMode = parseEnvVar("TESTRAIL_STRICT_MODE", true, "boolean")
  }

  if (process.env.TESTRAIL_VALIDATE_CASE_IDS !== undefined) {
    config.validateCaseIds = parseEnvVar(
      "TESTRAIL_VALIDATE_CASE_IDS",
      true,
      "boolean"
    )
  }

  if (process.env.TESTRAIL_VALIDATE_RUN_ID !== undefined) {
    config.validateRunId = parseEnvVar(
      "TESTRAIL_VALIDATE_RUN_ID",
      true,
      "boolean"
    )
  }

  return config
}

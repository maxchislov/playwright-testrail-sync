/**
 * Reporter factory
 * Handles creation of reporter instances
 */

import { PlaywrightTestRailSync } from "../reporter/playwright-testrail-sync"
import { PlaywrightTestRailSyncOptions } from "../types"
import {
  createReporterOptionsFromEnv,
  createReporterOptionsWithTestRailConfig,
  createReporterOptionsWithLoggingConfig,
  createReporterOptionsWithAttachmentsConfig,
} from "../config"
import {
  parseTestRailConfig,
  parseLoggingConfig,
  parseAttachmentsConfig,
  parseValidationConfig,
} from "../config/env-parser"

/**
 * Create reporter instance with environment-based configuration
 */
export function createReporterFromEnvironment(): PlaywrightTestRailSync {
  const options = createReporterOptionsFromEnv()
  return new PlaywrightTestRailSync(options)
}

/**
 * Create reporter instance with custom options
 */
export function createReporterWithOptions(
  options: PlaywrightTestRailSyncOptions
): PlaywrightTestRailSync {
  return new PlaywrightTestRailSync(options)
}

/**
 * Create reporter instance with options merged with environment variables
 * Environment variables take precedence over provided options
 */
export function createReporterWithEnvOverride(
  options: PlaywrightTestRailSyncOptions
): PlaywrightTestRailSync {
  // Parse environment variables
  const envTestRailConfig = parseTestRailConfig()
  const envLoggingConfig = parseLoggingConfig()
  const envAttachmentsConfig = parseAttachmentsConfig()
  const envValidationConfig = parseValidationConfig()

  // Check for invalid environment variables and show helpful errors
  if (
    process.env.TESTRAIL_SUITE_ID &&
    isNaN(Number(process.env.TESTRAIL_SUITE_ID))
  ) {
    console.error(
      `\n Invalid TESTRAIL_SUITE_ID: "${process.env.TESTRAIL_SUITE_ID}" is not a valid number`
    )
    console.error(`   Please provide a valid TestRail suite ID (e.g., 3401)\n`)
    process.exit(1)
  }

  if (
    process.env.TESTRAIL_PROJECT_ID &&
    isNaN(Number(process.env.TESTRAIL_PROJECT_ID))
  ) {
    console.error(
      `\n Invalid TESTRAIL_PROJECT_ID: "${process.env.TESTRAIL_PROJECT_ID}" is not a valid number`
    )
    console.error(`   Please provide a valid TestRail project ID (e.g., 36)\n`)
    process.exit(1)
  }

  // Filter out empty environment values to avoid overriding good config
  const filteredEnvTestRailConfig = Object.fromEntries(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    Object.entries(envTestRailConfig).filter(([_, value]) => {
      if (typeof value === "string") return value !== ""
      if (typeof value === "number") return value !== 0
      return value !== null && value !== undefined
    })
  )

  // Filter out empty environment values for logging config
  const filteredEnvLoggingConfig = Object.fromEntries(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    Object.entries(envLoggingConfig || {}).filter(([_, value]) => {
      if (typeof value === "string") return value !== ""
      if (typeof value === "number") return value !== 0
      if (typeof value === "boolean") return true // Keep boolean values
      return value !== null && value !== undefined
    })
  )

  // Filter out empty environment values for attachments config
  const filteredEnvAttachmentsConfig = Object.fromEntries(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    Object.entries(envAttachmentsConfig || {}).filter(([_, value]) => {
      if (typeof value === "string") return value !== ""
      if (typeof value === "number") return value !== 0
      if (typeof value === "boolean") return true // Keep boolean values
      return value !== null && value !== undefined
    })
  )

  // Filter out empty environment values for validation config
  const filteredEnvValidationConfig = Object.fromEntries(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    Object.entries(envValidationConfig || {}).filter(([_, value]) => {
      if (typeof value === "string") return value !== ""
      if (typeof value === "number") return value !== 0
      if (typeof value === "boolean") return true // Keep boolean values
      return value !== null && value !== undefined
    })
  )

  // Merge with provided options, env vars take precedence (only non-empty ones)
  const mergedOptions: PlaywrightTestRailSyncOptions = {
    testRail: {
      ...options.testRail,
      ...filteredEnvTestRailConfig,
    },
    logging: {
      ...options.logging,
      ...filteredEnvLoggingConfig,
    },
    attachments: {
      ...options.attachments,
      ...filteredEnvAttachmentsConfig,
    },
    validation: {
      ...options.validation,
      ...filteredEnvValidationConfig,
    },
  }

  return new PlaywrightTestRailSync(mergedOptions)
}

/**
 * Create reporter instance with custom TestRail config
 */
export function createReporterWithTestRailConfig(
  testRailConfig: any
): PlaywrightTestRailSync {
  const options = createReporterOptionsWithTestRailConfig(testRailConfig)
  return new PlaywrightTestRailSync(options)
}

/**
 * Create reporter instance with custom logging config
 */
export function createReporterWithLoggingConfig(
  loggingConfig: any
): PlaywrightTestRailSync {
  const options = createReporterOptionsWithLoggingConfig(loggingConfig)
  return new PlaywrightTestRailSync(options)
}

/**
 * Create reporter instance with custom attachments config
 */
export function createReporterWithAttachmentsConfig(
  attachmentsConfig: any
): PlaywrightTestRailSync {
  const options = createReporterOptionsWithAttachmentsConfig(attachmentsConfig)
  return new PlaywrightTestRailSync(options)
}

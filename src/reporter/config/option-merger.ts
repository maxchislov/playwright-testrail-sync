/**
 * Option merger
 * Handles merging user options with defaults
 */

import { PlaywrightTestRailSyncOptions } from "../../types"

/**
 * Merge options with defaults
 */
export function mergeWithDefaults(
  options: PlaywrightTestRailSyncOptions
): PlaywrightTestRailSyncOptions {
  return {
    testRail: options.testRail,
    logging: {
      level: "info",
      console: true,
      file: false,
      verbose: false,
      ...options.logging,
    },
    attachments: {
      enabled: true,
      maxSize: 10,
      // allowedTypes: undefined by default - allows all file types
      screenshotOnFailure: true,
      uploadVideos: false, // Default: don't upload videos (performance optimization)
      ...options.attachments,
    },
    validation: {
      strictMode: true,
      validateCaseIds: true,
      validateRunId: true,
      ...options.validation,
    },
  }
}

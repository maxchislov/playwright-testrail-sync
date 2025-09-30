/**
 * Option merger
 * Handles merging user options with defaults
 */

import { PlaywrightTestRailSyncOptions } from "../../testrail-types";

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
      allowedTypes: [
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
      screenshotOnFailure: true,
      ...options.attachments,
    },
    retry: {
      enabled: true,
      maxAttempts: 3,
      delay: 1000,
      ...options.retry,
    },
    validation: {
      strictMode: true,
      validateCaseIds: true,
      validateRunId: true,
      ...options.validation,
    },
  };
}

/**
 * Reporter factory
 * Handles creation of reporter instances
 */

import { PlaywrightTestRailSync } from "../reporter/playwright-testrail-sync";
import { PlaywrightTestRailSyncOptions } from "../testrail-types";
import {
  createReporterOptionsFromEnv,
  createReporterOptionsWithTestRailConfig,
  createReporterOptionsWithLoggingConfig,
  createReporterOptionsWithAttachmentsConfig,
} from "../config";

/**
 * Create reporter instance with environment-based configuration
 */
export function createReporterFromEnvironment(): PlaywrightTestRailSync {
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
 * Create reporter instance with custom TestRail config
 */
export function createReporterWithTestRailConfig(
  testRailConfig: any
): PlaywrightTestRailSync {
  const options = createReporterOptionsWithTestRailConfig(testRailConfig);
  return new PlaywrightTestRailSync(options);
}

/**
 * Create reporter instance with custom logging config
 */
export function createReporterWithLoggingConfig(
  loggingConfig: any
): PlaywrightTestRailSync {
  const options = createReporterOptionsWithLoggingConfig(loggingConfig);
  return new PlaywrightTestRailSync(options);
}

/**
 * Create reporter instance with custom attachments config
 */
export function createReporterWithAttachmentsConfig(
  attachmentsConfig: any
): PlaywrightTestRailSync {
  const options = createReporterOptionsWithAttachmentsConfig(attachmentsConfig);
  return new PlaywrightTestRailSync(options);
}

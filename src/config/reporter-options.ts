/**
 * Reporter options builder
 * Handles creation of reporter options from configuration
 */

import { PlaywrightTestRailSyncOptions } from "../testrail-types";
import {
  parseTestRailConfig,
  parseLoggingConfig,
  parseAttachmentsConfig,
  parseRetryConfig,
  parseValidationConfig,
} from "./env-parser";

/**
 * Create reporter options from environment variables
 */
export function createReporterOptionsFromEnv(): PlaywrightTestRailSyncOptions {
  const options: PlaywrightTestRailSyncOptions = {
    testRail: parseTestRailConfig(),
  };

  const logging = parseLoggingConfig();
  if (logging) {
    options.logging = logging;
  }

  const attachments = parseAttachmentsConfig();
  if (attachments) {
    options.attachments = attachments;
  }

  const retry = parseRetryConfig();
  if (retry) {
    options.retry = retry;
  }

  const validation = parseValidationConfig();
  if (validation) {
    options.validation = validation;
  }

  return options;
}

/**
 * Create reporter options with custom TestRail config
 */
export function createReporterOptionsWithTestRailConfig(
  testRailConfig: any
): PlaywrightTestRailSyncOptions {
  const options: PlaywrightTestRailSyncOptions = {
    testRail: testRailConfig,
  };

  const logging = parseLoggingConfig();
  if (logging) {
    options.logging = logging;
  }

  const attachments = parseAttachmentsConfig();
  if (attachments) {
    options.attachments = attachments;
  }

  const retry = parseRetryConfig();
  if (retry) {
    options.retry = retry;
  }

  const validation = parseValidationConfig();
  if (validation) {
    options.validation = validation;
  }

  return options;
}

/**
 * Create reporter options with custom logging config
 */
export function createReporterOptionsWithLoggingConfig(
  loggingConfig: any
): PlaywrightTestRailSyncOptions {
  const options: PlaywrightTestRailSyncOptions = {
    testRail: parseTestRailConfig(),
    logging: loggingConfig,
  };

  const attachments = parseAttachmentsConfig();
  if (attachments) {
    options.attachments = attachments;
  }

  const retry = parseRetryConfig();
  if (retry) {
    options.retry = retry;
  }

  const validation = parseValidationConfig();
  if (validation) {
    options.validation = validation;
  }

  return options;
}

/**
 * Create reporter options with custom attachments config
 */
export function createReporterOptionsWithAttachmentsConfig(
  attachmentsConfig: any
): PlaywrightTestRailSyncOptions {
  const options: PlaywrightTestRailSyncOptions = {
    testRail: parseTestRailConfig(),
    attachments: attachmentsConfig,
  };

  const logging = parseLoggingConfig();
  if (logging) {
    options.logging = logging;
  }

  const retry = parseRetryConfig();
  if (retry) {
    options.retry = retry;
  }

  const validation = parseValidationConfig();
  if (validation) {
    options.validation = validation;
  }

  return options;
}

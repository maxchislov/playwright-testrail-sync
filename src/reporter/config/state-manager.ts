/**
 * State manager
 * Handles reporter state initialization and management
 */

import {
  PlaywrightTestRailSyncOptions,
  ReporterState,
} from "../../testrail-types";
import { TestRailLogger } from "../../testrail-logger";

/**
 * Initialize reporter state
 */
export function initializeState(
  options: PlaywrightTestRailSyncOptions
): ReporterState {
  return {
    config: options,
    startTime: Date.now(),
    totalTests: 0,
    passedTests: 0,
    failedTests: 0,
    skippedTests: 0,
    results: [],
    errors: [],
  };
}

/**
 * Update test counters based on result status
 */
export function updateCounters(state: ReporterState, result: any): void {
  state.totalTests++;

  switch (result.status) {
    case "passed":
      state.passedTests++;
      break;
    case "failed":
      state.failedTests++;
      break;
    case "skipped":
      state.skippedTests++;
      break;
  }
}

/**
 * Log final summary
 */
export function logFinalSummary(
  state: ReporterState,
  logger: TestRailLogger,
  testRailHost: string
): void {
  logger.info("TestRail sync completed");
  if (state.runId) {
    logger.info(
      `testRailUrl: ${testRailHost}/index.php?/runs/view/${state.runId}`
    );
  }

  if (state.errors.length > 0) {
    logger.warn("Errors encountered during test execution", {
      errorCount: state.errors.length,
      errors: state.errors,
    });
  }
}

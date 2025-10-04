/**
 * Test execution handler
 * Main orchestrator for test execution lifecycle events
 */

import { TestRailApiClient } from "../../api"
import { TestRailLogger } from "../../logging"
import { PlaywrightTestRailSyncOptions, ReporterState } from "../../types"
import { logFinalSummary } from "../config/state-manager"
import { validateTestRailSetup } from "./test-execution-validator"
import { setupTestRailSuite } from "./test-execution-setup"
import { createOrValidateTestRun } from "./test-run-manager"

/**
 * Handle test execution start
 */
export async function handleTestBegin(
  options: PlaywrightTestRailSyncOptions,
  state: ReporterState,
  apiClient: TestRailApiClient,
  logger: TestRailLogger,
  tests?: unknown[]
): Promise<void> {
  logger.info("Test execution started")

  // Log TestRail run information early
  if (options.testRail.runId) {
    logger.info(`Using existing Test Run (ID: ${options.testRail.runId})`)
    state.runId = options.testRail.runId
  } else {
    logger.info("Creating new TestRail run...")
  }

  // Step 1: Validate configuration and connection
  const isValid = await validateTestRailSetup(options, apiClient, logger)
  if (!isValid) {
    return
  }

  // Step 2: Setup test suite and test cases
  try {
    await setupTestRailSuite(options, state, apiClient, logger, tests)
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    logger.error(`Failed to setup TestRail suite: ${errorMessage}`)
    return
  }

  // Step 3: Create or validate test run
  await createOrValidateTestRun(options, state, apiClient, logger)
}

/**
 * Handle test execution end
 */
export async function handleTestEnd(
  state: ReporterState,
  testResults: unknown[],
  testAttachments: unknown[],
  apiClient: TestRailApiClient,
  logger: TestRailLogger,
  uploadResultsToTestRail: () => Promise<void>,
  uploadAttachmentsToResults: () => Promise<void>
): Promise<void> {
  state.endTime = Date.now()

  // Upload results to TestRail
  if (state.runId && testResults.length > 0) {
    await uploadResultsToTestRail()

    // Upload attachments to test results after results are uploaded
    if (testAttachments.length > 0) {
      // Add a small delay to ensure TestRail has processed the results
      await new Promise(resolve => setTimeout(resolve, 2000))
      await uploadAttachmentsToResults()
    }
  } else {
    logger.warn("No results to upload to TestRail", {
      runId: state.runId,
      resultCount: testResults.length,
    })
  }

  // Log final summary
  logFinalSummary(state, logger, state.config.testRail.host)
}

/**
 * Handle reporter errors
 */
export function handleReporterError(
  error: unknown,
  state: ReporterState,
  logger: TestRailLogger
): void {
  const errorMessage = error instanceof Error ? error.message : String(error)
  logger.error(`Reporter error: ${errorMessage}`)
  state.errors.push(errorMessage)
}

/**
 * Test execution handler
 * Handles test execution lifecycle events
 */

import { TestRailApiClient } from "../../api"
import { TestRailLogger } from "../../logging"
import { PlaywrightTestRailSyncOptions, ReporterState } from "../../types"
import { validateTestRailConfig } from "../../utils"
import { logFinalSummary } from "../config/state-manager"

/**
 * Handle test execution start
 */
export async function handleTestBegin(
  options: PlaywrightTestRailSyncOptions,
  state: ReporterState,
  apiClient: TestRailApiClient,
  logger: TestRailLogger
): Promise<void> {
  logger.info("Test execution started")

  // Log TestRail run information early
  if (options.testRail.runId) {
    logger.info(`Using existing TestRail runId: ${options.testRail.runId}`)
    state.runId = options.testRail.runId
  } else {
    // We'll create the run later, but log the intention early
    logger.info("Creating new TestRail run...")
  }

  // Validate configuration
  const validation = validateTestRailConfig(options.testRail)
  logger.logConfigValidation(validation.isValid, validation.errors)

  if (!validation.isValid && options.validation?.strictMode) {
    console.error(
      `\n TestRail Configuration Error: ${validation.errors.join(", ")}`
    )
    console.error(
      `   Please check your TestRail configuration and try again.\n`
    )
    process.exit(1)
  }

  // Validate TestRail connection
  const isConnected = await apiClient.validateConnection()
  if (!isConnected) {
    const error = "Failed to connect to TestRail API"
    logger.error(error)
    if (options.validation?.strictMode) {
      console.error(`\n TestRail Connection Error: ${error}`)
      console.error(`   Please check your TestRail configuration:`)
      console.error(`   - Host: ${options.testRail.host}`)
      console.error(`   - Username: ${options.testRail.username}`)
      console.error(`   - Project ID: ${options.testRail.projectId}`)
      console.error(`   - Suite ID: ${options.testRail.suiteId}`)
      console.error(
        `   - API Key: ${options.testRail.password ? "***" + options.testRail.password.slice(-4) : "Not provided"}`
      )
      console.error(`\n`)
      process.exit(1)
    }
  }

  // Create or use existing TestRail run
  if (options.testRail.runId) {
    if (options.validation?.validateRunId) {
      try {
        await apiClient.getRun(options.testRail.runId)
      } catch (error: any) {
        logger.verboseApiCall("Invalid TestRail run ID", error)
        logger.error(
          `Failed to get TestRail runId: ${options.testRail.runId}, please check if it's still exists`
        )
        if (options.validation.strictMode) {
          console.error(
            `\n TestRail Error: Run ID ${options.testRail.runId} does not exist or is not accessible.`
          )
          console.error(
            `   Please check if the run ID is correct and still exists in TestRail.`
          )
          process.exit(1)
        }
      }
    }
  } else {
    try {
      const run = await apiClient.createRun(options.testRail)
      state.runId = run.id
      logger.info(`Created new TestRail run: ${run.id}`)
    } catch (error: any) {
      logger.verboseApiCall("Failed to create TestRail run", error)
      if (options.validation?.strictMode) {
        // Extract meaningful error information
        const errorMessage =
          error?.message || error?.error || error?.toString() || "Unknown error"
        const statusCode = error?.response?.status || error?.status

        console.error(`\n TestRail Error: ${errorMessage}`)

        // Provide specific guidance based on error type
        if (statusCode === 400) {
          console.error(`   This might be due to invalid configuration values:`)
          console.error(`   - Project ID: ${options.testRail.projectId}`)
          console.error(`   - Suite ID: ${options.testRail.suiteId}`)

          // Only show optional fields if they are actually set
          if (options.testRail.assignedToId) {
            console.error(
              `   - Assigned To ID: ${options.testRail.assignedToId}`
            )
          }
          if (options.testRail.milestoneId) {
            console.error(`   - Milestone ID: ${options.testRail.milestoneId}`)
          }
          if (options.testRail.refs) {
            console.error(`   - References: ${options.testRail.refs}`)
          }
        } else if (statusCode === 401) {
          console.error(
            `   Authentication failed - check your username and API key`
          )
        } else if (statusCode === 403) {
          console.error(`   Access denied - check your TestRail permissions`)
        } else if (statusCode === 404) {
          console.error(
            `   Resource not found - check your project ID and suite ID`
          )
        } else {
          console.error(
            `   Please check your TestRail configuration and try again.`
          )
        }

        console.error(`\n`)
        process.exit(1)
      }
    }
  }
}

/**
 * Handle test execution end
 */
export async function handleTestEnd(
  state: ReporterState,
  testResults: any[],
  testAttachments: any[],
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
  error: any,
  state: ReporterState,
  logger: TestRailLogger
): void {
  logger.error("Reporter error", error)
  state.errors.push(error.message || "Unknown error")
}

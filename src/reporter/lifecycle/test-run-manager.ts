/**
 * Test run manager
 * Handles TestRail run creation and validation
 */

import { TestRailApiClient } from "../../api"
import { TestRailLogger } from "../../logging"
import { PlaywrightTestRailSyncOptions, ReporterState } from "../../types"

/**
 * Create or validate TestRail run
 */
export async function createOrValidateTestRun(
  options: PlaywrightTestRailSyncOptions,
  state: ReporterState,
  apiClient: TestRailApiClient,
  logger: TestRailLogger
): Promise<void> {
  // Create or use existing TestRail run
  if (options.testRail.runId) {
    if (options.validation?.validateRunId) {
      try {
        await apiClient.getRun(options.testRail.runId)
      } catch (error: unknown) {
        logger.verboseApiCall(
          "Invalid TestRail run ID",
          error as Record<string, unknown>
        )
        logger.error(
          `Failed to get TestRail Run ID: ${options.testRail.runId}, please check if it's still exists`
        )
        if (options.validation.strictMode) {
          console.error(
            `\n TestRail Error: Run ID ${options.testRail.runId} does not exist or is not accessible.`
          )
          console.error(
            `   Please check if the Run ID is correct and still exists in TestRail.`
          )
          process.exit(1)
        }
      }
    }
  } else {
    try {
      const run = await apiClient.createRun(options.testRail)
      state.runId = run.id
      logger.info(`Created new TestRail Run: ${run.id}`)
    } catch (error: unknown) {
      logger.verboseApiCall(
        "Failed to create TestRail Run",
        error as Record<string, unknown>
      )
      if (options.validation?.strictMode) {
        // Extract meaningful error information
        const errorMessage =
          error instanceof Error ? error.message : String(error)
        const statusCode =
          (error as { response?: { status?: number }; status?: number })
            ?.response?.status || (error as { status?: number })?.status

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

/**
 * Test processor
 * Handles individual test result processing
 */

import { TestCase, TestResult } from "@playwright/test/reporter"
import { TestRailApiClient } from "../../api"
import { TestRailLogger } from "../../logging"
import { PlaywrightTestRailSyncOptions, TestRailResultData } from "../../types"
import {
  extractTestCaseIds,
  mapPlaywrightStatusToTestRail,
  sanitizeForTestRail,
} from "../../utils"
import {
  generateTestCommentWithMetadata,
  formatElapsedTime,
} from "../integration/result-formatter"

/**
 * Process individual test end
 */
export async function processTestEnd(
  test: TestCase,
  result: TestResult,
  options: PlaywrightTestRailSyncOptions,
  apiClient: TestRailApiClient,
  logger: TestRailLogger,
  testResults: TestRailResultData[],
  testAttachments: Array<{ caseId: number; result: TestResult }>,
  state: any
): Promise<void> {
  try {
    state.totalTests++

    // Update counters
    switch (result.status) {
      case "passed":
        state.passedTests++
        break
      case "failed":
        state.failedTests++
        break
      case "skipped":
        state.skippedTests++
        break
    }

    // Get TestRail case IDs - use mapping if available, otherwise extract from title
    let caseIds: number[] = []

    // Create unique key using file path and test title
    const uniqueKey = `${test.location.file}:${test.title}`
    if (state.testCaseMapping && state.testCaseMapping.has(uniqueKey)) {
      // Use the auto-created test case ID from mapping
      const mappedId = state.testCaseMapping.get(uniqueKey)
      if (mappedId) {
        caseIds = [mappedId]
      }
    } else {
      // Fallback to extracting from test title (legacy behavior)
      const extractedIds = extractTestCaseIds(test.title)
      caseIds = extractedIds.ids

      if (extractedIds.ids.length === 0) {
        logger.warn(
          `No TestRail Case ID for test "${test.title}" - results for this test will not be uploaded`
        )
        return
      }

      if (!extractedIds.valid) {
        logger.warn(
          `Invalid TestRail Case ID for test "${test.title}" - results for this test will not be uploaded`
        )
        return
      }
    }

    if (caseIds.length === 0) {
      logger.warn(
        `No TestRail Case ID for test "${test.title}" - results for this test will not be uploaded`
      )
      return
    }

    // Skip processing for skipped tests - let them remain "Untested" in TestRail
    if (result.status === "skipped") {
      logger.info(`Test skipped: ${test.title}`)
      return
    }

    // Log test execution for tests that will be processed
    logger.logTestExecution(test.title, result.status)

    // Process each case ID
    for (const caseId of caseIds) {
      try {
        // Validate that the case exists in TestRail
        try {
          await apiClient.getCase(caseId)
        } catch (error: any) {
          // Check if it's the specific "invalid test case" error
          const errorMessage =
            error.error || error.response?.data?.error || error.message || ""
          if (errorMessage.includes("not a valid test case")) {
            logger.warn(
              `TestRail case ID ${caseId} not found in TestRail for test "${test.title}" - results for this test will not be uploaded`
            )
            continue
          }
          // For other errors, still log but don't exclude
          logger.warn(
            `TestRail case validation failed for test "${test.title}"`
          )
          continue
        }

        const testRailStatus = mapPlaywrightStatusToTestRail(result.status)
        const comment = generateTestCommentWithMetadata(test, result)

        const resultData: TestRailResultData = {
          case_id: caseId,
          status_id: testRailStatus,
          comment: sanitizeForTestRail(comment),
          elapsed: formatElapsedTime(result.duration),
        }

        testResults.push(resultData)
        logger.debug("Test result prepared for TestRail", {
          caseId,
          status: testRailStatus,
          comment: comment.substring(0, 100) + "...",
        })

        // Store attachments for later upload to test results
        if (options.attachments?.enabled && result.status === "failed") {
          testAttachments.push({ caseId, result })
        }
      } catch (error: any) {
        logger.error("Error processing test result", {
          test: test.title,
          caseId,
          error: error.message,
        })
        const errorMessage = error.message || error.error || "Unknown error"
        state.errors.push(
          `Error processing test ${test.title}: ${errorMessage}`
        )
      }
    }
  } catch (error: any) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    logger.error(
      `Failed to process test results for "${test.title}": ${errorMessage}`
    )
    state.errors.push(`Error processing test ${test.title}: ${errorMessage}`)
  }
}

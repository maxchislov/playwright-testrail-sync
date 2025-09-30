/**
 * Test processor
 * Handles individual test result processing
 */

import { TestCase, TestResult } from "@playwright/test/reporter";
import { TestRailApiClient } from "../../testrail-api-client";
import { TestRailLogger } from "../../testrail-logger";
import {
  PlaywrightTestRailSyncOptions,
  TestRailResultData,
} from "../../testrail-types";
import {
  extractTestCaseIds,
  mapPlaywrightStatusToTestRail,
  generateTestComment as generateTestCommentUtil,
  sanitizeForTestRail,
} from "../../utils";
import { generateTestCommentWithMetadata } from "../integration/result-formatter";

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
    state.totalTests++;

    // Update counters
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

    // Extract TestRail case IDs from test title
    const extractedIds = extractTestCaseIds(test.title);

    if (extractedIds.ids.length === 0) {
      logger.warn(
        `No TestRail case ID for test "${test.title}" - results for this test will not be uploaded`
      );
      return;
    }

    if (!extractedIds.valid) {
      logger.warn(
        `Invalid TestRail case ID for test "${test.title}" - results for this test will not be uploaded`
      );
      return;
    }

    // Skip processing for skipped tests - let them remain "Untested" in TestRail
    if (result.status === "skipped") {
      logger.info(`Test skipped: ${test.title}`);
      return;
    }

    // Log test execution for tests that will be processed
    logger.logTestExecution(test.title, result.status);

    // Process each case ID
    for (const caseId of extractedIds.ids) {
      try {
        // Validate that the case exists in TestRail
        try {
          await apiClient.getCase(caseId);
        } catch (error: any) {
          // Check if it's the specific "invalid test case" error
          const errorMessage =
            error.error || error.response?.data?.error || error.message || "";
          if (errorMessage.includes("not a valid test case")) {
            logger.warn(
              `TestRail case ID ${caseId} not found in TestRail for test "${test.title}" - results for this test will not be uploaded`
            );
            continue;
          }
          // For other errors, still log but don't exclude
          logger.warn(
            `TestRail case validation failed for test "${test.title}"`
          );
          continue;
        }

        const testRailStatus = mapPlaywrightStatusToTestRail(result.status);
        const comment = generateTestCommentWithMetadata(test, result);

        const resultData: TestRailResultData = {
          case_id: caseId,
          status_id: testRailStatus,
          comment: sanitizeForTestRail(comment),
          elapsed: formatElapsedTime(result.duration),
        };

        testResults.push(resultData);
        logger.debug("Test result prepared for TestRail", {
          caseId,
          status: testRailStatus,
          comment: comment.substring(0, 100) + "...",
        });

        // Store attachments for later upload to test results
        if (options.attachments?.enabled && result.status === "failed") {
          testAttachments.push({ caseId, result });
        }
      } catch (error: any) {
        logger.error("Error processing test result", {
          test: test.title,
          caseId,
          error: error.message,
        });
        const errorMessage = error.message || error.error || "Unknown error";
        state.errors.push(
          `Error processing test ${test.title}: ${errorMessage}`
        );
      }
    }
  } catch (error: any) {
    logger.error(`Error in onTestEnd for test "${test.title}":`, error);
    const errorMessage = error.message || error.error || "Unknown error";
    state.errors.push(`Error processing test ${test.title}: ${errorMessage}`);
  }
}

/**
 * Generate test comment with metadata
 */
export function generateTestComment(
  test: TestCase,
  result: TestResult
): string {
  // Handle skipped tests with a clear comment
  if (result.status === "skipped") {
    return "**TEST STATUS:** Skipped | **REASON:** Test was skipped during execution | **STATUS:** Blocked in TestRail";
  }

  const comment = generateTestCommentUtil(
    result,
    true, // include duration
    true // include error
  );

  // Only add metadata for failed tests
  if (result.status === "failed") {
    const metadata = [
      `**TEST:** ${test.title}`,
      `**LOCATION:** ${test.location.file} Line ${test.location.line}, Column ${test.location.column}`,
    ];
    return `${comment} | **METADATA:** ${metadata.join(" | ")}`;
  }

  return comment;
}

/**
 * Format elapsed time for TestRail
 * TestRail expects elapsed time in seconds as a string
 */
function formatElapsedTime(duration?: number): string {
  if (!duration) return "1";

  const totalSeconds = Math.floor(duration / 1000);
  // Ensure at least 1 second for very fast tests
  return Math.max(1, totalSeconds).toString();
}

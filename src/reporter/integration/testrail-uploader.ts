/**
 * TestRail uploader
 * Handles TestRail API upload operations
 */

import { TestRailApiClient } from "../../testrail-api-client";
import { TestRailLogger } from "../../testrail-logger";
import {
  PlaywrightTestRailSyncOptions,
  TestRailResultData,
} from "../../testrail-types";

/**
 * Upload results to TestRail
 */
export async function uploadResultsToTestRail(
  runId: number | undefined,
  testResults: TestRailResultData[],
  options: PlaywrightTestRailSyncOptions,
  apiClient: TestRailApiClient,
  logger: TestRailLogger,
  state: any
): Promise<void> {
  if (!runId) {
    logger.error("No TestRail run ID available for uploading results");
    return;
  }

  try {
    logger.verboseApiCall("TestRail Uploading results to TestRail", {
      runId,
      resultCount: testResults.length,
    });

    if (options.retry?.enabled) {
      await apiClient.retryApiCall(
        () => apiClient.addResultsForCases(runId, testResults),
        options.retry.maxAttempts
      );
    } else {
      await apiClient.addResultsForCases(runId, testResults);
    }

    logger.verboseApiCall("TestRail Results uploaded successfully", {
      runId,
      resultCount: testResults.length,
      url: `${options.testRail.host}/index.php?/runs/view/${runId}`,
    });
  } catch (error: any) {
    logger.verboseApiCall("Failed to upload results to TestRail", error);
    const errorMessage =
      error.message ||
      error.error ||
      error.response?.data?.error ||
      "Unknown error";
    state.errors.push(`Failed to upload results: ${errorMessage}`);
  }
}

/**
 * Get test result ID for a specific case
 */
export async function getTestResultForCase(
  caseId: number,
  runId: number | undefined,
  apiClient: TestRailApiClient,
  logger: TestRailLogger
): Promise<any> {
  try {
    logger.debug("Getting test result for case", {
      caseId,
      runId,
    });
    const results = await apiClient.get(
      `/get_results_for_case/${runId}/${caseId}`
    );
    logger.debug("TestRail API response", { caseId, results });

    // TestRail returns results in a nested structure: { results: [...] }
    const actualResults = (results as any)?.results || results;

    if (
      actualResults &&
      Array.isArray(actualResults) &&
      actualResults.length > 0
    ) {
      logger.debug("Found test result", {
        caseId,
        resultId: actualResults[0].id,
      });
      return actualResults[0];
    } else {
      logger.verbose("No test results found for case", {
        caseId,
        results,
      });
      return null;
    }
  } catch (error: any) {
    logger.error("Failed to get test result for case", {
      caseId,
      runId,
      error: error.message,
    });
    return null;
  }
}

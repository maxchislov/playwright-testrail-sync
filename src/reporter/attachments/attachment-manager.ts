/**
 * Attachment manager
 * Handles attachment storage and batch operations
 */

import { TestResult } from "@playwright/test/reporter";
import { TestRailApiClient } from "../../testrail-api-client";
import { TestRailLogger } from "../../testrail-logger";
import { PlaywrightTestRailSyncOptions } from "../../testrail-types";

/**
 * Store test attachments for later upload to test results
 */
export function storeTestAttachments(
  caseId: number,
  result: TestResult,
  testAttachments: Array<{ caseId: number; result: TestResult }>,
  logger: TestRailLogger
): void {
  testAttachments.push({ caseId, result });
  logger.debug("Stored attachments for later upload", {
    caseId,
    attachmentCount: result.attachments?.length || 0,
  });
}

/**
 * Upload attachments to test results
 */
export async function uploadAttachmentsToResults(
  testAttachments: Array<{ caseId: number; result: TestResult }>,
  state: any,
  options: PlaywrightTestRailSyncOptions,
  apiClient: TestRailApiClient,
  logger: TestRailLogger,
  getTestResultForCase: (caseId: number) => Promise<any>,
  uploadAttachmentsToResult: (
    resultId: number,
    result: TestResult
  ) => Promise<void>
): Promise<void> {
  logger.verboseAttachment("Uploading attachments to test results", {
    attachmentCount: testAttachments.length,
  });

  for (const { caseId, result } of testAttachments) {
    try {
      // Get the test result ID for this case
      const testResult = await getTestResultForCase(caseId);
      if (testResult) {
        await uploadAttachmentsToResult(testResult.id, result);
      } else {
        logger.verbose("No test result found for case", {
          caseId,
        });
      }
    } catch (error: any) {
      logger.error("Failed to upload attachments for case", {
        caseId,
        error: error.message,
      });
    }
  }
}

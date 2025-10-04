/**
 * Attachment manager
 * Handles attachment storage and batch operations
 */

import { TestResult } from "@playwright/test/reporter"
import { TestRailApiClient } from "../../api"
import { TestRailLogger } from "../../logging"
import { PlaywrightTestRailSyncOptions } from "../../types"

/**
 * Store test attachments for later upload to test results
 */
export function storeTestAttachments(
  caseId: number,
  result: TestResult,
  testAttachments: Array<{ caseId: number; result: TestResult }>,
  logger: TestRailLogger
): void {
  testAttachments.push({ caseId, result })
  logger.debug("Stored attachments for later upload", {
    caseId,
    attachmentCount: result.attachments?.length || 0,
  })
}

/**
 * Upload attachments to test results
 */
export async function uploadAttachmentsToResults(
  testAttachments: Array<{ caseId: number; result: TestResult }>,
  state: unknown,
  options: PlaywrightTestRailSyncOptions,
  apiClient: TestRailApiClient,
  logger: TestRailLogger,
  getTestResultForCase: (caseId: number) => Promise<unknown>,
  uploadAttachmentsToResult: (
    resultId: number,
    result: TestResult
  ) => Promise<void>
): Promise<void> {
  logger.verboseAttachment("Uploading attachments to test results", {
    attachmentCount: testAttachments.length,
  })

  for (const { caseId, result } of testAttachments) {
    try {
      // Get the test result ID for this case
      const testResult = await getTestResultForCase(caseId)
      if (
        testResult &&
        typeof testResult === "object" &&
        testResult !== null &&
        "id" in testResult
      ) {
        await uploadAttachmentsToResult(
          (testResult as { id: number }).id,
          result
        )
      } else {
        logger.verbose("No test result found for case", {
          caseId,
        })
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : String(error)
      logger.error("Failed to upload attachments for case", {
        caseId,
        error: errorMessage,
      })
    }
  }
}

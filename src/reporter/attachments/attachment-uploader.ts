/**
 * Attachment uploader
 * Handles attachment upload operations
 */

import { TestResult } from "@playwright/test/reporter"
import { TestRailApiClient } from "../../api"
import { TestRailLogger } from "../../logging"
import { PlaywrightTestRailSyncOptions } from "../../types"
import {
  isRelevantAttachment,
  validateAttachment,
} from "./attachment-validator"

/**
 * Upload attachment to TestRail
 */
export async function uploadAttachment(
  caseId: number,
  filePath: string,
  fileName: string | undefined,
  options: PlaywrightTestRailSyncOptions,
  apiClient: TestRailApiClient,
  logger: TestRailLogger
): Promise<void> {
  try {
    logger.verboseAttachment("Attachment Uploading attachment", {
      caseId,
      filePath,
    })

    await apiClient.addAttachmentToCase(caseId, filePath, fileName)

    logger.verboseAttachment("Attachment uploaded successfully", {
      caseId,
      filePath,
    })
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    logger.error("Failed to upload attachment", {
      caseId,
      filePath,
      error: errorMessage,
    })
  }
}

/**
 * Upload attachment to a test result
 */
export async function uploadAttachmentToResult(
  resultId: number,
  filePath: string,
  fileName: string | undefined,
  options: PlaywrightTestRailSyncOptions,
  apiClient: TestRailApiClient,
  logger: TestRailLogger
): Promise<void> {
  try {
    logger.verboseAttachment("Attachment Uploading attachment to result", {
      resultId,
      filePath,
    })

    await apiClient.addAttachmentToResult(resultId, filePath, fileName)

    logger.verboseAttachment("Attachment uploaded to result successfully", {
      resultId,
      filePath,
    })
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    logger.error("Failed to upload attachment to result", {
      resultId,
      filePath,
      error: errorMessage,
    })
  }
}

/**
 * Upload attachments to a specific test result
 */
export async function uploadAttachmentsToResult(
  resultId: number,
  result: TestResult,
  options: PlaywrightTestRailSyncOptions,
  apiClient: TestRailApiClient,
  logger: TestRailLogger
): Promise<void> {
  if (!result.attachments || result.attachments.length === 0) {
    return
  }

  for (const attachment of result.attachments) {
    try {
      const isRelevant = isRelevantAttachment(attachment, options)
      if (!isRelevant) {
        continue
      }

      const filePath = attachment.path || attachment.name
      if (!filePath) {
        continue
      }

      // Validate attachment file
      const validation = await validateAttachment(filePath, options)

      if (!validation.isValid) {
        logger.warn("Attachment validation failed", {
          filePath,
          errors: validation.errors,
        })
        continue
      }

      // Upload attachment to test result
      await uploadAttachmentToResult(
        resultId,
        filePath,
        attachment.name,
        options,
        apiClient,
        logger
      )
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : String(error)
      logger.error("Error handling attachment for result", {
        resultId,
        attachment: attachment.name,
        error: errorMessage,
      })
    }
  }
}

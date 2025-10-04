/**
 * Attachment handler
 * Handles file attachment operations for TestRail
 */

import FormData from "form-data"
import { TestRailAttachment } from "../types"
import { TestRailLogger } from "../logging"
import { generateFileName } from "./filename-generator"
import { getContentType } from "./content-type-detector"
import { TestRailApiClient } from "./testrail-client"

/**
 * Add attachment to a test result
 */
export async function addAttachmentToResult(
  resultId: number,
  filePath: string,
  fileName: string | undefined,
  apiClient: TestRailApiClient,
  logger: TestRailLogger
): Promise<TestRailAttachment> {
  logger.verboseAttachment("Attachment Adding to result", {
    resultId,
    filePath,
  })

  try {
    const fs = await import("fs/promises")
    const fileBuffer = await fs.readFile(filePath)

    const formData = new FormData()

    // Generate proper filename with extension
    const finalFileName = generateFileName(filePath, fileName)

    formData.append("attachment", fileBuffer, {
      filename: finalFileName || "attachment",
      contentType: getContentType(filePath),
    })

    logger.verboseApiCall("Making POST request to TestRail", {
      url: `/add_attachment_to_result/${resultId}`,
      resultId,
      filePath,
      fileName: finalFileName,
      fileSize: fileBuffer.length,
    })

    const attachment = (await apiClient.postFormData(
      `/add_attachment_to_result/${resultId}`,
      formData
    )) as TestRailAttachment

    logger.verboseApiCall("TestRail POST response received", {
      resultId,
      attachmentId: attachment.id,
      status: "success",
    })

    logger.verboseAttachment("Attachment Added to result successfully", {
      attachmentId: attachment.id,
      resultId,
      filePath,
      size: `${(fileBuffer.length / 1024 / 1024).toFixed(2)}MB`,
    })

    return attachment
  } catch (error: unknown) {
    logger.error("Failed to add attachment to result", error)
    throw error
  }
}

/**
 * Add attachment to a test case
 */
export async function addAttachmentToCase(
  caseId: number,
  filePath: string,
  fileName: string | undefined,
  apiClient: TestRailApiClient,
  logger: TestRailLogger
): Promise<TestRailAttachment> {
  logger.verboseAttachment("Attachment Adding to case", {
    caseId,
    filePath,
  })

  try {
    const fs = await import("fs/promises")
    const fileBuffer = await fs.readFile(filePath)

    const formData = new FormData()

    // Generate proper filename with extension
    const finalFileName = generateFileName(filePath, fileName)

    formData.append("attachment", fileBuffer, {
      filename: finalFileName || "attachment",
      contentType: getContentType(filePath),
    })

    const attachment = (await apiClient.postFormData(
      `/add_attachment_to_case/${caseId}`,
      formData
    )) as TestRailAttachment

    logger.verboseAttachment("Attachment Added to case successfully", {
      attachmentId: attachment.id,
      caseId,
      filePath,
      size: `${(fileBuffer.length / 1024 / 1024).toFixed(2)}MB`,
    })

    return attachment
  } catch (error: unknown) {
    logger.error("Failed to add attachment to case", error)
    throw error
  }
}

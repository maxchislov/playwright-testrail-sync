/**
 * Attachment validator
 * Handles attachment validation and filtering
 */

import { PlaywrightTestRailSyncOptions } from "../../types"
import { validateAttachmentFile } from "../../utils"

/**
 * Check if attachment is relevant for TestRail
 * Focus on screenshots and logs for better TestRail viewing experience
 */
export function isRelevantAttachment(
  attachment: { name?: string; path?: string },
  options: PlaywrightTestRailSyncOptions
): boolean {
  const name = attachment.name?.toLowerCase() || ""
  const path = attachment.path?.toLowerCase() || ""
  const filePath = path || name

  // Check if this is a video file by extension
  const videoExtensions = [
    ".mp4",
    ".webm",
    ".avi",
    ".mov",
    ".mkv",
    ".flv",
    ".wmv",
    ".m4v",
  ]
  const fileExtension = filePath.substring(filePath.lastIndexOf("."))
  const isVideo = videoExtensions.includes(fileExtension)

  // If it's a video and uploadVideos is false/undefined, reject it
  if (isVideo && !options.attachments?.uploadVideos) {
    return false
  }

  // Always include screenshots and logs
  const isScreenshotOrLog =
    name.includes("screenshot") ||
    name.includes("trace") ||
    name.includes("log") ||
    path.includes("screenshot") ||
    path.includes("trace") ||
    path.includes("log")

  // Include videos only if explicitly enabled
  if (isVideo && options.attachments?.uploadVideos) {
    return true
  }

  return isScreenshotOrLog
}

/**
 * Validate attachment file
 */
export async function validateAttachment(
  filePath: string,
  options: PlaywrightTestRailSyncOptions
): Promise<{ isValid: boolean; errors: string[] }> {
  return await validateAttachmentFile(
    filePath,
    options.attachments?.maxSize,
    options.attachments?.allowedTypes // Only restrict if user explicitly provides allowedTypes
  )
}

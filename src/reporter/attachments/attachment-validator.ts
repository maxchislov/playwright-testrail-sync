/**
 * Attachment validator
 * Handles attachment validation and filtering
 */

import { PlaywrightTestRailSyncOptions } from "../../testrail-types";
import { validateAttachmentFile } from "../../utils";

/**
 * Check if attachment is relevant for TestRail
 * Focus on screenshots and logs for better TestRail viewing experience
 */
export function isRelevantAttachment(
  attachment: any,
  options: PlaywrightTestRailSyncOptions
): boolean {
  const name = attachment.name?.toLowerCase() || "";
  const path = attachment.path?.toLowerCase() || "";

  // Always include screenshots and logs
  const isScreenshotOrLog =
    name.includes("screenshot") ||
    name.includes("trace") ||
    name.includes("log") ||
    path.includes("screenshot") ||
    path.includes("trace") ||
    path.includes("log");

  // Include videos only if explicitly enabled
  const isVideo = name.includes("video") || path.includes("video");

  if (isVideo && options.attachments?.uploadVideos) {
    return true;
  }

  return isScreenshotOrLog;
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
    options.attachments?.allowedTypes || [
      "png",
      "jpg",
      "jpeg",
      "gif",
      "txt",
      "log",
      "webm",
      "mp4",
      "avi",
      "mov",
    ]
  );
}

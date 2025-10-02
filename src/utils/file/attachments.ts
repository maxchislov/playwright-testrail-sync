/**
 * File attachment utilities
 * Handles attachment validation and processing
 */

import { checkFileAccess, getFileSize } from "./access"

/**
 * Validate file for attachment upload
 */
export async function validateAttachmentFile(
  filePath: string,
  maxSizeMB: number = 10,
  allowedTypes: string[] = [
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
): Promise<{ isValid: boolean; errors: string[] }> {
  const errors: string[] = []

  // Check if file exists
  const access = await checkFileAccess(filePath)
  if (!access.exists) {
    errors.push(`File does not exist: ${filePath}`)
    return { isValid: false, errors }
  }

  if (!access.accessible) {
    errors.push(`File is not accessible: ${filePath}`)
    return { isValid: false, errors }
  }

  // Check file size
  const size = await getFileSize(filePath)
  const sizeMB = size / (1024 * 1024)

  if (sizeMB > maxSizeMB) {
    errors.push(
      `File size (${sizeMB.toFixed(2)}MB) exceeds maximum allowed size (${maxSizeMB}MB)`
    )
  }

  // Check file type
  const extension = filePath.split(".").pop()?.toLowerCase()
  if (extension && !allowedTypes.includes(extension)) {
    errors.push(
      `File type '${extension}' is not allowed. Allowed types: ${allowedTypes.join(", ")}`
    )
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

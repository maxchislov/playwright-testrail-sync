/**
 * Content type detector
 * Handles MIME type detection for file attachments
 */

/**
 * Get content type based on file extension
 */
export function getContentType(filePath: string): string {
  const extension = filePath.split(".").pop()?.toLowerCase()

  const contentTypes: Record<string, string> = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    txt: "text/plain",
    log: "text/plain",
    json: "application/json",
    xml: "application/xml",
    pdf: "application/pdf",
    webm: "video/webm",
    mp4: "video/mp4",
    avi: "video/x-msvideo",
    mov: "video/quicktime",
    zip: "application/zip",
    md: "text/markdown",
  }

  return contentTypes[extension || ""] || "application/octet-stream"
}

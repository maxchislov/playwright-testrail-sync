/**
 * Filename generator
 * Handles proper filename generation with extensions for attachments
 */

/**
 * Generate proper filename with extension
 */
export function generateFileName(filePath: string, fileName?: string): string {
  let finalFileName = fileName;
  if (!finalFileName) {
    const pathParts = filePath.split("/");
    const originalName = pathParts[pathParts.length - 1] || "attachment";
    const extension = filePath.split(".").pop();
    finalFileName = originalName.includes(".")
      ? originalName
      : `${originalName}.${extension}`;
  } else if (!finalFileName.includes(".")) {
    // If fileName is provided but has no extension, add it from filePath
    const extension = filePath.split(".").pop();
    finalFileName = `${finalFileName}.${extension}`;
  }
  return finalFileName;
}

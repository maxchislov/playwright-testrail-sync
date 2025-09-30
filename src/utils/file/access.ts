/**
 * File access utilities
 * Handles file existence, accessibility, and size operations
 */

/**
 * Check if file exists and is accessible
 */
export async function checkFileAccess(
  filePath: string
): Promise<{ exists: boolean; accessible: boolean; error?: string }> {
  try {
    const fs = await import("fs/promises");
    await fs.access(filePath);
    return { exists: true, accessible: true };
  } catch (error: any) {
    return {
      exists: false,
      accessible: false,
      error: error.message,
    };
  }
}

/**
 * Get file size in bytes
 */
export async function getFileSize(filePath: string): Promise<number> {
  try {
    const fs = await import("fs/promises");
    const stats = await fs.stat(filePath);
    return stats.size;
  } catch {
    return 0;
  }
}

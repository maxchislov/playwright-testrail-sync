/**
 * Utility functions for the Modern TestRail Reporter
 * Provides helper functions for common operations
 */

import {
  ExtractedTestCaseIds,
  PLAYWRIGHT_TO_TESTRAIL_STATUS,
} from "./testrail-types";
import { TestRailLogger } from "./testrail-logger";

/**
 * Extract TestRail case IDs from test titles
 * Supports multiple formats: C123, C12345, C123 C456, etc.
 */
export function extractTestCaseIds(testTitle: string): ExtractedTestCaseIds {
  const errors: string[] = [];
  const rawMatches: string[] = [];

  // Regex to match C followed by digits (case insensitive)
  const caseIdRegex = /\bC(\d+)\b/gi;
  const matches = testTitle.match(caseIdRegex);

  if (!matches || matches.length === 0) {
    return {
      ids: [],
      raw: [],
      valid: false,
      errors: ["No TestRail case IDs found in test title"],
    };
  }

  const ids: number[] = [];

  for (const match of matches) {
    rawMatches.push(match);
    const idStr = match.substring(1); // Remove 'C' prefix
    const id = parseInt(idStr, 10);

    if (isNaN(id) || id <= 0) {
      errors.push(`Invalid case ID format: ${match}`);
      continue;
    }

    if (ids.includes(id)) {
      errors.push(`Duplicate case ID: ${match}`);
      continue;
    }

    ids.push(id);
  }

  return {
    ids,
    raw: rawMatches,
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Map Playwright test status to TestRail status
 */
export function mapPlaywrightStatusToTestRail(
  playwrightStatus: string
): number {
  return (
    PLAYWRIGHT_TO_TESTRAIL_STATUS[playwrightStatus] || 3 // TestRailStatus.UNTESTED
  );
}

/**
 * Generate test comment based on result
 */
export function generateTestComment(
  result: any,
  includeDuration: boolean = true,
  includeError: boolean = true
): string {
  const parts: string[] = [];

  // Add status information
  parts.push(`**TEST STATUS:** ${result.status}`);

  // Add duration if requested and available
  if (includeDuration && result.duration !== undefined) {
    parts.push(`**DURATION:** ${result.duration}ms`);
  }

  // Add error information if failed and requested
  if (includeError && result.status === "failed" && result.error) {
    parts.push(`**ERROR:** ${result.error.message || result.error}`);

    if (result.error.stack) {
      parts.push(`**STACK TRACE:**\n\`\`\`\n${result.error.stack}\n\`\`\``);
    }
  }

  // Screenshots are provided directly as attachments, no need to include in text

  // Add retry information if available
  if (result.retry !== undefined) {
    parts.push(`**RETRY:** ${result.retry}`);
  }

  return parts.join(" | ");
}

/**
 * Validate TestRail configuration
 */
export function validateTestRailConfig(config: any): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!config.host) {
    errors.push("TESTRAIL_HOST is required");
  } else if (!config.host.startsWith("http")) {
    errors.push(
      "TESTRAIL_HOST must be a valid URL starting with http:// or https://"
    );
  }

  if (!config.username) {
    errors.push("TESTRAIL_USERNAME is required");
  }

  if (!config.password) {
    errors.push("TESTRAIL_PASSWORD is required");
  }

  if (!config.projectId) {
    errors.push("TESTRAIL_PROJECT_ID is required");
  } else if (isNaN(Number(config.projectId))) {
    errors.push("TESTRAIL_PROJECT_ID must be a valid number");
  }

  if (!config.suiteId) {
    errors.push("TESTRAIL_SUITE_ID is required");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Format duration in human-readable format
 */
export function formatDuration(milliseconds: number): string {
  if (milliseconds < 1000) {
    return `${milliseconds}ms`;
  }

  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
}

/**
 * Generate run name with timestamp
 */
export function generateRunName(baseName?: string): string {
  const timestamp = new Date()
    .toISOString()
    .replace(/[:.]/g, "-")
    .split("T")[0];
  const time = new Date().toTimeString().split(" ")[0];

  if (baseName) {
    return `${baseName} - ${timestamp} ${time}`;
  }

  return `Playwright Test Run - ${timestamp} ${time}`;
}

/**
 * Sanitize string for TestRail (remove special characters that might cause issues)
 */
export function sanitizeForTestRail(input: string): string {
  return input
    .replace(/[\r\n\t]/g, " ") // Replace newlines and tabs with spaces
    .replace(/\s+/g, " ") // Replace multiple spaces with single space
    .trim()
    .substring(0, 1000); // Limit length
}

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

/**
 * Validate file for attachment upload
 */
export async function validateAttachmentFile(
  filePath: string,
  maxSizeMB: number = 10,
  allowedTypes: string[] = ["png", "jpg", "jpeg", "gif", "txt", "log"]
): Promise<{ isValid: boolean; errors: string[] }> {
  const errors: string[] = [];

  // Check if file exists
  const access = await checkFileAccess(filePath);
  if (!access.exists) {
    errors.push(`File does not exist: ${filePath}`);
    return { isValid: false, errors };
  }

  if (!access.accessible) {
    errors.push(`File is not accessible: ${filePath}`);
    return { isValid: false, errors };
  }

  // Check file size
  const size = await getFileSize(filePath);
  const sizeMB = size / (1024 * 1024);

  if (sizeMB > maxSizeMB) {
    errors.push(
      `File size (${sizeMB.toFixed(2)}MB) exceeds maximum allowed size (${maxSizeMB}MB)`
    );
  }

  // Check file type
  const extension = filePath.split(".").pop()?.toLowerCase();
  if (extension && !allowedTypes.includes(extension)) {
    errors.push(
      `File type '${extension}' is not allowed. Allowed types: ${allowedTypes.join(", ")}`
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Retry function with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxAttempts: number = 3,
  baseDelay: number = 1000,
  logger?: TestRailLogger
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;

      if (attempt === maxAttempts) {
        break;
      }

      const delay = baseDelay * Math.pow(2, attempt - 1);
      logger?.warn(`Attempt ${attempt} failed, retrying in ${delay}ms`, {
        error: error.message,
      });

      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError ?? new Error("Retry failed with unknown error");
}

/**
 * Create a delay promise
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Deep merge objects
 */
export function deepMerge<T>(target: T, source: Partial<T>): T {
  const result = { ...target };

  for (const key in source) {
    if (source[key] !== undefined) {
      if (
        typeof source[key] === "object" &&
        source[key] !== null &&
        !Array.isArray(source[key])
      ) {
        result[key] = deepMerge(result[key] || ({} as any), source[key] as any);
      } else {
        result[key] = source[key] as any;
      }
    }
  }

  return result;
}

/**
 * Generate unique identifier
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Parse environment variables with type conversion
 */
export function parseEnvVar<T>(
  key: string,
  defaultValue: T,
  type: "string" | "number" | "boolean"
): T {
  const value = process.env[key];

  if (value === undefined) {
    return defaultValue;
  }

  switch (type) {
    case "number":
      const num = Number(value);
      return (isNaN(num) ? defaultValue : num) as T;
    case "boolean":
      return (value.toLowerCase() === "true") as T;
    case "string":
    default:
      return value as T;
  }
}

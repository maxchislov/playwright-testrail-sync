/**
 * TestRail formatting utilities
 * Handles status mapping, comment generation, and sanitization
 */

import { PLAYWRIGHT_TO_TESTRAIL_STATUS } from "../../types"

/**
 * Map Playwright test status to TestRail status
 */
export function mapPlaywrightStatusToTestRail(
  playwrightStatus: string
): number {
  return (
    PLAYWRIGHT_TO_TESTRAIL_STATUS[playwrightStatus] || 3 // TestRailStatus.UNTESTED
  )
}

/**
 * Generate test comment based on result
 */
export function generateTestComment(
  result: any,
  includeDuration: boolean = true,
  includeError: boolean = true
): string {
  const parts: string[] = []

  // Add status information
  parts.push(`**TEST STATUS:** ${result.status}`)

  // Add duration if requested and available
  if (includeDuration && result.duration !== undefined) {
    parts.push(`**DURATION:** ${result.duration}ms`)
  }

  // Add error information if failed and requested
  if (includeError && result.status === "failed" && result.error) {
    parts.push(`**ERROR:** ${result.error.message || result.error}`)

    if (result.error.stack) {
      parts.push(`**STACK TRACE:**\n\`\`\`\n${result.error.stack}\n\`\`\``)
    }
  }

  // Screenshots are provided directly as attachments, no need to include in text

  // Add retry information if available
  if (result.retry !== undefined) {
    parts.push(`**RETRY:** ${result.retry}`)
  }

  return parts.join("\n")
}

/**
 * Sanitize string for TestRail (remove special characters that might cause issues)
 */
export function sanitizeForTestRail(input: string): string {
  return input
    .replace(/\r/g, "") // Remove carriage returns but keep newlines
    .replace(/\t/g, "  ") // Replace tabs with 2 spaces
    .replace(/\x1b\[[0-9;]*m/g, "") // Remove ANSI color codes (like [2m, [22m, etc.)
    .replace(/[^\S\n]+/g, " ") // Replace multiple spaces (but not newlines) with single space
    .trim()
    .substring(0, 1000) // Limit length
}

/**
 * Format duration in human-readable format
 */
export function formatDuration(milliseconds: number): string {
  if (milliseconds < 1000) {
    return `${milliseconds}ms`
  }

  const seconds = Math.floor(milliseconds / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m ${seconds % 60}s`
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`
  } else {
    return `${seconds}s`
  }
}

/**
 * Generate run name with timestamp
 */
export function generatetestRunName(baseName?: string): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-").split("T")[0]
  const time = new Date().toTimeString().split(" ")[0]

  if (baseName) {
    return `${baseName} - ${timestamp} ${time}`
  }

  return `Playwright Test Run - ${timestamp} ${time}`
}

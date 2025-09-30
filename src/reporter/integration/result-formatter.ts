/**
 * Result formatter
 * Handles result formatting and comment generation
 */

import { TestCase, TestResult } from "@playwright/test/reporter";
import { generateTestComment } from "../../utils";

/**
 * Generate test comment with metadata
 */
export function generateTestCommentWithMetadata(
  test: TestCase,
  result: TestResult
): string {
  // Handle skipped tests with a clear comment
  if (result.status === "skipped") {
    return "**TEST STATUS:** Skipped | **REASON:** Test was skipped during execution | **STATUS:** Blocked in TestRail";
  }

  const comment = generateTestComment(
    result,
    true, // include duration
    true // include error
  );

  // Only add metadata for failed tests
  if (result.status === "failed") {
    const metadata = [
      `**TEST:** ${test.title}`,
      `**LOCATION:** ${test.location.file} Line ${test.location.line}, Column ${test.location.column}`,
    ];
    return `${comment} | **METADATA:** ${metadata.join(" | ")}`;
  }

  return comment;
}

/**
 * Format elapsed time for TestRail
 * TestRail expects elapsed time in seconds as a string
 */
export function formatElapsedTime(duration?: number): string {
  if (!duration) return "1";

  const totalSeconds = Math.floor(duration / 1000);
  // Ensure at least 1 second for very fast tests
  return Math.max(1, totalSeconds).toString();
}

/**
 * TestRail parsing utilities
 * Handles case ID extraction and parsing
 */

import { ExtractedTestCaseIds } from "../../testrail-types";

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

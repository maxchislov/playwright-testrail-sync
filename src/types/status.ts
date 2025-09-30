/**
 * Status mappings and enums
 * TestRail status definitions and Playwright mappings
 */

/**
 * TestRail status enumeration
 */
export enum TestRailStatus {
  PASSED = 1,
  BLOCKED = 2,
  UNTESTED = 3,
  RETEST = 4,
  FAILED = 5,
  CUSTOM_STATUS_1 = 6,
  CUSTOM_STATUS_2 = 7,
  CUSTOM_STATUS_3 = 8,
  CUSTOM_STATUS_4 = 9,
  CUSTOM_STATUS_5 = 10,
  CUSTOM_STATUS_6 = 11,
  CUSTOM_STATUS_7 = 12,
}

/**
 * Playwright status to TestRail status mapping
 */
export const PLAYWRIGHT_TO_TESTRAIL_STATUS: Record<string, number> = {
  passed: 1, // TestRailStatus.PASSED
  failed: 5, // TestRailStatus.FAILED
  skipped: 1, // Not used - skipped tests are ignored
  timedOut: 5, // TestRailStatus.FAILED
  interrupted: 5, // TestRailStatus.FAILED
} as const;

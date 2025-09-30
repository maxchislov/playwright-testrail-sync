/**
 * Configuration types
 * Reporter and TestRail configuration options
 */

import { TestRailResultData } from "./testrail-api";

/**
 * TestRail API configuration
 */
export interface TestRailConfig {
  host: string;
  username: string;
  password: string;
  projectId: number;
  suiteId: number;
  runName?: string;
  runId?: number;
  includeAll?: boolean;
  caseIds?: number[];
  milestoneId?: number;
  assignedToId?: number;
  refs?: string;
}

/**
 * Reporter configuration options
 */
export interface PlaywrightTestRailSyncOptions {
  testRail: TestRailConfig;
  logging?: {
    level?: "error" | "warn" | "info" | "debug";
    console?: boolean;
    file?: boolean;
    filePath?: string;
    verbose?: boolean;
  };
  attachments?: {
    enabled?: boolean;
    maxSize?: number; // in MB
    allowedTypes?: string[];
    screenshotOnFailure?: boolean;
    uploadVideos?: boolean;
  };
  retry?: {
    enabled?: boolean;
    maxAttempts?: number;
    delay?: number; // in ms
  };
  validation?: {
    strictMode?: boolean;
    validateCaseIds?: boolean;
    validateRunId?: boolean;
  };
}

/**
 * Reporter state for tracking test execution
 */
export interface ReporterState {
  config: PlaywrightTestRailSyncOptions;
  runId?: number;
  results: TestRailResultData[];
  startTime: number;
  endTime?: number;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  skippedTests: number;
  errors: string[];
}

/**
 * Test case ID extraction result
 */
export interface ExtractedTestCaseIds {
  ids: number[];
  raw: string[];
  valid: boolean;
  errors: string[];
}

/**
 * Configuration types
 * Reporter and TestRail configuration options
 */

import { TestRailResultData } from "./testrail-api"

/**
 * TestRail API configuration
 */
export interface TestRailConfig {
  host: string
  username: string
  apiKey?: string
  password?: string // Deprecated: use apiKey instead, kept for backward compatibility
  projectId: number
  suiteId?: number
  suiteName?: string
  testRunName?: string
  runId?: number
  caseIds?: number[]
  milestoneId?: number
  assignedToId?: number
  refs?: string
}

/**
 * Reporter configuration options
 */
export interface PlaywrightTestRailSyncOptions {
  testRail: TestRailConfig
  logging?: {
    level?: "error" | "warn" | "info" | "debug"
    console?: boolean
    file?: boolean
    filePath?: string
    verbose?: boolean
  }
  attachments?: {
    enabled?: boolean
    maxSize?: number // in MB
    allowedTypes?: string[]
    screenshotOnFailure?: boolean
    uploadVideos?: boolean
  }
  validation?: {
    strictMode?: boolean
    validateCaseIds?: boolean
    validateRunId?: boolean
  }
}

/**
 * Reporter state for tracking test execution
 */
export interface ReporterState {
  config: PlaywrightTestRailSyncOptions
  runId?: number
  results: TestRailResultData[]
  startTime: number
  endTime?: number
  totalTests: number
  passedTests: number
  failedTests: number
  skippedTests: number
  errors: string[]
  testCaseMapping?: Map<string, number>
}

/**
 * Test case ID extraction result
 */
export interface ExtractedTestCaseIds {
  ids: number[]
  raw: string[]
  valid: boolean
  errors: string[]
}

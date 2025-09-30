/**
 * Type definitions for Playwright TestRail Sync
 * Provides comprehensive type safety and IntelliSense support
 */

// Playwright types are used for type definitions but not imported directly

/**
 * TestRail API response types
 */
export interface TestRailRun {
  id: number;
  name: string;
  description?: string;
  suite_id: number;
  project_id: number;
  milestone_id?: number;
  assignedto_id?: number;
  include_all: boolean;
  case_ids?: number[];
  refs?: string;
  created_on: number;
  created_by: number;
  is_completed: boolean;
  completed_on?: number;
  passed_count: number;
  blocked_count: number;
  untested_count: number;
  retest_count: number;
  failed_count: number;
  custom_status1_count: number;
  custom_status2_count: number;
  custom_status3_count: number;
  custom_status4_count: number;
  custom_status5_count: number;
  custom_status6_count: number;
  custom_status7_count: number;
  plan_id?: number;
  entry_id?: number;
  entry_index?: number;
  config?: string;
  config_ids?: number[];
}

export interface TestRailResult {
  id: number;
  test_id: number;
  status_id: number;
  created_by: number;
  created_on: number;
  assignedto_id?: number;
  comment?: string;
  version?: string;
  elapsed?: string;
  defects?: string;
  custom_step_results?: TestRailStepResult[];
  custom_automation_id?: string;
  custom_preconds?: string;
  custom_steps_separated?: TestRailStep[];
  custom_expected?: string;
  custom_mission?: string;
  custom_goals?: string;
}

export interface TestRailStepResult {
  content: string;
  expected: string;
  actual: string;
  status_id: number;
}

export interface TestRailStep {
  content: string;
  expected: string;
  additional_info?: string;
  refs?: string;
}

export interface TestRailCase {
  id: number;
  title: string;
  section_id: number;
  template_id: number;
  type_id: number;
  priority_id: number;
  milestone_id?: number;
  refs?: string;
  created_by: number;
  created_on: number;
  updated_by: number;
  updated_on: number;
  estimate?: string;
  estimate_forecast?: string;
  suite_id: number;
  custom_preconds?: string;
  custom_steps?: string;
  custom_expected?: string;
  custom_mission?: string;
  custom_goals?: string;
  custom_steps_separated?: TestRailStep[];
  custom_platform?: string;
  custom_automation_type?: string;
}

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
 * TestRail status mapping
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
  interrupted: 5, // TestRailStatus.FAILE
} as const;

/**
 * Test result data structure for TestRail
 */
export interface TestRailResultData {
  case_id: number;
  status_id: number;
  comment?: string;
  version?: string;
  elapsed?: string;
  defects?: string;
  custom_step_results?: TestRailStepResult[];
  custom_automation_id?: string;
  custom_preconds?: string;
  custom_steps_separated?: TestRailStep[];
  custom_expected?: string;
  custom_mission?: string;
  custom_goals?: string;
}

/**
 * Attachment data for TestRail
 */
export interface TestRailAttachment {
  id: number;
  test_id: number;
  name: string;
  size: number;
  created_on: number;
  created_by: number;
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
 * Test case ID extraction result
 */
export interface ExtractedTestCaseIds {
  ids: number[];
  raw: string[];
  valid: boolean;
  errors: string[];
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
 * API error response structure
 */
export interface TestRailApiError {
  error: string;
  details?: string;
  status?: number;
  response?: any;
}

/**
 * Logger interface for dependency injection
 */
export interface Logger {
  error(message: string, ...args: any[]): void;
  warn(message: string, ...args: any[]): void;
  info(message: string, ...args: any[]): void;
  debug(message: string, ...args: any[]): void;
}

/**
 * TestRail API client interface
 */
export interface TestRailApiClient {
  createRun(config: TestRailConfig): Promise<TestRailRun>;
  getRun(runId: number): Promise<TestRailRun>;
  addResultsForCases(
    runId: number,
    results: TestRailResultData[]
  ): Promise<TestRailResult[]>;
  addAttachmentToResult(
    resultId: number,
    filePath: string,
    fileName?: string
  ): Promise<TestRailAttachment>;
  addAttachmentToCase(
    caseId: number,
    filePath: string,
    fileName?: string
  ): Promise<TestRailAttachment>;
  getCase(caseId: number): Promise<TestRailCase>;
  validateConnection(): Promise<boolean>;
}

/**
 * File system interface for dependency injection
 */
export interface FileSystem {
  exists(path: string): Promise<boolean>;
  readFile(path: string): Promise<Buffer>;
  getStats(path: string): Promise<{ size: number; isFile: boolean }>;
}

/**
 * HTTP client interface for dependency injection
 */
export interface HttpClient {
  get<T>(url: string, headers?: Record<string, string>): Promise<T>;
  post<T>(url: string, data: any, headers?: Record<string, string>): Promise<T>;
  postFormData<T>(
    url: string,
    formData: any,
    headers?: Record<string, string>
  ): Promise<T>;
}

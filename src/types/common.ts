/**
 * Common field definitions
 * Reduces duplication across TestRail interfaces
 */

/**
 * Timestamp fields used across multiple interfaces
 */
export interface TimestampFields {
  created_by: number;
  created_on: number;
  updated_by?: number;
  updated_on?: number;
}

/**
 * Custom fields used across TestRail entities
 */
export interface CustomFields {
  custom_preconds?: string;
  custom_steps?: string;
  custom_expected?: string;
  custom_mission?: string;
  custom_goals?: string;
  custom_steps_separated?: TestRailStep[];
  custom_automation_id?: string;
  custom_platform?: string;
  custom_automation_type?: string;
}

/**
 * Custom status counts for test runs
 */
export interface CustomStatusCounts {
  custom_status1_count: number;
  custom_status2_count: number;
  custom_status3_count: number;
  custom_status4_count: number;
  custom_status5_count: number;
  custom_status6_count: number;
  custom_status7_count: number;
}

/**
 * TestRail step definition
 */
export interface TestRailStep {
  content: string;
  expected: string;
  additional_info?: string;
  refs?: string;
}

/**
 * TestRail step result
 */
export interface TestRailStepResult {
  content: string;
  expected: string;
  actual: string;
  status_id: number;
}

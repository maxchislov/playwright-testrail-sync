/**
 * TestRail API response types
 * Core data structures for TestRail integration
 */

import {
  TimestampFields,
  CustomFields,
  CustomStatusCounts,
  TestRailStep,
  TestRailStepResult,
} from "./common";

/**
 * TestRail test run
 */
export interface TestRailRun extends TimestampFields, CustomStatusCounts {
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
  is_completed: boolean;
  completed_on?: number;
  passed_count: number;
  blocked_count: number;
  untested_count: number;
  retest_count: number;
  failed_count: number;
  plan_id?: number;
  entry_id?: number;
  entry_index?: number;
  config?: string;
  config_ids?: number[];
}

/**
 * TestRail test result
 */
export interface TestRailResult extends TimestampFields, CustomFields {
  id: number;
  test_id: number;
  status_id: number;
  assignedto_id?: number;
  comment?: string;
  version?: string;
  elapsed?: string;
  defects?: string;
  custom_step_results?: TestRailStepResult[];
}

/**
 * TestRail test case
 */
export interface TestRailCase extends TimestampFields, CustomFields {
  id: number;
  title: string;
  section_id: number;
  template_id: number;
  type_id: number;
  priority_id: number;
  milestone_id?: number;
  refs?: string;
  estimate?: string;
  estimate_forecast?: string;
  suite_id: number;
}

/**
 * TestRail attachment
 */
export interface TestRailAttachment extends TimestampFields {
  id: number;
  test_id: number;
  name: string;
  size: number;
}

/**
 * Test result data structure for TestRail
 */
export interface TestRailResultData extends CustomFields {
  case_id: number;
  status_id: number;
  comment?: string;
  version?: string;
  elapsed?: string;
  defects?: string;
  custom_step_results?: TestRailStepResult[];
}

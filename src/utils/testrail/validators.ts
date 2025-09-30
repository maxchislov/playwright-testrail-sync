/**
 * TestRail validation utilities
 * Handles configuration validation
 */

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

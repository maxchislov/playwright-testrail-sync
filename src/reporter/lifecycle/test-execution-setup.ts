/**
 * Test execution setup
 * Handles test suite and test case management
 */

import { TestRailApiClient } from "../../api"
import { TestRailLogger } from "../../logging"
import { PlaywrightTestRailSyncOptions, ReporterState } from "../../types"
import { TestSuiteManager } from "../suite-manager"
import { TestCaseManager } from "../test-case-manager"
import { TestInfoExtractor } from "../test-extractor"

/**
 * Setup TestRail suite and test cases
 */
export async function setupTestRailSuite(
  options: PlaywrightTestRailSyncOptions,
  state: ReporterState,
  apiClient: TestRailApiClient,
  logger: TestRailLogger,
  tests?: any[]
): Promise<number> {
  // Auto-manage test suite
  const suiteManager = new TestSuiteManager(apiClient, logger)
  let suiteId: number
  let isNewSuite = false

  try {
    const suiteResult = await suiteManager.ensureTestSuite(options.testRail)
    suiteId = suiteResult.suiteId
    isNewSuite = suiteResult.isNewSuite

    // Update the configuration with the resolved suite ID
    options.testRail.suiteId = suiteId
  } catch (error: unknown) {
    if (options.validation?.strictMode) {
      const errorMessage =
        error instanceof Error ? error.message : String(error)
      console.error(`\n TestRail Suite Error: ${errorMessage}`)
      console.error(
        `   Please check your TestRail configuration and try again.\n`
      )
      process.exit(1)
    } else {
      // Log the error but don't show the stack trace
      const errorMessage =
        error instanceof Error ? error.message : String(error)
      logger.error(`Failed to ensure test suite: ${errorMessage}`)
    }
    throw error
  }

  // Auto-manage test cases
  if (tests && tests.length > 0) {
    const testCaseManager = new TestCaseManager(apiClient, logger)
    const testExtractor = new TestInfoExtractor()

    // Initialize mapping early to prevent race conditions
    if (!state.testCaseMapping) {
      state.testCaseMapping = new Map<string, number>()
    }

    // Extract folder name from test location
    let folderName = "Tests"
    const firstTest = tests[0]
    if (firstTest && firstTest.location && firstTest.location.file) {
      const filePath = firstTest.location.file
      const pathParts = filePath.split("/")
      const folderPart = pathParts[pathParts.length - 2] || "Tests"
      folderName = folderPart.charAt(0).toUpperCase() + folderPart.slice(1)
    }

    try {
      // Extract test information from Playwright tests
      const testInfos = testExtractor.extractTestInfo(tests)

      // Ensure test cases exist
      const testCaseMapping = await testCaseManager.ensureTestCases(
        options.testRail.projectId,
        suiteId,
        testInfos,
        isNewSuite,
        folderName,
        state
      )

      // Store the mapping in state for later use
      state.testCaseMapping = testCaseMapping

      // Wait for mapping to be fully populated
      let attempts = 0
      const maxAttempts = 20
      while (
        testCaseMapping.size < testInfos.length &&
        attempts < maxAttempts
      ) {
        await new Promise(resolve => setTimeout(resolve, 500))
        attempts++
      }

      // Update the config with the mapped test case IDs for test run creation
      const mappedCaseIds = Array.from(testCaseMapping.values())
      options.testRail.caseIds = mappedCaseIds
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : String(error)
      logger.error(`Failed to ensure Test Cases: ${errorMessage}`)

      if (options.validation?.strictMode) {
        console.error(`\n TestRail Test Case Error: ${errorMessage}`)
        console.error(
          `   Please check your TestRail configuration and try again.\n`
        )
        process.exit(1)
      }
    }
  }

  return suiteId
}

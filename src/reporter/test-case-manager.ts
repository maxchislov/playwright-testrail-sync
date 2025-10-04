import { TestRailApiClient } from "../api/testrail-client"
import { TestRailLogger } from "../logging/core"
import { SmartTestCaseMatcher } from "./smart-matcher"
import { TestCaseCreator } from "./test-case-creator"
import { TestCaseRetriever } from "./test-case-retriever"
import { SectionManager } from "./section-manager"

export interface TestCase {
  id: number
  title: string
  template_id: number
  type_id: number
  priority_id: number
  estimate?: string
  custom_steps_separated?: Array<{
    content: string
    expected: string
  }>
}

export interface TestInfo {
  name: string
  description?: string
  steps?: string[]
  tags: string[]
  file: string
  line: number
  customFields?: Record<string, string | number | boolean>
}

export class TestCaseManager {
  private testCaseCreator: TestCaseCreator
  private testCaseRetriever: TestCaseRetriever
  private sectionManager: SectionManager

  constructor(
    private apiClient: TestRailApiClient,
    private logger: TestRailLogger
  ) {
    this.sectionManager = new SectionManager(apiClient, logger)
    this.testCaseCreator = new TestCaseCreator(
      apiClient,
      logger,
      this.sectionManager
    )
    this.testCaseRetriever = new TestCaseRetriever(apiClient, logger)
  }

  /**
   * Ensures test cases exist for a suite
   * @param suiteId Test suite ID
   * @param tests Array of test information
   * @param isNewSuite Whether this is a newly created suite
   * @param folderName Optional folder name for section creation
   * @returns Map of test names to TestRail case IDs
   */
  async ensureTestCases(
    projectId: number,
    suiteId: number,
    tests: TestInfo[],
    isNewSuite: boolean = false,
    folderName?: string,
    state?: unknown
  ): Promise<Map<string, number>> {
    const testCaseMapping = new Map<string, number>()

    if (isNewSuite) {
      // New suite - group tests by folder and create sections

      // Group tests by folder
      const testsByFolder = this.groupTestsByFolder(tests)

      for (const [folder, folderTests] of testsByFolder) {
        for (const test of folderTests) {
          const caseId = await this.testCaseCreator.createTestCase(
            projectId,
            suiteId,
            test,
            folder
          )
          const uniqueKey = `${test.file}:${test.name}`
          testCaseMapping.set(uniqueKey, caseId)

          // Store mapping immediately in state if available
          if (
            state &&
            typeof state === "object" &&
            state !== null &&
            "testCaseMapping" in state
          ) {
            ;(
              state as { testCaseMapping: Map<string, number> }
            ).testCaseMapping.set(uniqueKey, caseId)
          }
        }
      }
    } else {
      // Existing suite - check for existing cases first
      const existingCases = await this.testCaseRetriever.getExistingTestCases(
        projectId,
        suiteId
      )

      for (const test of tests) {
        // Use smart matching to find existing test case
        const matchResult = SmartTestCaseMatcher.getMatchWithConfidence(
          existingCases,
          test.name
        )

        const uniqueKey = `${test.file}:${test.name}`

        if (matchResult.match && matchResult.confidence > 0.8) {
          // Use existing test case with high confidence
          testCaseMapping.set(uniqueKey, matchResult.match.id)
          // Only log if confidence is less than 100% (exact matches are obvious)
          if (matchResult.confidence < 1.0) {
            this.logger.info(
              `Using existing Test Case: ${test.name} (C${matchResult.match.id}) - ${matchResult.strategy} match (${Math.round(matchResult.confidence * 100)}%)`
            )
          }
        } else if (matchResult.match && matchResult.confidence > 0.6) {
          // Use existing test case with medium confidence
          testCaseMapping.set(uniqueKey, matchResult.match.id)
          this.logger.info(
            `Using existing Test Case: ${test.name} (C${matchResult.match.id}) - ${matchResult.strategy} match (${Math.round(matchResult.confidence * 100)}%)`
          )
        } else {
          // Create new test case - extract folder name from test file path
          const testFolderName = this.extractFolderNameFromPath(test.file)
          const caseId = await this.testCaseCreator.createTestCase(
            projectId,
            suiteId,
            test,
            testFolderName
          )
          testCaseMapping.set(uniqueKey, caseId)
          this.logger.info(`Created new Test Case: ${test.name} (C${caseId})`)
        }
      }
    }

    return testCaseMapping
  }

  /**
   * Extracts folder name from file path
   * @param filePath File path to extract folder from
   * @returns Folder name
   */
  private extractFolderNameFromPath(filePath: string): string {
    const pathParts = filePath.split("/")
    const folderPart = pathParts[pathParts.length - 2] || "Tests"
    return folderPart.charAt(0).toUpperCase() + folderPart.slice(1)
  }

  /**
   * Groups tests by their folder name
   * @param tests Array of test information
   * @returns Map of folder names to test arrays
   */
  private groupTestsByFolder(tests: TestInfo[]): Map<string, TestInfo[]> {
    const testsByFolder = new Map<string, TestInfo[]>()

    for (const test of tests) {
      let folderName = "Tests"
      if (test.file) {
        const pathParts = test.file.split("/")
        const folderPart = pathParts[pathParts.length - 2] || "Tests"
        folderName = folderPart.charAt(0).toUpperCase() + folderPart.slice(1)
      }

      if (!testsByFolder.has(folderName)) {
        testsByFolder.set(folderName, [])
      }
      const folderTests = testsByFolder.get(folderName)
      if (folderTests) {
        folderTests.push(test)
      }
    }

    return testsByFolder
  }

  /**
   * Gets all test cases for a suite
   * @param projectId TestRail project ID
   * @param suiteId Test suite ID
   * @returns Array of test cases
   */
  async getSuiteTestCases(
    projectId: number,
    suiteId: number
  ): Promise<TestCase[]> {
    return this.testCaseRetriever.getSuiteTestCases(projectId, suiteId)
  }

  /**
   * Gets a specific test case by ID
   * @param caseId Test case ID
   * @returns Test case
   */
  async getTestCase(caseId: number): Promise<TestCase> {
    return this.testCaseRetriever.getTestCase(caseId)
  }
}

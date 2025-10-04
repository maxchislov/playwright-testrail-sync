/**
 * Test case creator
 * Handles test case creation in TestRail
 */

import { TestRailApiClient } from "../api/testrail-client"
import { TestRailLogger } from "../logging/core"
import { TestCase, TestInfo } from "./test-case-manager"
import { SectionManager } from "./section-manager"

export class TestCaseCreator {
  constructor(
    private apiClient: TestRailApiClient,
    private logger: TestRailLogger,
    private sectionManager: SectionManager
  ) {}

  /**
   * Creates a new test case in TestRail
   * @param projectId TestRail project ID
   * @param suiteId Test suite ID
   * @param test Test information
   * @param folderName Optional folder name for section creation
   * @returns Created test case ID
   */
  async createTestCase(
    projectId: number,
    suiteId: number,
    test: TestInfo,
    folderName?: string
  ): Promise<number> {
    // Get the first available section for this suite
    const sectionId = await this.sectionManager.getFirstSectionId(
      projectId,
      suiteId,
      folderName
    )

    const testCaseData = {
      title: test.name,
      template_id: 1, // Standard template
      type_id: 3, // Automated
      priority_id: 2, // Medium priority by default
      estimate: "5m",
      section_id: sectionId,
      // Add custom fields if provided
      ...(test.customFields || {}),
    }

    try {
      const testCase = (await this.apiClient.post(
        `/add_case/${sectionId}`,
        testCaseData
      )) as TestCase

      return testCase.id
    } catch (error: unknown) {
      let errorMessage: string
      if (error instanceof Error) {
        errorMessage = error.message
      } else if (error && typeof error === "object") {
        const apiError = error as { message?: string; error?: string }
        errorMessage =
          apiError.message || apiError.error || JSON.stringify(error)
      } else {
        errorMessage = String(error)
      }

      this.logger.error(`Failed to create Test Case: ${errorMessage}`)
      throw new Error(`Failed to create Test Case: ${errorMessage}`)
    }
  }
}

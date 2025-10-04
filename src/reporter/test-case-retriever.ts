/**
 * Test case retriever
 * Handles retrieving existing test cases from TestRail
 */

import { TestRailApiClient } from "../api/testrail-client"
import { TestRailLogger } from "../logging/core"
import { TestCase } from "./test-case-manager"

export class TestCaseRetriever {
  constructor(
    private apiClient: TestRailApiClient,
    private logger: TestRailLogger
  ) {}

  /**
   * Gets existing test cases for a suite
   * @param projectId TestRail project ID
   * @param suiteId Test suite ID
   * @returns Array of existing test cases
   */
  async getExistingTestCases(
    projectId: number,
    suiteId: number
  ): Promise<TestCase[]> {
    try {
      const response = await this.apiClient.get(
        `/get_cases/${projectId}&suite_id=${suiteId}`
      )

      // Handle different response formats
      if (Array.isArray(response)) {
        return response as TestCase[]
      } else if (
        response &&
        typeof response === "object" &&
        "cases" in response
      ) {
        return (response as { cases: TestCase[] }).cases || []
      } else {
        this.logger.warn(
          `Unexpected response format from get_cases: ${typeof response}`
        )
        return []
      }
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
      this.logger.warn(`Failed to get existing test cases: ${errorMessage}`)
      return []
    }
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
    try {
      const response = await this.apiClient.get(
        `/get_cases/${projectId}&suite_id=${suiteId}`
      )

      // Handle different response formats
      if (Array.isArray(response)) {
        return response as TestCase[]
      } else if (
        response &&
        typeof response === "object" &&
        "cases" in response
      ) {
        return (response as { cases: TestCase[] }).cases || []
      } else {
        this.logger.warn(
          `Unexpected response format from get_cases: ${typeof response}`
        )
        return []
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : String(error)
      this.logger.error(`Failed to get suite test cases: ${errorMessage}`)
      throw error
    }
  }

  /**
   * Gets a specific test case by ID
   * @param caseId Test case ID
   * @returns Test case
   */
  async getTestCase(caseId: number): Promise<TestCase> {
    try {
      return (await this.apiClient.get(`/get_case/${caseId}`)) as TestCase
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : String(error)
      this.logger.error(`Failed to get test case ${caseId}: ${errorMessage}`)
      throw error
    }
  }
}


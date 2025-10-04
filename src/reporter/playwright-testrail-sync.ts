/**
 * TestRail Integration for Playwright
 * Comprehensive reporter with advanced features and error handling
 */

import {
  Reporter,
  TestCase,
  TestResult,
  Suite,
} from "@playwright/test/reporter"
import {
  PlaywrightTestRailSyncOptions,
  TestRailResultData,
  ReporterState,
} from "../types"
import { TestRailApiClient } from "../api"
import { TestRailLogger } from "../logging"
// Import modular components
import { mergeWithDefaults, initializeState } from "./config"
import {
  handleTestBegin,
  handleTestEnd,
  handleReporterError,
} from "./lifecycle"
import { processTestEnd } from "./lifecycle/test-processing"
import { uploadAttachmentsToResults } from "./attachments"
import { uploadResultsToTestRail, getTestResultForCase } from "./integration"
import { uploadAttachmentsToResult } from "./attachments/attachment-uploader"

/**
 * TestRail Integration implementation
 */
export class PlaywrightTestRailSync implements Reporter {
  private options: PlaywrightTestRailSyncOptions
  private logger: TestRailLogger
  private apiClient: TestRailApiClient
  private state: ReporterState
  private testResults: TestRailResultData[] = []
  private testAttachments: Array<{ caseId: number; result: TestResult }> = []
  private pendingTestEndPromises: Promise<void>[] = []

  constructor(options: PlaywrightTestRailSyncOptions) {
    this.options = mergeWithDefaults(options)
    this.logger = new TestRailLogger(
      "Playwright-TestRail-Sync",
      this.options.logging
    )
    this.state = initializeState(this.options)
    this.apiClient = new TestRailApiClient(this.options.testRail, this.logger)
  }

  /**
   * Called when test execution begins
   */
  async onBegin(config: any, suite: Suite): Promise<void> {
    // Extract all tests from the suite
    const allTests: TestCase[] = []
    this.extractTestsFromSuite(suite, allTests)

    await handleTestBegin(
      this.options,
      this.state,
      this.apiClient,
      this.logger,
      allTests
    )
  }

  /**
   * Recursively extracts all tests from a suite
   */
  private extractTestsFromSuite(suite: Suite, tests: TestCase[]): void {
    // Add tests from current suite
    tests.push(...suite.tests)

    // Recursively process child suites
    for (const childSuite of suite.suites) {
      this.extractTestsFromSuite(childSuite, tests)
    }
  }

  /**
   * Called when a test ends
   */
  async onTestEnd(test: TestCase, result: TestResult): Promise<void> {
    // Wait for test case mapping to be available before processing test end
    if (!this.state.testCaseMapping || this.state.testCaseMapping.size === 0) {
      // Wait up to 10 seconds for mapping to be available
      let attempts = 0
      const maxAttempts = 20
      while (
        (!this.state.testCaseMapping ||
          this.state.testCaseMapping.size === 0) &&
        attempts < maxAttempts
      ) {
        await new Promise(resolve => setTimeout(resolve, 500))
        attempts++
      }
    }

    // Process test end asynchronously and track the promise
    const testEndPromise = this.processTestEnd(test, result).catch(error => {
      const errorMessage =
        error instanceof Error ? error.message : String(error)
      this.logger.error(`Error in processTestEnd: ${errorMessage}`)
    })
    this.pendingTestEndPromises.push(testEndPromise)
  }

  private async processTestEnd(
    test: TestCase,
    result: TestResult
  ): Promise<void> {
    await processTestEnd(
      test,
      result,
      this.options,
      this.apiClient,
      this.logger,
      this.testResults,
      this.testAttachments,
      this.state
    )
  }

  /**
   * Called when test execution ends
   */
  async onEnd(): Promise<void> {
    // Wait for all pending test end operations to complete
    if (this.pendingTestEndPromises.length > 0) {
      await Promise.all(this.pendingTestEndPromises)
      this.pendingTestEndPromises = []
    }

    await handleTestEnd(
      this.state,
      this.testResults,
      this.testAttachments,
      this.apiClient,
      this.logger,
      () => this.uploadResultsToTestRail(),
      () => this.uploadAttachmentsToResults()
    )
  }

  /**
   * Called when an error occurs
   */
  onError(error: any): void {
    handleReporterError(error, this.state, this.logger)
  }

  /**
   * Upload results to TestRail
   */
  private async uploadResultsToTestRail(): Promise<void> {
    await uploadResultsToTestRail(
      this.state.runId,
      this.testResults,
      this.options,
      this.apiClient,
      this.logger,
      this.state
    )
  }

  /**
   * Upload attachments to test results
   */
  private async uploadAttachmentsToResults(): Promise<void> {
    await uploadAttachmentsToResults(
      this.testAttachments,
      this.state,
      this.options,
      this.apiClient,
      this.logger,
      (caseId: number) =>
        getTestResultForCase(
          caseId,
          this.state.runId,
          this.apiClient,
          this.logger
        ),
      (resultId: number, result: TestResult) =>
        uploadAttachmentsToResult(
          resultId,
          result,
          this.options,
          this.apiClient,
          this.logger
        )
    )
  }
}

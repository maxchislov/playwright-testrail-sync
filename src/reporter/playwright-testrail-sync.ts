/**
 * Modern TestRail Reporter for Playwright
 * Comprehensive reporter with advanced features and error handling
 */

import { Reporter, TestCase, TestResult } from "@playwright/test/reporter";
import {
  PlaywrightTestRailSyncOptions,
  TestRailResultData,
  ReporterState,
} from "../testrail-types";
import { TestRailApiClient } from "../testrail-api-client";
import { TestRailLogger } from "../testrail-logger";
// Import modular components
import { mergeWithDefaults, initializeState } from "./config";
import {
  handleTestBegin,
  handleTestEnd,
  handleReporterError,
} from "./lifecycle";
import { processTestEnd } from "./lifecycle/test-processing";
import { uploadAttachmentsToResults } from "./attachments";
import { uploadResultsToTestRail, getTestResultForCase } from "./integration";
import { uploadAttachmentsToResult } from "./attachments/attachment-uploader";

/**
 * Modern TestRail Reporter implementation
 */
export class PlaywrightTestRailSync implements Reporter {
  private options: PlaywrightTestRailSyncOptions;
  private logger: TestRailLogger;
  private apiClient: TestRailApiClient;
  private state: ReporterState;
  private testResults: TestRailResultData[] = [];
  private testAttachments: Array<{ caseId: number; result: TestResult }> = [];
  private pendingTestEndPromises: Promise<void>[] = [];

  constructor(options: PlaywrightTestRailSyncOptions) {
    this.options = mergeWithDefaults(options);
    this.logger = new TestRailLogger(
      "Playwright-TestRail-Sync",
      this.options.logging
    );
    this.state = initializeState(this.options);
    this.apiClient = new TestRailApiClient(this.options.testRail, this.logger);
  }

  /**
   * Called when test execution begins
   */
  async onBegin(): Promise<void> {
    await handleTestBegin(
      this.options,
      this.state,
      this.apiClient,
      this.logger
    );
  }

  /**
   * Called when a test ends
   */
  onTestEnd(test: TestCase, result: TestResult): void {
    // Process test end asynchronously and track the promise
    const testEndPromise = this.processTestEnd(test, result).catch(error => {
      this.logger.error("Error in processTestEnd", error);
    });
    this.pendingTestEndPromises.push(testEndPromise);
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
    );
  }

  /**
   * Called when test execution ends
   */
  async onEnd(): Promise<void> {
    // Wait for all pending test end operations to complete
    if (this.pendingTestEndPromises.length > 0) {
      await Promise.all(this.pendingTestEndPromises);
      this.pendingTestEndPromises = [];
    }

    await handleTestEnd(
      this.state,
      this.testResults,
      this.testAttachments,
      this.apiClient,
      this.logger,
      () => this.uploadResultsToTestRail(),
      () => this.uploadAttachmentsToResults()
    );
  }

  /**
   * Called when an error occurs
   */
  onError(error: any): void {
    handleReporterError(error, this.state, this.logger);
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
    );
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
    );
  }
}

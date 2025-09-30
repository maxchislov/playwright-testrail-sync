/**
 * Modern TestRail Reporter for Playwright
 * Comprehensive reporter with advanced features and error handling
 */

import { Reporter, TestCase, TestResult } from "@playwright/test/reporter";
import {
  PlaywrightTestRailSyncOptions,
  TestRailResultData,
  ReporterState,
} from "./testrail-types";
import { TestRailApiClient } from "./testrail-api-client";
import { TestRailLogger } from "./testrail-logger";
import {
  extractTestCaseIds,
  mapPlaywrightStatusToTestRail,
  generateTestComment,
  validateTestRailConfig,
  sanitizeForTestRail,
  validateAttachmentFile,
} from "./testrail-utils";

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
    this.options = this.mergeWithDefaults(options);
    this.logger = new TestRailLogger(
      "PlaywrightTestRailSync",
      this.options.logging
    );
    this.state = this.initializeState();
    this.apiClient = new TestRailApiClient(this.options.testRail, this.logger);
  }

  /**
   * Merge options with defaults
   */
  private mergeWithDefaults(
    options: PlaywrightTestRailSyncOptions
  ): PlaywrightTestRailSyncOptions {
    return {
      testRail: options.testRail,
      logging: {
        level: "info",
        console: true,
        file: false,
        verbose: false,
        ...options.logging,
      },
      attachments: {
        enabled: true,
        maxSize: 10,
        allowedTypes: [
          "png",
          "jpg",
          "jpeg",
          "gif",
          "txt",
          "log",
          "webm",
          "mp4",
          "avi",
          "mov",
        ],
        screenshotOnFailure: true,
        ...options.attachments,
      },
      retry: {
        enabled: true,
        maxAttempts: 3,
        delay: 1000,
        ...options.retry,
      },
      validation: {
        strictMode: true,
        validateCaseIds: true,
        validateRunId: true,
        ...options.validation,
      },
    };
  }

  /**
   * Initialize reporter state
   */
  private initializeState(): ReporterState {
    return {
      config: this.options,
      startTime: Date.now(),
      totalTests: 0,
      passedTests: 0,
      failedTests: 0,
      skippedTests: 0,
      results: [],
      errors: [],
    };
  }

  /**
   * Called when test execution begins
   */
  async onBegin(): Promise<void> {
    this.logger.info("Test execution started");

    // Validate configuration
    const validation = validateTestRailConfig(this.options.testRail);
    this.logger.logConfigValidation(validation.isValid, validation.errors);

    if (!validation.isValid && this.options.validation?.strictMode) {
      console.error(
        `\n TestRail Configuration Error: ${validation.errors.join(", ")}`
      );
      console.error(
        `   Please check your environment variables and try again.\n`
      );
      process.exit(1);
    }

    // Validate TestRail connection
    const isConnected = await this.apiClient.validateConnection();
    if (!isConnected) {
      const error = "Failed to connect to TestRail API";
      this.logger.error(error);
      if (this.options.validation?.strictMode) {
        throw new Error(error);
      }
    }

    // Create or use existing TestRail run
    if (this.options.testRail.runId) {
      this.logger.info(
        `Using existing TestRail runId: ${this.options.testRail.runId}`
      );
      this.state.runId = this.options.testRail.runId;

      if (this.options.validation?.validateRunId) {
        try {
          await this.apiClient.getRun(this.options.testRail.runId);
        } catch (error: any) {
          this.logger.verboseApiCall("Invalid TestRail run ID", error);
          this.logger.error(
            `Failed to get TestRail runId: ${this.options.testRail.runId}, please check if it's still exists`
          );
          if (this.options.validation.strictMode) {
            console.error(
              `\n TestRail Error: Run ID ${this.options.testRail.runId} does not exist or is not accessible.`
            );
            console.error(
              `   Please check if the run ID is correct and still exists in TestRail.`
            );
            process.exit(1);
          }
        }
      }
    } else {
      try {
        const run = await this.apiClient.createRun(this.options.testRail);
        this.state.runId = run.id;
        this.logger.info(`Creating new Test Run: ${run.id}`);
      } catch (error: any) {
        this.logger.verboseApiCall("Failed to create TestRail run", error);
        if (this.options.validation?.strictMode) {
          console.error(`\n TestRail Error: ${error.message}`);
          console.error(
            `   Please check your TestRail configuration and try again.\n`
          );
          process.exit(1);
        }
      }
    }
  }

  /**
   * Called when a test ends
   */
  async onTestEnd(test: TestCase, result: TestResult): Promise<void> {
    const testEndPromise = this.processTestEnd(test, result);
    this.pendingTestEndPromises.push(testEndPromise);
    return testEndPromise;
  }

  private async processTestEnd(
    test: TestCase,
    result: TestResult
  ): Promise<void> {
    try {
      this.state.totalTests++;

      // Update counters
      switch (result.status) {
        case "passed":
          this.state.passedTests++;
          break;
        case "failed":
          this.state.failedTests++;
          break;
        case "skipped":
          this.state.skippedTests++;
          break;
      }

      // Extract TestRail case IDs from test title
      const extractedIds = extractTestCaseIds(test.title);

      if (extractedIds.ids.length === 0) {
        this.logger.warn(
          `No TestRail case ID for test "${test.title}" - results for this test will not be uploaded`
        );
        return;
      }

      if (!extractedIds.valid) {
        this.logger.warn(
          `Invalid TestRail case ID for test "${test.title}" - results for this test will not be uploaded`
        );
        return;
      }

      // Skip processing for skipped tests - let them remain "Untested" in TestRail
      if (result.status === "skipped") {
        this.logger.info(`Test skipped: ${test.title}`);
        return;
      }

      // Log test execution for tests that will be processed
      this.logger.logTestExecution(test.title, result.status);

      // Process each case ID
      for (const caseId of extractedIds.ids) {
        try {
          // Validate that the case exists in TestRail
          try {
            await this.apiClient.getCase(caseId);
          } catch (error: any) {
            // Check if it's the specific "invalid test case" error
            // The error is transformed by handleApiError, so we need to check the error property
            const errorMessage =
              error.error || error.response?.data?.error || error.message || "";
            if (errorMessage.includes("not a valid test case")) {
              this.logger.warn(
                `TestRail case ID ${caseId} not found in TestRail for test "${test.title}" - results for this test will not be uploaded`
              );
              continue;
            }
            // For other errors, still log but don't exclude
            this.logger.warn(
              `TestRail case validation failed for test "${test.title}"`
            );
            continue;
          }

          const testRailStatus = mapPlaywrightStatusToTestRail(result.status);
          const comment = this.generateTestComment(test, result);

          const resultData: TestRailResultData = {
            case_id: caseId,
            status_id: testRailStatus,
            comment: sanitizeForTestRail(comment),
            elapsed: this.formatElapsedTime(result.duration),
          };

          this.testResults.push(resultData);
          this.logger.debug("Test result prepared for TestRail", {
            caseId,
            status: testRailStatus,
            comment: comment.substring(0, 100) + "...",
          });

          // Store attachments for later upload to test results
          if (this.options.attachments?.enabled && result.status === "failed") {
            this.storeTestAttachments(caseId, result);
          }
        } catch (error: any) {
          this.logger.error("Error processing test result", {
            test: test.title,
            caseId,
            error: error.message,
          });
          const errorMessage = error.message || error.error || "Unknown error";
          this.state.errors.push(
            `Error processing test ${test.title}: ${errorMessage}`
          );
        }
      }
    } catch (error: any) {
      this.logger.error(`Error in onTestEnd for test "${test.title}":`, error);
      const errorMessage = error.message || error.error || "Unknown error";
      this.state.errors.push(
        `Error processing test ${test.title}: ${errorMessage}`
      );
    }
  }

  /**
   * Called when test execution ends
   */
  async onEnd(): Promise<void> {
    this.state.endTime = Date.now();

    // Wait for all pending onTestEnd operations to complete
    if (this.pendingTestEndPromises.length > 0) {
      await Promise.all(this.pendingTestEndPromises);
      this.pendingTestEndPromises = [];
    }

    // Upload results to TestRail
    if (this.state.runId && this.testResults.length > 0) {
      await this.uploadResultsToTestRail();

      // Upload attachments to test results after results are uploaded
      if (this.testAttachments.length > 0) {
        // Add a small delay to ensure TestRail has processed the results
        await new Promise(resolve => setTimeout(resolve, 2000));
        await this.uploadAttachmentsToResults();
      }
    } else {
      this.logger.warn("No results to upload to TestRail", {
        runId: this.state.runId,
        resultCount: this.testResults.length,
      });
    }

    // Log final summary
    this.logFinalSummary();
  }

  /**
   * Called when an error occurs
   */
  onError(error: any): void {
    this.logger.error("Reporter error", error);
    this.state.errors.push(error.message || "Unknown error");
  }

  /**
   * Generate test comment
   */
  private generateTestComment(test: TestCase, result: TestResult): string {
    // Handle skipped tests with a clear comment
    if (result.status === "skipped") {
      return "**TEST STATUS:** Skipped | **REASON:** Test was skipped during execution | **STATUS:** Blocked in TestRail";
    }

    const comment = generateTestComment(
      result,
      true, // include duration
      true // include error
    );

    // Only add metadata for failed tests
    if (result.status === "failed") {
      const metadata = [
        `**TEST:** ${test.title}`,
        `**LOCATION:** ${test.location.file} Line ${test.location.line}, Column ${test.location.column}`,
      ];
      return `${comment} | **METADATA:** ${metadata.join(" | ")}`;
    }

    return comment;
  }

  /**
   * Store test attachments for later upload to test results
   */
  private storeTestAttachments(caseId: number, result: TestResult): void {
    this.testAttachments.push({ caseId, result });
    this.logger.debug("Stored attachments for later upload", {
      caseId,
      attachmentCount: result.attachments?.length || 0,
    });
  }

  /**
   * Handle test attachments
   */
  private async handleTestAttachments(
    caseId: number,
    result: TestResult
  ): Promise<void> {
    if (!result.attachments || result.attachments.length === 0) {
      return;
    }

    for (const attachment of result.attachments) {
      try {
        // Check if attachment is a screenshot or log file
        const isRelevant = this.isRelevantAttachment(attachment);
        if (!isRelevant) {
          continue;
        }

        const filePath = attachment.path || attachment.name;
        if (!filePath) {
          continue;
        }

        // Validate attachment file
        const validation = await validateAttachmentFile(
          filePath,
          this.options.attachments?.maxSize,
          this.options.attachments?.allowedTypes || [
            "png",
            "jpg",
            "jpeg",
            "gif",
            "txt",
            "log",
            "webm",
            "mp4",
            "avi",
            "mov",
          ]
        );

        if (!validation.isValid) {
          this.logger.warn("Attachment validation failed", {
            filePath,
            errors: validation.errors,
          });
          continue;
        }

        // Upload attachment
        await this.uploadAttachment(caseId, filePath, attachment.name);
      } catch (error: any) {
        this.logger.error("Error handling attachment", {
          caseId,
          attachment: attachment.name,
          error: error.message,
        });
      }
    }
  }

  /**
   * Check if attachment is relevant for TestRail
   * Focus on screenshots and logs for better TestRail viewing experience
   */
  private isRelevantAttachment(attachment: any): boolean {
    const name = attachment.name?.toLowerCase() || "";
    const path = attachment.path?.toLowerCase() || "";

    // Always include screenshots and logs
    const isScreenshotOrLog =
      name.includes("screenshot") ||
      name.includes("trace") ||
      name.includes("log") ||
      path.includes("screenshot") ||
      path.includes("trace") ||
      path.includes("log");

    // Include videos only if explicitly enabled
    const isVideo = name.includes("video") || path.includes("video");

    if (isVideo && this.options.attachments?.uploadVideos) {
      return true;
    }

    return isScreenshotOrLog;
  }

  /**
   * Upload attachment to TestRail
   */
  private async uploadAttachment(
    caseId: number,
    filePath: string,
    fileName?: string
  ): Promise<void> {
    try {
      this.logger.verboseAttachment("Attachment Uploading attachment", {
        caseId,
        filePath,
      });

      if (this.options.retry?.enabled) {
        await this.apiClient.retryApiCall(
          () => this.apiClient.addAttachmentToCase(caseId, filePath, fileName),
          this.options.retry.maxAttempts
        );
      } else {
        await this.apiClient.addAttachmentToCase(caseId, filePath, fileName);
      }

      this.logger.verboseAttachment("Attachment uploaded successfully", {
        caseId,
        filePath,
      });
    } catch (error: any) {
      this.logger.error("Failed to upload attachment", {
        caseId,
        filePath,
        error: error.message,
      });
    }
  }

  /**
   * Upload attachments to test results
   */
  private async uploadAttachmentsToResults(): Promise<void> {
    this.logger.verboseAttachment("Uploading attachments to test results", {
      attachmentCount: this.testAttachments.length,
    });

    for (const { caseId, result } of this.testAttachments) {
      try {
        // Get the test result ID for this case
        const testResult = await this.getTestResultForCase(caseId);
        if (testResult) {
          await this.uploadAttachmentsToResult(testResult.id, result);
        } else {
          this.logger.verbose("No test result found for case", {
            caseId,
          });
        }
      } catch (error: any) {
        this.logger.error("Failed to upload attachments for case", {
          caseId,
          error: error.message,
        });
      }
    }
  }

  /**
   * Get test result ID for a specific case
   */
  private async getTestResultForCase(caseId: number): Promise<any> {
    try {
      this.logger.debug("Getting test result for case", {
        caseId,
        runId: this.state.runId,
      });
      const results = await this.apiClient.get(
        `/get_results_for_case/${this.state.runId}/${caseId}`
      );
      this.logger.debug("TestRail API response", { caseId, results });

      // TestRail returns results in a nested structure: { results: [...] }
      const actualResults = (results as any)?.results || results;

      if (
        actualResults &&
        Array.isArray(actualResults) &&
        actualResults.length > 0
      ) {
        this.logger.debug("Found test result", {
          caseId,
          resultId: actualResults[0].id,
        });
        return actualResults[0];
      } else {
        this.logger.verbose("No test results found for case", {
          caseId,
          results,
        });
        return null;
      }
    } catch (error: any) {
      this.logger.error("Failed to get test result for case", {
        caseId,
        runId: this.state.runId,
        error: error.message,
      });
      return null;
    }
  }

  /**
   * Upload attachments to a specific test result
   */
  private async uploadAttachmentsToResult(
    resultId: number,
    result: TestResult
  ): Promise<void> {
    if (!result.attachments || result.attachments.length === 0) {
      return;
    }

    for (const attachment of result.attachments) {
      try {
        const isRelevant = this.isRelevantAttachment(attachment);
        if (!isRelevant) {
          continue;
        }

        const filePath = attachment.path || attachment.name;
        if (!filePath) {
          continue;
        }

        // Validate attachment file
        const validation = await validateAttachmentFile(
          filePath,
          this.options.attachments?.maxSize,
          this.options.attachments?.allowedTypes || [
            "png",
            "jpg",
            "jpeg",
            "gif",
            "txt",
            "log",
            "webm",
            "mp4",
            "avi",
            "mov",
          ]
        );

        if (!validation.isValid) {
          this.logger.warn("Attachment validation failed", {
            filePath,
            errors: validation.errors,
          });
          continue;
        }

        // Upload attachment to test result
        await this.uploadAttachmentToResult(
          resultId,
          filePath,
          attachment.name
        );
      } catch (error: any) {
        this.logger.error("Error handling attachment for result", {
          resultId,
          attachment: attachment.name,
          error: error.message,
        });
      }
    }
  }

  /**
   * Upload attachment to a test result
   */
  private async uploadAttachmentToResult(
    resultId: number,
    filePath: string,
    fileName?: string
  ): Promise<void> {
    try {
      this.logger.verboseAttachment(
        "Attachment Uploading attachment to result",
        { resultId, filePath }
      );

      if (this.options.retry?.enabled) {
        await this.apiClient.retryApiCall(
          () =>
            this.apiClient.addAttachmentToResult(resultId, filePath, fileName),
          this.options.retry.maxAttempts
        );
      } else {
        await this.apiClient.addAttachmentToResult(
          resultId,
          filePath,
          fileName
        );
      }

      this.logger.verboseAttachment(
        "Attachment uploaded to result successfully",
        { resultId, filePath }
      );
    } catch (error: any) {
      this.logger.error("Failed to upload attachment to result", {
        resultId,
        filePath,
        error: error.message,
      });
    }
  }

  /**
   * Upload results to TestRail
   */
  private async uploadResultsToTestRail(): Promise<void> {
    if (!this.state.runId) {
      this.logger.error("No TestRail run ID available for uploading results");
      return;
    }

    try {
      this.logger.verboseApiCall("TestRail Uploading results to TestRail", {
        runId: this.state.runId,
        resultCount: this.testResults.length,
      });

      if (this.options.retry?.enabled) {
        await this.apiClient.retryApiCall(
          () =>
            this.apiClient.addResultsForCases(
              this.state.runId as number,
              this.testResults
            ),
          this.options.retry.maxAttempts
        );
      } else {
        await this.apiClient.addResultsForCases(
          this.state.runId as number,
          this.testResults
        );
      }

      this.logger.verboseApiCall("TestRail Results uploaded successfully", {
        runId: this.state.runId,
        resultCount: this.testResults.length,
        url: `${this.options.testRail.host}/index.php?/runs/view/${this.state.runId}`,
      });
    } catch (error: any) {
      this.logger.verboseApiCall("Failed to upload results to TestRail", error);
      const errorMessage =
        error.message ||
        error.error ||
        error.response?.data?.error ||
        "Unknown error";
      this.state.errors.push(`Failed to upload results: ${errorMessage}`);
    }
  }

  /**
   * Format elapsed time for TestRail
   * TestRail expects elapsed time in seconds as a string
   */
  private formatElapsedTime(duration?: number): string {
    if (!duration) return "1";

    const totalSeconds = Math.floor(duration / 1000);
    // Ensure at least 1 second for very fast tests
    return Math.max(1, totalSeconds).toString();
  }

  /**
   * Log final summary
   */
  private logFinalSummary(): void {
    this.logger.info("TestRail sync completed");
    if (this.state.runId) {
      this.logger.info(
        `testRailUrl: ${this.options.testRail.host}/index.php?/runs/view/${this.state.runId}`
      );
    }

    if (this.state.errors.length > 0) {
      this.logger.warn("Errors encountered during test execution", {
        errorCount: this.state.errors.length,
        errors: this.state.errors,
      });
    }
  }
}

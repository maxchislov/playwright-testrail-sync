/**
 * Modern TestRail API Client
 * Provides comprehensive API integration with proper error handling and logging
 */

import axios, { AxiosInstance, AxiosRequestConfig } from "axios";
import FormData from "form-data";
import {
  TestRailConfig,
  TestRailRun,
  TestRailResult,
  TestRailResultData,
  TestRailAttachment,
  TestRailCase,
  TestRailApiError,
  HttpClient,
} from "./testrail-types";
import { TestRailLogger } from "./testrail-logger";
import { retryWithBackoff } from "./testrail-utils";

/**
 * Modern TestRail API client implementation
 */
export class TestRailApiClient implements HttpClient {
  private axios: AxiosInstance;
  private config: TestRailConfig;
  private logger: TestRailLogger;

  constructor(config: TestRailConfig, logger: TestRailLogger) {
    this.config = config;
    this.logger = logger;
    this.axios = this.createAxiosInstance();
  }

  private createAxiosInstance(): AxiosInstance {
    const instance = axios.create({
      baseURL: `${this.config.host}/index.php?/api/v2`,
      timeout: 30000, // 30 seconds
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "PlaywrightTestRailSync/1.0.0",
      },
      auth: {
        username: this.config.username,
        password: this.config.password,
      },
    });

    // Request interceptor for logging
    instance.interceptors.request.use(
      config => {
        this.logger.logApiRequest(
          config.method?.toUpperCase() || "UNKNOWN",
          config.url || "",
          config.headers as Record<string, string>,
          config.data
        );
        return config;
      },
      error => {
        this.logger.error("Request interceptor error", error);
        return Promise.reject(error);
      }
    );

    // Response interceptor for logging
    instance.interceptors.response.use(
      response => {
        this.logger.logApiResponse(
          response.status,
          response.statusText,
          response.data,
          (response.config as any).metadata?.duration
        );

        // Additional logging for attachment uploads
        if (response.config.url?.includes("add_attachment_to_result")) {
          this.logger.verboseApiCall("TestRail attachment upload response", {
            status: response.status,
            statusText: response.statusText,
            url: response.config.url,
            data: response.data,
          });
        }

        return response;
      },
      error => {
        // Don't log internal API errors - they're handled by the caller
        return Promise.reject(this.handleApiError(error));
      }
    );

    return instance;
  }

  private handleApiError(error: any): TestRailApiError {
    if (error.response) {
      return {
        error: error.response.data?.error || "API Error",
        details: error.response.data?.details || error.response.statusText,
        status: error.response.status,
        response: error.response.data,
      };
    } else if (error.request) {
      return {
        error: "Network Error",
        details: "No response received from TestRail API",
        status: 0,
        response: error.request,
      };
    } else {
      return {
        error: "Request Error",
        details: error.message,
        status: 0,
        response: null,
      };
    }
  }

  async get<T>(url: string, headers?: Record<string, string>): Promise<T> {
    const config: AxiosRequestConfig = {
      method: "GET",
      url,
      headers: { ...headers },
    };

    const response = await this.axios.request<T>(config);
    return response.data;
  }

  async post<T>(
    url: string,
    data: any,
    headers?: Record<string, string>
  ): Promise<T> {
    const config: AxiosRequestConfig = {
      method: "POST",
      url,
      data,
      headers: { ...headers },
    };

    const response = await this.axios.request<T>(config);
    return response.data;
  }

  async postFormData<T>(
    url: string,
    formData: any,
    headers?: Record<string, string>
  ): Promise<T> {
    const config: AxiosRequestConfig = {
      method: "POST",
      url,
      data: formData,
      headers: {
        ...formData.getHeaders(),
        ...headers,
      },
    };

    const response = await this.axios.request<T>(config);
    return response.data;
  }

  /**
   * Create a new TestRail run
   */
  async createRun(config: TestRailConfig): Promise<TestRailRun> {
    this.logger.verboseApiCall("TestRail Creating run", {
      projectId: config.projectId,
      suiteId: config.suiteId,
      name: config.runName,
    });

    const runData = {
      name:
        config.runName || `Playwright Test Run - ${new Date().toISOString()}`,
      description: "Automated test run created by Modern TestRail Reporter",
      suite_id: config.suiteId,
      include_all: config.includeAll !== false,
      case_ids: config.caseIds,
      milestone_id: config.milestoneId,
      assignedto_id: config.assignedToId,
      refs: config.refs,
    };

    try {
      const run = await this.post<TestRailRun>(
        `/add_run/${config.projectId}`,
        runData
      );
      this.logger.verboseApiCall("TestRail Run created successfully", {
        runId: run.id,
        name: run.name,
        url: `${this.config.host}/index.php?/runs/view/${run.id}`,
      });
      return run;
    } catch (error: any) {
      this.logger.verboseApiCall("Failed to create TestRail run", error);

      // Provide more specific error messages for common issues
      const errorMessage =
        error.message || error.error || error.response?.data?.error || "";
      if (errorMessage.includes("suite") || errorMessage.includes("Suite")) {
        throw new Error(
          `Invalid TestRail suite ID: ${config.suiteId}. Please check if the suite exists in your TestRail project.`
        );
      } else if (
        errorMessage.includes("project") ||
        errorMessage.includes("Project")
      ) {
        throw new Error(
          `Invalid TestRail project ID: ${config.projectId}. Please check if the project exists in your TestRail instance.`
        );
      }

      throw error;
    }
  }

  /**
   * Get an existing TestRail run
   */
  async getRun(runId: number): Promise<TestRailRun> {
    this.logger.verboseApiCall("TestRail Getting run", { runId });

    try {
      const run = await this.get<TestRailRun>(`/get_run/${runId}`);
      this.logger.verboseApiCall("TestRail Run retrieved successfully", {
        runId: run.id,
        name: run.name,
        status: run.is_completed ? "completed" : "active",
      });
      return run;
    } catch (error: any) {
      this.logger.verboseApiCall("Failed to get TestRail run", error);
      throw error;
    }
  }

  /**
   * Add test results for multiple cases
   */
  async addResultsForCases(
    runId: number,
    results: TestRailResultData[]
  ): Promise<TestRailResult[]> {
    this.logger.verboseApiCall("TestRail Adding results for cases", {
      runId,
      resultCount: results.length,
    });

    try {
      const response = await this.post<TestRailResult[]>(
        `/add_results_for_cases/${runId}`,
        {
          results,
        }
      );

      this.logger.verboseApiCall("TestRail Results added successfully", {
        runId,
        resultCount: response.length,
      });

      return response;
    } catch (error: any) {
      this.logger.verboseApiCall("Failed to add results for cases", error);
      throw error;
    }
  }

  /**
   * Add attachment to a test result
   */
  async addAttachmentToResult(
    resultId: number,
    filePath: string,
    fileName?: string
  ): Promise<TestRailAttachment> {
    this.logger.verboseAttachment("Attachment Adding to result", {
      resultId,
      filePath,
    });

    try {
      const fs = await import("fs/promises");
      const fileBuffer = await fs.readFile(filePath);

      const formData = new FormData();

      // Generate proper filename with extension
      let finalFileName = fileName;
      if (!finalFileName) {
        const pathParts = filePath.split("/");
        const originalName = pathParts[pathParts.length - 1] || "attachment";
        const extension = filePath.split(".").pop();
        finalFileName = originalName.includes(".")
          ? originalName
          : `${originalName}.${extension}`;
      } else if (!finalFileName.includes(".")) {
        // If fileName is provided but has no extension, add it from filePath
        const extension = filePath.split(".").pop();
        finalFileName = `${finalFileName}.${extension}`;
      }

      formData.append("attachment", fileBuffer, {
        filename: finalFileName || "attachment",
        contentType: this.getContentType(filePath),
      });

      this.logger.verboseApiCall("Making POST request to TestRail", {
        url: `/add_attachment_to_result/${resultId}`,
        resultId,
        filePath,
        fileName: finalFileName,
        fileSize: fileBuffer.length,
      });

      const attachment = await this.postFormData<TestRailAttachment>(
        `/add_attachment_to_result/${resultId}`,
        formData
      );

      this.logger.verboseApiCall("TestRail POST response received", {
        resultId,
        attachmentId: attachment.id,
        status: "success",
      });

      this.logger.verboseAttachment("Attachment Added to result successfully", {
        attachmentId: attachment.id,
        resultId,
        filePath,
        size: `${(fileBuffer.length / 1024 / 1024).toFixed(2)}MB`,
      });

      return attachment;
    } catch (error: any) {
      this.logger.error("Failed to add attachment to result", error);
      throw error;
    }
  }

  /**
   * Add attachment to a test case
   */
  async addAttachmentToCase(
    caseId: number,
    filePath: string,
    fileName?: string
  ): Promise<TestRailAttachment> {
    this.logger.verboseAttachment("Attachment Adding to case", {
      caseId,
      filePath,
    });

    try {
      const fs = await import("fs/promises");
      const fileBuffer = await fs.readFile(filePath);

      const formData = new FormData();

      // Generate proper filename with extension
      let finalFileName = fileName;
      if (!finalFileName) {
        const pathParts = filePath.split("/");
        const originalName = pathParts[pathParts.length - 1] || "attachment";
        const extension = filePath.split(".").pop();
        finalFileName = originalName.includes(".")
          ? originalName
          : `${originalName}.${extension}`;
      } else if (!finalFileName.includes(".")) {
        // If fileName is provided but has no extension, add it from filePath
        const extension = filePath.split(".").pop();
        finalFileName = `${finalFileName}.${extension}`;
      }

      formData.append("attachment", fileBuffer, {
        filename: finalFileName || "attachment",
        contentType: this.getContentType(filePath),
      });

      const attachment = await this.postFormData<TestRailAttachment>(
        `/add_attachment_to_case/${caseId}`,
        formData
      );

      this.logger.verboseAttachment("Attachment Added to case successfully", {
        attachmentId: attachment.id,
        caseId,
        filePath,
        size: `${(fileBuffer.length / 1024 / 1024).toFixed(2)}MB`,
      });

      return attachment;
    } catch (error: any) {
      this.logger.error("Failed to add attachment to case", error);
      throw error;
    }
  }

  /**
   * Get a test case
   */
  async getCase(caseId: number): Promise<TestRailCase> {
    this.logger.verboseApiCall("TestRail Getting case", { caseId });

    try {
      const testCase = await this.get<TestRailCase>(`/get_case/${caseId}`);
      this.logger.verboseApiCall("TestRail Case retrieved successfully", {
        caseId: testCase.id,
        title: testCase.title,
      });
      return testCase;
    } catch (error: any) {
      // Don't log internal API errors - they're handled by the caller
      throw error;
    }
  }

  /**
   * Validate connection to TestRail
   */
  async validateConnection(): Promise<boolean> {
    this.logger.verboseApiCall("TestRail Validating connection", {
      host: this.config.host,
      username: this.config.username,
    });

    try {
      // Try to get project info to validate connection
      await this.get(`/get_project/${this.config.projectId}`);
      this.logger.verboseApiCall(
        "TestRail Connection validated successfully",
        {}
      );
      return true;
    } catch (error: any) {
      this.logger.error("Connection validation failed", error);
      return false;
    }
  }

  /**
   * Get content type based on file extension
   */
  private getContentType(filePath: string): string {
    const extension = filePath.split(".").pop()?.toLowerCase();

    const contentTypes: Record<string, string> = {
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      gif: "image/gif",
      txt: "text/plain",
      log: "text/plain",
      json: "application/json",
      xml: "application/xml",
      pdf: "application/pdf",
    };

    return contentTypes[extension || ""] || "application/octet-stream";
  }

  /**
   * Retry API call with exponential backoff
   */
  async retryApiCall<T>(
    apiCall: () => Promise<T>,
    maxAttempts: number = 3
  ): Promise<T> {
    return retryWithBackoff(apiCall, maxAttempts, 1000, this.logger);
  }
}

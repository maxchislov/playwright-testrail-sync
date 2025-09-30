/**
 * Interface contracts
 * Dependency injection interfaces for better testability
 */

import {
  TestRailRun,
  TestRailResult,
  TestRailResultData,
  TestRailAttachment,
  TestRailCase,
} from "./testrail-api";
import { TestRailConfig } from "./config";

/**
 * Logger interface for dependency injection
 */
export interface Logger {
  error(message: string, ...args: any[]): void;
  warn(message: string, ...args: any[]): void;
  info(message: string, ...args: any[]): void;
  debug(message: string, ...args: any[]): void;
}

/**
 * TestRail API client interface
 */
export interface TestRailApiClient {
  createRun(config: TestRailConfig): Promise<TestRailRun>;
  getRun(runId: number): Promise<TestRailRun>;
  addResultsForCases(
    runId: number,
    results: TestRailResultData[]
  ): Promise<TestRailResult[]>;
  addAttachmentToResult(
    resultId: number,
    filePath: string,
    fileName?: string
  ): Promise<TestRailAttachment>;
  addAttachmentToCase(
    caseId: number,
    filePath: string,
    fileName?: string
  ): Promise<TestRailAttachment>;
  getCase(caseId: number): Promise<TestRailCase>;
  validateConnection(): Promise<boolean>;
}

/**
 * File system interface for dependency injection
 */
export interface FileSystem {
  exists(path: string): Promise<boolean>;
  readFile(path: string): Promise<Buffer>;
  getStats(path: string): Promise<{ size: number; isFile: boolean }>;
}

/**
 * HTTP client interface for dependency injection
 */
export interface HttpClient {
  get<T>(url: string, headers?: Record<string, string>): Promise<T>;
  post<T>(url: string, data: any, headers?: Record<string, string>): Promise<T>;
  postFormData<T>(
    url: string,
    formData: any,
    headers?: Record<string, string>
  ): Promise<T>;
}

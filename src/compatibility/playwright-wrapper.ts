/**
 * Playwright compatibility wrapper
 * Provides a Playwright-compatible interface for the TestRail reporter
 */

import { TestCase, TestResult } from "@playwright/test/reporter"
import { PlaywrightTestRailSync } from "../reporter/playwright-testrail-sync"
import {
  createReporterFromEnvironment,
  createReporterWithEnvOverride,
} from "../factory"
import { PlaywrightTestRailSyncOptions } from "../types"

/**
 * Playwright-compatible reporter class
 * This is the main export that Playwright expects
 */
export class TestRailReporter {
  private reporter: PlaywrightTestRailSync

  constructor(options?: PlaywrightTestRailSyncOptions) {
    if (options) {
      this.reporter = createReporterWithEnvOverride(options)
    } else {
      this.reporter = createReporterFromEnvironment()
    }
  }

  // Delegate all Playwright reporter methods to the TestRail reporter
  async onBegin(): Promise<void> {
    return this.reporter.onBegin()
  }

  async onTestEnd(test: TestCase, result: TestResult): Promise<void> {
    return this.reporter.onTestEnd(test, result)
  }

  async onEnd(): Promise<void> {
    return this.reporter.onEnd()
  }

  onError(error: Error): void {
    return this.reporter.onError(error)
  }
}

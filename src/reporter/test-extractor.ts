import { TestCase as PlaywrightTestCase } from "@playwright/test/reporter"
import { TestInfo } from "./test-case-manager"

export class TestInfoExtractor {
  /**
   * Extracts test information from Playwright test cases
   * @param tests Array of Playwright test cases
   * @returns Array of test information
   */
  extractTestInfo(tests: PlaywrightTestCase[]): TestInfo[] {
    return tests.map(test => ({
      name: test.title, // Keep original test name unchanged
      tags: test.tags || [],
      file: test.location.file,
      line: test.location.line,
      customFields: {},
    }))
  }
}

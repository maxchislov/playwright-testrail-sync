import { TestCase } from "./test-case-manager"

/**
 * Smart test case matching utility
 * Implements fuzzy matching to find existing test cases
 */
export class SmartTestCaseMatcher {
  /**
   * Finds a matching test case using smart matching strategy
   * @param existingCases Array of existing test cases
   * @param testName Test name to match
   * @returns Matching test case or null
   */
  static findMatchingTestCase(
    existingCases: TestCase[],
    testName: string
  ): TestCase | null {
    // Exact match first
    let match = existingCases.find(
      testCase =>
        testCase.title.toLowerCase().trim() === testName.toLowerCase().trim()
    )

    if (match) {
      return match
    }

    // Fuzzy match for slight variations
    match = existingCases.find(testCase => {
      const similarity = this.calculateSimilarity(testCase.title, testName)
      return similarity > 0.9 // 90% similarity threshold for high confidence
    })

    return match || null
  }

  /**
   * Calculates similarity between two strings
   * @param str1 First string
   * @param str2 Second string
   * @returns Similarity score between 0 and 1
   */
  private static calculateSimilarity(str1: string, str2: string): number {
    // Simple similarity calculation
    const longer = str1.length > str2.length ? str1 : str2
    const shorter = str1.length > str2.length ? str2 : str1

    if (longer.length === 0) return 1.0

    const distance = this.levenshteinDistance(longer, shorter)
    return (longer.length - distance) / longer.length
  }

  /**
   * Calculates Levenshtein distance between two strings
   * @param str1 First string
   * @param str2 Second string
   * @returns Edit distance
   */
  private static levenshteinDistance(str1: string, str2: string): number {
    const matrix = Array(str2.length + 1)
      .fill(null)
      .map(() => Array(str1.length + 1).fill(null))

    for (let i = 0; i <= str1.length; i++) {
      matrix[0]![i] = i
    }

    for (let j = 0; j <= str2.length; j++) {
      matrix[j]![0] = j
    }

    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1
        matrix[j]![i] = Math.min(
          matrix[j]![i - 1]! + 1, // deletion
          matrix[j - 1]![i]! + 1, // insertion
          matrix[j - 1]![i - 1]! + indicator // substitution
        )
      }
    }

    return matrix[str2.length]![str1.length]!
  }

  /**
   * Enhanced matching with multiple strategies
   * @param existingCases Array of existing test cases
   * @param testName Test name to match
   * @returns Matching test case or null
   */
  static findBestMatch(
    existingCases: TestCase[],
    testName: string
  ): TestCase | null {
    // Strategy 1: Exact match
    let match = existingCases.find(
      testCase =>
        testCase.title.toLowerCase().trim() === testName.toLowerCase().trim()
    )
    if (match) return match

    // Strategy 2: Normalized match (remove special chars, extra spaces)
    const normalizedTestName = this.normalizeString(testName)
    match = existingCases.find(
      testCase => this.normalizeString(testCase.title) === normalizedTestName
    )
    if (match) return match

    // Strategy 3: Fuzzy match with high threshold
    match = existingCases.find(testCase => {
      const similarity = this.calculateSimilarity(testCase.title, testName)
      return similarity > 0.9 // 90% similarity for high confidence
    })
    if (match) return match

    // Strategy 4: Fuzzy match with medium threshold
    match = existingCases.find(testCase => {
      const similarity = this.calculateSimilarity(testCase.title, testName)
      return similarity > 0.8 // 80% similarity for medium confidence
    })
    if (match) return match

    // Strategy 5: Partial match (contains)
    match = existingCases.find(
      testCase =>
        testCase.title.toLowerCase().includes(testName.toLowerCase()) ||
        testName.toLowerCase().includes(testCase.title.toLowerCase())
    )
    if (match) return match

    return null
  }

  /**
   * Normalizes a string for comparison
   * @param str String to normalize
   * @returns Normalized string
   */
  private static normalizeString(str: string): string {
    return str
      .toLowerCase()
      .trim()
      .replace(/[^\w\s]/g, "") // Remove special characters
      .replace(/\s+/g, " ") // Replace multiple spaces with single space
      .trim()
  }

  /**
   * Gets match confidence level
   * @param existingCases Array of existing test cases
   * @param testName Test name to match
   * @returns Object with match result and confidence
   */
  static getMatchWithConfidence(
    existingCases: TestCase[],
    testName: string
  ): { match: TestCase | null; confidence: number; strategy: string } {
    // Exact match
    let match = existingCases.find(
      testCase =>
        testCase.title.toLowerCase().trim() === testName.toLowerCase().trim()
    )
    if (match) {
      return { match, confidence: 1.0, strategy: "exact" }
    }

    // Normalized match
    const normalizedTestName = this.normalizeString(testName)
    match = existingCases.find(
      testCase => this.normalizeString(testCase.title) === normalizedTestName
    )
    if (match) {
      return { match, confidence: 0.95, strategy: "normalized" }
    }

    // Fuzzy match
    let bestMatch: TestCase | null = null
    let bestSimilarity = 0
    let bestStrategy = "none"

    for (const testCase of existingCases) {
      const similarity = this.calculateSimilarity(testCase.title, testName)
      if (similarity > bestSimilarity) {
        bestSimilarity = similarity
        bestMatch = testCase
        if (similarity > 0.95) {
          bestStrategy = "fuzzy_high"
        } else if (similarity > 0.85) {
          bestStrategy = "fuzzy_medium"
        } else if (similarity > 0.75) {
          bestStrategy = "fuzzy_low"
        }
      }
    }

    // Partial match - only if fuzzy match is very poor and strings are similar length
    if (!bestMatch || bestSimilarity < 0.5) {
      const partialMatch = existingCases.find(testCase => {
        const titleLower = testCase.title.toLowerCase()
        const nameLower = testName.toLowerCase()

        // Only match if one string is contained in the other AND they're similar length
        const lengthRatio =
          Math.min(titleLower.length, nameLower.length) /
          Math.max(titleLower.length, nameLower.length)
        const contains =
          titleLower.includes(nameLower) || nameLower.includes(titleLower)

        // Require at least 70% length similarity to avoid matching "login" with "should login but this test does not match"
        return contains && lengthRatio > 0.7
      })
      if (partialMatch) {
        return { match: partialMatch, confidence: 0.6, strategy: "partial" }
      }
    }

    return {
      match: bestMatch,
      confidence: bestSimilarity,
      strategy: bestStrategy,
    }
  }
}

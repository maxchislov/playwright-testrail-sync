/**
 * Test execution validator
 * Handles configuration and connection validation
 */

import { TestRailApiClient } from "../../api"
import { TestRailLogger } from "../../logging"
import { PlaywrightTestRailSyncOptions } from "../../types"
import { validateTestRailConfig } from "../../utils"

/**
 * Validate TestRail configuration and connection
 */
export async function validateTestRailSetup(
  options: PlaywrightTestRailSyncOptions,
  apiClient: TestRailApiClient,
  logger: TestRailLogger
): Promise<boolean> {
  // Validate configuration
  const validation = validateTestRailConfig(options.testRail)
  logger.logConfigValidation(validation.isValid, validation.errors)

  if (!validation.isValid && options.validation?.strictMode) {
    console.error(
      `\n TestRail Configuration Error: ${validation.errors.join(", ")}`
    )
    console.error(
      `   Please check your TestRail configuration and try again.\n`
    )
    process.exit(1)
  }

  // Validate TestRail connection
  const isConnected = await apiClient.validateConnection()
  if (!isConnected) {
    const error = "Failed to connect to TestRail API"
    logger.error(error)
    if (options.validation?.strictMode) {
      console.error(`\n TestRail Connection Error: ${error}`)
      console.error(`   Please check your TestRail configuration:`)
      console.error(`   - Host: ${options.testRail.host}`)
      console.error(`   - Username: ${options.testRail.username}`)
      console.error(`   - Project ID: ${options.testRail.projectId}`)
      console.error(`   - Suite ID: ${options.testRail.suiteId}`)
      const apiKey = options.testRail.apiKey || options.testRail.password
      console.error(
        `   - API Key: ${apiKey ? "***" + apiKey.slice(-4) : "Not provided"}`
      )
      console.error(`\n`)
      process.exit(1)
    }
    return false
  }

  return true
}

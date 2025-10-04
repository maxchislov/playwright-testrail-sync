/**
 * Section manager
 * Handles TestRail section management
 */

import { TestRailApiClient } from "../api/testrail-client"
import { TestRailLogger } from "../logging/core"

export class SectionManager {
  constructor(
    private apiClient: TestRailApiClient,
    private logger: TestRailLogger
  ) {}

  /**
   * Gets the first available section ID for a suite
   * @param projectId TestRail project ID
   * @param suiteId Test suite ID
   * @param folderName Optional folder name for section creation
   * @returns Section ID
   */
  async getFirstSectionId(
    projectId: number,
    suiteId: number,
    folderName?: string
  ): Promise<number> {
    try {
      // TestRail API format: get_sections/{project_id}&suite_id={suite_id}
      const response = await this.apiClient.get(
        `/get_sections/${projectId}&suite_id=${suiteId}`
      )

      // Handle different response formats
      let sections: { id: number; name: string }[]
      if (Array.isArray(response)) {
        sections = response as { id: number; name: string }[]
      } else if (
        response &&
        typeof response === "object" &&
        "sections" in response
      ) {
        sections =
          (response as { sections: { id: number; name: string }[] }).sections ||
          []
      } else {
        this.logger.warn(
          `Unexpected response format from get_sections: ${typeof response}`
        )
        sections = []
      }

      // Look for existing section with the same name as the folder
      if (folderName) {
        const existingSection = sections.find(
          section => section.name === folderName
        )
        if (existingSection) {
          return existingSection.id
        }
      }

      // If no matching section found, create a new one for this folder
      return await this.createDefaultSection(projectId, suiteId, folderName)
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
      this.logger.warn(`Failed to get sections: ${errorMessage}`)
      // Fallback to creating a default section
      return await this.createDefaultSection(projectId, suiteId, folderName)
    }
  }

  /**
   * Creates a default section for the suite
   * @param projectId TestRail project ID
   * @param suiteId Test suite ID
   * @param folderName Optional folder name
   * @returns Section ID
   */
  async createDefaultSection(
    projectId: number,
    suiteId: number,
    folderName?: string
  ): Promise<number> {
    try {
      const sectionName = folderName || "Test Cases"
      const sectionData = {
        name: sectionName,
        description: `Playwright generated section for "${sectionName}" test cases`,
        suite_id: suiteId,
      }

      const section = (await this.apiClient.post(
        `/add_section/${projectId}`,
        sectionData
      )) as { id: number; name: string }

      // Add a small delay to ensure the section is properly created
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Verify the section exists and is accessible
      try {
        await this.apiClient.get(`/get_section/${section.id}`)
      } catch (verifyError) {
        this.logger.warn(
          `Failed to verify section ${section.id}: ${verifyError}`
        )
      }

      return section.id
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
      this.logger.error(`Failed to create default section: ${errorMessage}`)
      // Last resort: return 1 as fallback
      return 1
    }
  }
}


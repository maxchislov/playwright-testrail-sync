/**
 * API module
 * Re-exports all API-related utilities
 */

export { TestRailApiClient } from "./testrail-client";
export {
  addAttachmentToResult,
  addAttachmentToCase,
} from "./attachment-handler";
export { handleApiError } from "./error-handler";
export { getContentType } from "./content-type-detector";
export { generateFileName } from "./filename-generator";

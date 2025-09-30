/**
 * Error types
 * API error response structures
 */

/**
 * API error response structure
 */
export interface TestRailApiError {
  error: string;
  details?: string;
  status?: number;
  response?: any;
}

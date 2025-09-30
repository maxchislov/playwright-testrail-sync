/**
 * Error handler
 * Handles TestRail API error processing and transformation
 */

import { TestRailApiError } from "../testrail-types";

/**
 * Handle and transform API errors
 */
export function handleApiError(error: any): TestRailApiError {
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

/**
 * Error handler
 * Handles TestRail API error processing and transformation
 */

import { TestRailApiError } from "../types"

/**
 * Handle and transform API errors
 */
export function handleApiError(error: unknown): TestRailApiError {
  // Type guard for API error with response
  if (
    error &&
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const apiError = error as {
      response: {
        status: number
        statusText: string
        data?: { error?: string; details?: string }
      }
    }
    const status = apiError.response.status
    let userFriendlyMessage = "API Error"

    // Provide user-friendly error messages for common issues
    switch (status) {
      case 401:
        userFriendlyMessage =
          "Authentication failed - check your username and API key"
        break
      case 403:
        userFriendlyMessage = "Access denied - check your TestRail permissions"
        break
      case 404:
        userFriendlyMessage =
          "Resource not found - check your project ID and suite ID"
        break
      case 422:
        userFriendlyMessage = "Invalid data - check your configuration values"
        break
      case 500:
        userFriendlyMessage = "TestRail server error - try again later"
        break
      default:
        userFriendlyMessage = apiError.response.data?.error || "API Error"
    }

    return {
      error: userFriendlyMessage,
      details: apiError.response.data?.details || apiError.response.statusText,
      status: status,
      response: apiError.response.data,
    }
  } else if (error && typeof error === "object" && "request" in error) {
    const networkError = error as { request: unknown }
    return {
      error: "Network Error",
      details:
        "No response received from TestRail API - check your host URL and network connection",
      status: 0,
      response: networkError.request,
    }
  } else {
    const message = error instanceof Error ? error.message : String(error)
    return {
      error: "Request Error",
      details: message,
      status: 0,
      response: null,
    }
  }
}

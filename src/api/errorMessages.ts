import { ApiError, NetworkError } from "./ApiError";

export function friendlyErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 401:
        return "Your session has expired. Please sign in again.";
      case 403:
        return "You don't have permission to do that.";
      case 404:
        return "That record is no longer available.";
      case 409:
        return error.message || "This conflicts with the current state on the server.";
      case 422:
        return firstValidationMessage(error.details) ?? error.message;
      case 429:
        return "Too many requests. Please wait a moment and try again.";
      default:
        if (error.status >= 500) {
          return "The server is temporarily unavailable. Try again shortly.";
        }
        return error.message || "The request could not be completed.";
    }
  }
  if (error instanceof NetworkError) {
    return "The network request was interrupted. Check your connection and try again.";
  }
  return error instanceof Error ? error.message : "Something went wrong.";
}

function firstValidationMessage(details?: Record<string, string[]>): string | undefined {
  if (!details) return undefined;
  const firstKey = Object.keys(details)[0];
  return firstKey ? details[firstKey][0] : undefined;
}

export function isAuthError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

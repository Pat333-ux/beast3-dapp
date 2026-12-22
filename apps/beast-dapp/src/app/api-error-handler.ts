
import {
  ApiResponseError,
  type ApiErrorCode
} from "./api-response";

export interface ApiErrorContext {
  operation: string;
  requestId?: string;
  occurredAt: string;
}

export interface ApiErrorResult {
  code: ApiErrorCode;
  message: string;
  status: number;
  retryable: boolean;
  context: ApiErrorContext;
}

const ERROR_MESSAGES: Record<ApiErrorCode, string> = {
  UNAUTHENTICATED: "Please sign in to continue.",
  FORBIDDEN: "You do not have permission to perform this action.",
  NOT_FOUND: "The requested resource could not be found.",
  VALIDATION_ERROR: "Some submitted information needs correction.",
  RATE_LIMITED: "Too many requests. Please try again later.",
  CONFLICT: "This request conflicts with the current resource state.",
  SERVICE_UNAVAILABLE: "The service is temporarily unavailable.",
  INTERNAL_ERROR: "The service encountered an unexpected error.",
  UNKNOWN_ERROR: "An unexpected error occurred."
};

const STATUS_BY_CODE: Record<ApiErrorCode, number> = {
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  VALIDATION_ERROR: 400,
  RATE_LIMITED: 429,
  CONFLICT: 409,
  SERVICE_UNAVAILABLE: 503,
  INTERNAL_ERROR: 500,
  UNKNOWN_ERROR: 500
};

export function handleApiError(
  error: unknown,
  operation: string
): ApiErrorResult {
  let code: ApiErrorCode = "UNKNOWN_ERROR";
  let status = 500;
  let requestId: string | undefined;
  let retryable = false;

  if (error instanceof ApiResponseError) {
    code = error.code;
    status = error.status;
    requestId = error.requestId;
  } else if (
    error instanceof Error &&
    error.name === "AbortError"
  ) {
    code = "SERVICE_UNAVAILABLE";
    status = 503;
    retryable = true;
  } else if (error instanceof TypeError) {
    code = "SERVICE_UNAVAILABLE";
    status = 503;
    retryable = true;
  }

  retryable =
    retryable ||
    code === "RATE_LIMITED" ||
    code === "SERVICE_UNAVAILABLE";

  return {
    code,
    message: ERROR_MESSAGES[code],
    status: STATUS_BY_CODE[code],
    retryable,
    context: {
      operation,
      ...(requestId ? { requestId } : {}),
      occurredAt: new Date().toISOString()
    }
  };
}


export type ApiErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "RATE_LIMITED"
  | "CONFLICT"
  | "SERVICE_UNAVAILABLE"
  | "INTERNAL_ERROR"
  | "UNKNOWN_ERROR";

export interface ApiErrorDetail {
  code: ApiErrorCode;
  message: string;
  field?: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  requestId?: string;
  timestamp: string;
}

export interface ApiFailureResponse {
  success: false;
  error: ApiErrorDetail;
  requestId?: string;
  timestamp: string;
}

export type ApiEnvelope<T> =
  | ApiSuccessResponse<T>
  | ApiFailureResponse;

export class ApiResponseError extends Error {
  constructor(
    message: string,
    public readonly code: ApiErrorCode,
    public readonly status: number,
    public readonly requestId?: string
  ) {
    super(message);
    this.name = "ApiResponseError";
  }
}

const VALID_ERROR_CODES: ApiErrorCode[] = [
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "NOT_FOUND",
  "VALIDATION_ERROR",
  "RATE_LIMITED",
  "CONFLICT",
  "SERVICE_UNAVAILABLE",
  "INTERNAL_ERROR",
  "UNKNOWN_ERROR"
];

export function isApiEnvelope<T>(
  value: unknown
): value is ApiEnvelope<T> {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  if (typeof candidate.success !== "boolean") {
    return false;
  }

  if (typeof candidate.timestamp !== "string") {
    return false;
  }

  if (candidate.success) {
    return "data" in candidate;
  }

  if (
    typeof candidate.error !== "object" ||
    candidate.error === null
  ) {
    return false;
  }

  const error = candidate.error as Record<string, unknown>;

  return (
    typeof error.code === "string" &&
    VALID_ERROR_CODES.includes(error.code as ApiErrorCode) &&
    typeof error.message === "string"
  );
}

export function unwrapApiResponse<T>(
  envelope: ApiEnvelope<T>,
  status = 200
): T {
  if (!envelope.success) {
    throw new ApiResponseError(
      envelope.error.message,
      envelope.error.code,
      status,
      envelope.requestId
    );
  }

  return envelope.data;
}

export function createApiSuccess<T>(
  data: T,
  requestId?: string
): ApiSuccessResponse<T> {
  return {
    success: true,
    data,
    ...(requestId ? { requestId } : {}),
    timestamp: new Date().toISOString()
  };
}

export function createApiFailure(
  code: ApiErrorCode,
  message: string,
  requestId?: string
): ApiFailureResponse {
  return {
    success: false,
    error: {
      code,
      message
    },
    ...(requestId ? { requestId } : {}),
    timestamp: new Date().toISOString()
  };
}

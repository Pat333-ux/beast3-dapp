export type NotificationWorkerRouteErrorCode =
  | "INVALID_REQUEST"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "QUEUE_UNAVAILABLE"
  | "PROCESSING_FAILED"
  | "AUDIT_FAILURE"
  | "INTERNAL_ERROR";

export interface NotificationWorkerRouteError {
  code: NotificationWorkerRouteErrorCode;
  message: string;
  statusCode: number;
  correlationId?: string;
  timestamp: string;
}

const ERROR_STATUS_CODES: Record<
  NotificationWorkerRouteErrorCode,
  number
> = {
  INVALID_REQUEST: 400,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  QUEUE_UNAVAILABLE: 503,
  PROCESSING_FAILED: 500,
  AUDIT_FAILURE: 503,
  INTERNAL_ERROR: 500,
};

const SAFE_ERROR_MESSAGES: Record<
  NotificationWorkerRouteErrorCode,
  string
> = {
  INVALID_REQUEST: "The request is invalid.",
  UNAUTHENTICATED: "Authentication is required.",
  FORBIDDEN: "You are not authorized to perform this operation.",
  NOT_FOUND: "The requested resource was not found.",
  QUEUE_UNAVAILABLE: "The notification queue is unavailable.",
  PROCESSING_FAILED: "Notification processing failed.",
  AUDIT_FAILURE: "The operation could not be securely audited.",
  INTERNAL_ERROR: "An unexpected server error occurred.",
};

export class CacheAlertNotificationWorkerRouteErrors {
  create(
    code: NotificationWorkerRouteErrorCode,
    correlationId?: string
  ): NotificationWorkerRouteError {
    return {
      code,
      message: SAFE_ERROR_MESSAGES[code],
      statusCode: ERROR_STATUS_CODES[code],
      ...(correlationId ? { correlationId } : {}),
      timestamp: new Date().toISOString(),
    };
  }

  isRetryable(
    code: NotificationWorkerRouteErrorCode
  ): boolean {
    return (
      code === "QUEUE_UNAVAILABLE" ||
      code === "AUDIT_FAILURE"
    );
  }

  getStatusCode(
    code: NotificationWorkerRouteErrorCode
  ): number {
    return ERROR_STATUS_CODES[code];
  }
}

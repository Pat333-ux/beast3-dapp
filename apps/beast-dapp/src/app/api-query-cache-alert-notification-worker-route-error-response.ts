import {
  ApiQueryCacheAlertNotificationWorkerRouteError,
  mapApiQueryCacheAlertNotificationWorkerRouteError,
} from "./api-query-cache-alert-notification-worker-route-errors";

export interface WorkerRouteErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    status: number;
    requestId?: string;
  };
}

export interface WorkerRouteErrorContext {
  requestId?: string;
  exposeInternalDetails?: boolean;
}

export function createWorkerRouteErrorResponse(
  error: unknown,
  context: WorkerRouteErrorContext = {},
): {
  status: number;
  body: WorkerRouteErrorResponse;
} {
  const mapped = mapApiQueryCacheAlertNotificationWorkerRouteError(
    error as ApiQueryCacheAlertNotificationWorkerRouteError,
  );

  const status = mapped.status ?? 500;

  const safeMessage =
    status >= 500 && !context.exposeInternalDetails
      ? "The notification worker request could not be completed."
      : mapped.message;

  return {
    status,
    body: {
      success: false,
      error: {
        code: mapped.code,
        message: safeMessage,
        status,
        ...(context.requestId
          ? { requestId: context.requestId }
          : {}),
      },
    },
  };
}

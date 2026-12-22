import type {
  CacheAlertNotificationWorkerController,
  NotificationWorkerControllerResult,
} from "./api-query-cache-alert-notification-worker-controller";

import type {
  NotificationWorkerPrincipal,
} from "./api-query-cache-alert-notification-worker-access";

export interface NotificationWorkerRouteRequest {
  principal: NotificationWorkerPrincipal;
  correlationId?: string;
}

export interface NotificationWorkerRouteResponse {
  statusCode: number;
  body: NotificationWorkerControllerResult<unknown>;
}

export class CacheAlertNotificationWorkerRoutes {
  constructor(
    private readonly controller: CacheAlertNotificationWorkerController
  ) {}

  async getDashboard(
    request: NotificationWorkerRouteRequest
  ): Promise<NotificationWorkerRouteResponse> {
    const result = await this.controller.getDashboard(
      request.principal,
      request.correlationId
    );

    return this.toResponse(result);
  }

  async processBatch(
    request: NotificationWorkerRouteRequest
  ): Promise<NotificationWorkerRouteResponse> {
    const result = await this.controller.processBatch(
      request.principal,
      request.correlationId
    );

    return this.toResponse(result);
  }

  private toResponse(
    result: NotificationWorkerControllerResult<unknown>
  ): NotificationWorkerRouteResponse {
    if (result.success) {
      return {
        statusCode: 200,
        body: result,
      };
    }

    return {
      statusCode:
        result.error === "Access denied." ? 403 : 500,
      body: result,
    };
  }
}

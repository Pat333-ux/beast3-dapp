import type {
  CacheAlertNotificationWorker,
} from "./api-query-cache-alert-notification-worker";

import type {
  CacheAlertNotificationWorkerDashboard,
} from "./api-query-cache-alert-notification-worker-dashboard";

import type {
  NotificationWorkerPrincipal,
  NotificationWorkerPermission,
} from "./api-query-cache-alert-notification-worker-access";

import type {
  CacheAlertNotificationWorkerAccess,
} from "./api-query-cache-alert-notification-worker-access";

import type {
  CacheAlertNotificationWorkerAudit,
} from "./api-query-cache-alert-notification-worker-audit";

export interface NotificationWorkerControllerResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export class CacheAlertNotificationWorkerController {
  constructor(
    private readonly worker: CacheAlertNotificationWorker,
    private readonly dashboard: CacheAlertNotificationWorkerDashboard,
    private readonly access: CacheAlertNotificationWorkerAccess,
    private readonly audit: CacheAlertNotificationWorkerAudit
  ) {}

  async getDashboard(
    principal: NotificationWorkerPrincipal,
    correlationId?: string
  ): Promise<NotificationWorkerControllerResult<unknown>> {
    const decision = this.access.authorize(
      principal,
      "notification:read"
    );

    await this.audit.recordAccess(
      principal,
      decision,
      correlationId
    );

    if (!decision.allowed) {
      return {
        success: false,
        error: "Access denied.",
      };
    }

    return {
      success: true,
      data: this.dashboard.getSnapshot(),
    };
  }

  async processBatch(
    principal: NotificationWorkerPrincipal,
    correlationId?: string
  ): Promise<NotificationWorkerControllerResult<unknown>> {
    const decision = this.access.authorize(
      principal,
      "notification:process"
    );

    await this.audit.recordAccess(
      principal,
      decision,
      correlationId
    );

    if (!decision.allowed) {
      return {
        success: false,
        error: "Access denied.",
      };
    }

    try {
      return {
        success: true,
        data: await this.worker.processBatch(),
      };
    } catch {
      return {
        success: false,
        error: "Notification worker processing failed.",
      };
    }
  }

  async authorizeAction(
    principal: NotificationWorkerPrincipal,
    permission: NotificationWorkerPermission,
    correlationId?: string
  ): Promise<boolean> {
    const decision = this.access.authorize(
      principal,
      permission
    );

    await this.audit.recordAccess(
      principal,
      decision,
      correlationId
    );

    return decision.allowed;
  }
}

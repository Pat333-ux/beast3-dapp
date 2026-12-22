import type {
  CacheAlertNotificationQueue,
} from "./api-query-cache-alert-notification-queue";

export type NotificationWorkerHealthStatus =
  | "healthy"
  | "degraded"
  | "unhealthy";

export interface NotificationWorkerHealthSnapshot {
  status: NotificationWorkerHealthStatus;
  queuePending: number;
  queueCapacity: number;
  queueUtilization: number;
  lastCheckedAt: string;
  warnings: string[];
}

export interface NotificationWorkerHealthOptions {
  maximumQueueUtilization: number;
  warningQueueUtilization: number;
}

export class CacheAlertNotificationWorkerHealth {
  constructor(
    private readonly queue: CacheAlertNotificationQueue,
    private readonly options: NotificationWorkerHealthOptions
  ) {
    if (
      options.maximumQueueUtilization <= 0 ||
      options.maximumQueueUtilization > 1 ||
      options.warningQueueUtilization < 0 ||
      options.warningQueueUtilization >
        options.maximumQueueUtilization
    ) {
      throw new Error(
        "Worker health utilization thresholds are invalid."
      );
    }
  }

  check(): NotificationWorkerHealthSnapshot {
    const pending = this.queue.getPendingCount();
    const capacity = this.getQueueCapacity();

    const utilization =
      capacity > 0 ? pending / capacity : 0;

    const warnings: string[] = [];

    let status: NotificationWorkerHealthStatus = "healthy";

    if (
      utilization >=
      this.options.maximumQueueUtilization
    ) {
      status = "unhealthy";
      warnings.push(
        "Notification queue has reached its critical utilization threshold."
      );
    } else if (
      utilization >=
      this.options.warningQueueUtilization
    ) {
      status = "degraded";
      warnings.push(
        "Notification queue utilization is elevated."
      );
    }

    return {
      status,
      queuePending: pending,
      queueCapacity: capacity,
      queueUtilization: Number(utilization.toFixed(4)),
      lastCheckedAt: new Date().toISOString(),
      warnings,
    };
  }

  private getQueueCapacity(): number {
    return this.queue.getMaximumQueueSize();
  }
}

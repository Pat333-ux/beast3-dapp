import type {
  CacheAlertNotificationWorkerHealth,
  NotificationWorkerHealthSnapshot,
} from "./api-query-cache-alert-notification-worker-health";

import type {
  CacheAlertNotificationWorkerMetrics,
  NotificationWorkerMetricsSnapshot,
} from "./api-query-cache-alert-notification-worker-metrics";

import type {
  CacheAlertNotificationWorkerScheduler,
  NotificationWorkerSchedulerStatus,
} from "./api-query-cache-alert-notification-worker-scheduler";

export interface NotificationWorkerDashboardSnapshot {
  generatedAt: string;
  health: NotificationWorkerHealthSnapshot;
  metrics: NotificationWorkerMetricsSnapshot;
  scheduler: NotificationWorkerSchedulerStatus;
  overallStatus: "healthy" | "degraded" | "unhealthy";
  warnings: string[];
}

export class CacheAlertNotificationWorkerDashboard {
  constructor(
    private readonly health: CacheAlertNotificationWorkerHealth,
    private readonly metrics: CacheAlertNotificationWorkerMetrics,
    private readonly scheduler: CacheAlertNotificationWorkerScheduler
  ) {}

  getSnapshot(): NotificationWorkerDashboardSnapshot {
    const healthSnapshot = this.health.check();
    const metricsSnapshot = this.metrics.snapshot();
    const schedulerStatus = this.scheduler.getStatus();

    const warnings = [...healthSnapshot.warnings];

    if (!schedulerStatus.enabled) {
      warnings.push("Notification scheduler is disabled.");
    }

    if (schedulerStatus.lastError) {
      warnings.push(
        `Latest scheduler error: ${schedulerStatus.lastError}`
      );
    }

    if (
      metricsSnapshot.totalRuns > 0 &&
      metricsSnapshot.totalFailed > 0
    ) {
      warnings.push(
        "One or more notification deliveries have failed."
      );
    }

    let overallStatus:
      | "healthy"
      | "degraded"
      | "unhealthy" = healthSnapshot.status;

    if (
      healthSnapshot.status !== "unhealthy" &&
      (warnings.length > 0 || schedulerStatus.lastError)
    ) {
      overallStatus = "degraded";
    }

    if (
      healthSnapshot.status === "unhealthy" ||
      schedulerStatus.lastError
    ) {
      overallStatus = "unhealthy";
    }

    return {
      generatedAt: new Date().toISOString(),
      health: healthSnapshot,
      metrics: metricsSnapshot,
      scheduler: schedulerStatus,
      overallStatus,
      warnings,
    };
  }
}

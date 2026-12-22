import type {
  NotificationWorkerDashboardSnapshot,
} from "./api-query-cache-alert-notification-worker-dashboard";

export type NotificationDashboardExportFormat =
  | "json"
  | "csv";

export class CacheAlertNotificationWorkerDashboardExport {
  export(
    snapshot: NotificationWorkerDashboardSnapshot,
    format: NotificationDashboardExportFormat
  ): string {
    if (format === "json") {
      return JSON.stringify(snapshot, null, 2);
    }

    return this.toCsv(snapshot);
  }

  private toCsv(
    snapshot: NotificationWorkerDashboardSnapshot
  ): string {
    const rows: string[][] = [
      ["section", "metric", "value"],
      ["dashboard", "generatedAt", snapshot.generatedAt],
      ["dashboard", "overallStatus", snapshot.overallStatus],
      ["health", "status", snapshot.health.status],
      [
        "health",
        "queuePending",
        String(snapshot.health.queuePending),
      ],
      [
        "health",
        "queueCapacity",
        String(snapshot.health.queueCapacity),
      ],
      [
        "health",
        "queueUtilization",
        String(snapshot.health.queueUtilization),
      ],
      [
        "metrics",
        "totalRuns",
        String(snapshot.metrics.totalRuns),
      ],
      [
        "metrics",
        "totalProcessed",
        String(snapshot.metrics.totalProcessed),
      ],
      [
        "metrics",
        "totalDelivered",
        String(snapshot.metrics.totalDelivered),
      ],
      [
        "metrics",
        "totalFailed",
        String(snapshot.metrics.totalFailed),
      ],
      [
        "scheduler",
        "enabled",
        String(snapshot.scheduler.enabled),
      ],
      [
        "scheduler",
        "running",
        String(snapshot.scheduler.running),
      ],
      [
        "scheduler",
        "lastExecutionAt",
        snapshot.scheduler.lastExecutionAt ?? "",
      ],
    ];

    for (const warning of snapshot.warnings) {
      rows.push(["warning", "message", warning]);
    }

    return rows
      .map((row) => row.map((value) => this.escapeCsv(value)).join(","))
      .join("\n");
  }

  private escapeCsv(value: string): string {
    return `"${value.replace(/"/g, '""')}"`;
  }
}

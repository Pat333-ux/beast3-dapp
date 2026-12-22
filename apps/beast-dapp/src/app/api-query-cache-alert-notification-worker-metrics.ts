import type {
  NotificationWorkerResult,
} from "./api-query-cache-alert-notification-worker";

export interface NotificationWorkerMetricsSnapshot {
  totalRuns: number;
  totalProcessed: number;
  totalDelivered: number;
  totalFailed: number;
  totalErrors: number;
  averageProcessedPerRun: number;
  lastRunAt: string | null;
  lastRunDurationMs: number | null;
}

export class CacheAlertNotificationWorkerMetrics {
  private totalRuns = 0;
  private totalProcessed = 0;
  private totalDelivered = 0;
  private totalFailed = 0;
  private totalErrors = 0;

  private lastRunAt: string | null = null;
  private lastRunDurationMs: number | null = null;

  recordRun(
    result: NotificationWorkerResult,
    durationMs: number
  ): void {
    if (!Number.isFinite(durationMs) || durationMs < 0) {
      throw new Error(
        "Worker run duration must be a non-negative number."
      );
    }

    this.totalRuns += 1;
    this.totalProcessed += result.processed;
    this.totalDelivered += result.delivered;
    this.totalFailed += result.failed;
    this.totalErrors += result.errors.length;

    this.lastRunAt = result.completedAt;
    this.lastRunDurationMs = durationMs;
  }

  snapshot(): NotificationWorkerMetricsSnapshot {
    return {
      totalRuns: this.totalRuns,
      totalProcessed: this.totalProcessed,
      totalDelivered: this.totalDelivered,
      totalFailed: this.totalFailed,
      totalErrors: this.totalErrors,
      averageProcessedPerRun:
        this.totalRuns === 0
          ? 0
          : Number(
              (this.totalProcessed / this.totalRuns).toFixed(2)
            ),
      lastRunAt: this.lastRunAt,
      lastRunDurationMs: this.lastRunDurationMs,
    };
  }

  reset(): void {
    this.totalRuns = 0;
    this.totalProcessed = 0;
    this.totalDelivered = 0;
    this.totalFailed = 0;
    this.totalErrors = 0;
    this.lastRunAt = null;
    this.lastRunDurationMs = null;
  }
}

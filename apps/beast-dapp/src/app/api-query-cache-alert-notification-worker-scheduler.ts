import type {
  CacheAlertNotificationWorker,
} from "./api-query-cache-alert-notification-worker";

import type {
  CacheAlertNotificationWorkerMetrics,
} from "./api-query-cache-alert-notification-worker-metrics";

export interface NotificationWorkerSchedulerOptions {
  intervalMs: number;
  enabled: boolean;
}

export interface NotificationWorkerSchedulerStatus {
  enabled: boolean;
  running: boolean;
  scheduled: boolean;
  lastExecutionAt: string | null;
  lastError: string | null;
}

export class CacheAlertNotificationWorkerScheduler {
  private timer: ReturnType<typeof setInterval> | null = null;
  private running = false;
  private lastExecutionAt: string | null = null;
  private lastError: string | null = null;

  constructor(
    private readonly worker: CacheAlertNotificationWorker,
    private readonly metrics: CacheAlertNotificationWorkerMetrics,
    private readonly options: NotificationWorkerSchedulerOptions
  ) {
    if (
      !Number.isInteger(options.intervalMs) ||
      options.intervalMs < 1000
    ) {
      throw new Error(
        "Scheduler interval must be at least 1000 milliseconds."
      );
    }
  }

  start(): void {
    if (!this.options.enabled || this.timer !== null) {
      return;
    }

    this.timer = setInterval(() => {
      void this.execute();
    }, this.options.intervalMs);

    void this.execute();
  }

  stop(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async execute(): Promise<void> {
    if (this.running) {
      return;
    }

    this.running = true;
    const startedAt = Date.now();

    try {
      const result = await this.worker.processBatch();

      this.metrics.recordRun(
        result,
        Date.now() - startedAt
      );

      this.lastExecutionAt = result.completedAt;
      this.lastError =
        result.errors.length > 0
          ? result.errors.join("; ")
          : null;
    } catch (error) {
      this.lastError =
        error instanceof Error
          ? error.message
          : "Notification worker execution failed.";
    } finally {
      this.running = false;
    }
  }

  getStatus(): NotificationWorkerSchedulerStatus {
    return {
      enabled: this.options.enabled,
      running: this.running,
      scheduled: this.timer !== null,
      lastExecutionAt: this.lastExecutionAt,
      lastError: this.lastError,
    };
  }
}

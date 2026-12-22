import type {
  CacheAlertNotificationQueue,
  NotificationQueueItem,
} from "./api-query-cache-alert-notification-queue";

export interface NotificationWorkerOptions {
  batchSize: number;
  maximumConsecutiveErrors: number;
}

export interface NotificationWorkerResult {
  processed: number;
  delivered: number;
  failed: number;
  errors: string[];
  completedAt: string;
}

export class CacheAlertNotificationWorker {
  private running = false;

  constructor(
    private readonly queue: CacheAlertNotificationQueue,
    private readonly options: NotificationWorkerOptions
  ) {
    if (
      !Number.isInteger(options.batchSize) ||
      options.batchSize < 1
    ) {
      throw new Error("Batch size must be a positive integer.");
    }

    if (
      !Number.isInteger(options.maximumConsecutiveErrors) ||
      options.maximumConsecutiveErrors < 1
    ) {
      throw new Error(
        "Maximum consecutive errors must be a positive integer."
      );
    }
  }

  async processBatch(): Promise<NotificationWorkerResult> {
    if (this.running) {
      throw new Error("Notification worker is already running.");
    }

    this.running = true;

    let processed = 0;
    let delivered = 0;
    let failed = 0;
    let consecutiveErrors = 0;

    const errors: string[] = [];

    try {
      while (processed < this.options.batchSize) {
        const item = await this.queue.processNext();

        if (!item) {
          break;
        }

        processed += 1;

        if (item.status === "delivered") {
          delivered += 1;
          consecutiveErrors = 0;
        } else if (item.status === "failed") {
          failed += 1;
          consecutiveErrors += 1;

          if (item.result?.error) {
            errors.push(
              `${item.notification.notificationId}: ${item.result.error}`
            );
          }
        }

        if (
          consecutiveErrors >=
          this.options.maximumConsecutiveErrors
        ) {
          errors.push(
            "Worker stopped after reaching the consecutive error limit."
          );
          break;
        }
      }

      return {
        processed,
        delivered,
        failed,
        errors,
        completedAt: new Date().toISOString(),
      };
    } finally {
      this.running = false;
    }
  }

  isRunning(): boolean {
    return this.running;
  }
}

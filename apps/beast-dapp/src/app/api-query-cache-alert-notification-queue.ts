import type {
  CacheAlertNotification,
  CacheAlertNotificationChannel,
  CacheAlertNotificationResult,
} from "./api-query-cache-alert-notification";

import type {
  CacheAlertNotificationRetryService,
} from "./api-query-cache-alert-notification-retry";

export type NotificationQueueStatus =
  | "pending"
  | "processing"
  | "delivered"
  | "failed";

export interface NotificationQueueItem {
  notification: CacheAlertNotification;
  status: NotificationQueueStatus;
  attempts: number;
  queuedAt: string;
  updatedAt: string;
  result?: CacheAlertNotificationResult;
}

export interface NotificationQueueOptions {
  maximumQueueSize: number;
  maximumAttempts: number;
}

export class CacheAlertNotificationQueue {
  private readonly items = new Map<
    string,
    NotificationQueueItem
  >();

  private processing = false;

  constructor(
    private readonly retryService: CacheAlertNotificationRetryService,
    private readonly options: NotificationQueueOptions
  ) {
    if (
      !Number.isInteger(options.maximumQueueSize) ||
      options.maximumQueueSize < 1
    ) {
      throw new Error(
        "Maximum queue size must be a positive integer."
      );
    }

    if (
      !Number.isInteger(options.maximumAttempts) ||
      options.maximumAttempts < 1
    ) {
      throw new Error(
        "Maximum attempts must be a positive integer."
      );
    }
  }

  enqueue(
    notification: CacheAlertNotification
  ): boolean {
    if (this.items.has(notification.notificationId)) {
      return false;
    }

    if (this.items.size >= this.options.maximumQueueSize) {
      throw new Error(
        "Notification queue capacity has been reached."
      );
    }

    const now = new Date().toISOString();

    this.items.set(notification.notificationId, {
      notification,
      status: "pending",
      attempts: 0,
      queuedAt: now,
      updatedAt: now,
    });

    return true;
  }

  async processNext(): Promise<NotificationQueueItem | null> {
    if (this.processing) {
      return null;
    }

    const item = Array.from(this.items.values()).find(
      (entry) => entry.status === "pending"
    );

    if (!item) {
      return null;
    }

    this.processing = true;
    item.status = "processing";
    item.updatedAt = new Date().toISOString();

    try {
      const retryResult = await this.retryService.deliver(
        item.notification
      );

      item.attempts = retryResult.attempts;
      item.status = retryResult.success
        ? "delivered"
        : "failed";

      item.result = retryResult.finalResult;
      item.updatedAt = new Date().toISOString();

      return this.cloneItem(item);
    } catch (error) {
      item.status = "failed";
      item.updatedAt = new Date().toISOString();

      item.result = {
        success: false,
        notificationId: item.notification.notificationId,
        channel: item.notification.channel as CacheAlertNotificationChannel,
        error:
          error instanceof Error
            ? error.message
            : "Queue processing failed.",
      };

      return this.cloneItem(item);
    } finally {
      this.processing = false;
    }
  }

  get(
    notificationId: string
  ): NotificationQueueItem | null {
    const item = this.items.get(notificationId);

    return item ? this.cloneItem(item) : null;
  }

  list(): NotificationQueueItem[] {
    return Array.from(this.items.values()).map(
      (item) => this.cloneItem(item)
    );
  }

  getPendingCount(): number {
    return Array.from(this.items.values()).filter(
      (item) => item.status === "pending"
    ).length;
  }

  removeCompleted(): number {
    let removed = 0;

    for (const [id, item] of this.items.entries()) {
      if (
        item.status === "delivered" ||
        item.status === "failed"
      ) {
        this.items.delete(id);
        removed += 1;
      }
    }

    return removed;
  }

  private cloneItem(
    item: NotificationQueueItem
  ): NotificationQueueItem {
    return {
      ...item,
      notification: { ...item.notification },
      result: item.result ? { ...item.result } : undefined,
    };
  }
}

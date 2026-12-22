import {
  CacheAlertNotification,
  CacheAlertNotificationChannel,
  CacheAlertNotificationResult,
} from "./api-query-cache-alert-notification";

import {
  CacheAlertNotificationRetryService,
  NotificationRetryResult,
} from "./api-query-cache-alert-notification-retry";

export type NotificationQueueStatus =
  | "pending"
  | "processing"
  | "delivered"
  | "failed";

export interface NotificationQueueItem {
  notificationId: string;
  notification: CacheAlertNotification;
  status: NotificationQueueStatus;
  attempts: number;
  createdAt: string;
  updatedAt: string;
  result?: NotificationRetryResult;
  error?: string;
}

export interface NotificationQueueOptions {
  maximumQueueSize: number;
  maximumAttempts: number;
}

const DEFAULT_OPTIONS: NotificationQueueOptions = {
  maximumQueueSize: 1000,
  maximumAttempts: 3,
};

export class CacheAlertNotificationQueue {
  private readonly items = new Map<string, NotificationQueueItem>();

  private readonly options: NotificationQueueOptions;

  private processing = false;

  constructor(
    private readonly retryService: CacheAlertNotificationRetryService,
    options: Partial<NotificationQueueOptions> = {},
  ) {
    this.options = {
      ...DEFAULT_OPTIONS,
      ...options,
    };

    if (
      !Number.isInteger(this.options.maximumQueueSize) ||
      this.options.maximumQueueSize <= 0
    ) {
      throw new Error("maximumQueueSize must be a positive integer.");
    }

    if (
      !Number.isInteger(this.options.maximumAttempts) ||
      this.options.maximumAttempts <= 0
    ) {
      throw new Error("maximumAttempts must be a positive integer.");
    }
  }

  enqueue(notification: CacheAlertNotification): boolean {
    if (this.items.has(notification.notificationId)) {
      return false;
    }

    if (this.items.size >= this.options.maximumQueueSize) {
      return false;
    }

    const now = new Date().toISOString();

    const item: NotificationQueueItem = {
      notificationId: notification.notificationId,
      notification: { ...notification },
      status: "pending",
      attempts: 0,
      createdAt: now,
      updatedAt: now,
    };

    this.items.set(item.notificationId, item);

    return true;
  }

  async processNext(): Promise<NotificationQueueItem | null> {
    if (this.processing) {
      return null;
    }

    const item = Array.from(this.items.values()).find(
      (candidate) => candidate.status === "pending",
    );

    if (!item) {
      return null;
    }

    this.processing = true;
    item.status = "processing";
    item.attempts += 1;
    item.updatedAt = new Date().toISOString();

    try {
      const result = await this.retryService.deliver(
        item.notification,
      );

      item.result = result;
      item.status = result.success ? "delivered" : "failed";

      if (!result.success) {
        item.error =
          result.error ?? "Notification delivery failed.";
      } else {
        delete item.error;
      }
    } catch (error) {
      item.status = "failed";
      item.error =
        error instanceof Error
          ? error.message
          : "Unknown notification delivery error.";
    } finally {
      item.updatedAt = new Date().toISOString();
      this.processing = false;
    }

    return this.cloneItem(item);
  }

  get(notificationId: string): NotificationQueueItem | undefined {
    const item = this.items.get(notificationId);

    return item ? this.cloneItem(item) : undefined;
  }

  list(): NotificationQueueItem[] {
    return Array.from(this.items.values()).map((item) =>
      this.cloneItem(item),
    );
  }

  getPendingCount(): number {
    return Array.from(this.items.values()).filter(
      (item) => item.status === "pending",
    ).length;
  }

  getMaximumQueueSize(): number {
    return this.options.maximumQueueSize;
  }

  removeCompleted(): number {
    let removed = 0;

    for (const [notificationId, item] of this.items.entries()) {
      if (
        item.status === "delivered" ||
        item.status === "failed"
      ) {
        this.items.delete(notificationId);
        removed += 1;
      }
    }

    return removed;
  }

  private cloneItem(
    item: NotificationQueueItem,
  ): NotificationQueueItem {
    return {
      ...item,
      notification: { ...item.notification },
      result: item.result ? { ...item.result } : undefined,
    };
  }
}

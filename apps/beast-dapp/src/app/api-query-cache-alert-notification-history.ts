import type {
  CacheAlertNotification,
  CacheAlertNotificationChannel,
  CacheAlertNotificationResult,
} from "./api-query-cache-alert-notification";

export interface CacheAlertNotificationHistoryEntry {
  notificationId: string;
  alertId: string;
  channel: CacheAlertNotificationChannel;
  severity: string;
  resource: string;
  message: string;
  status: "delivered" | "failed";
  createdAt: string;
  recordedAt: string;
  error?: string;
}

export interface NotificationHistoryFilter {
  alertId?: string;
  channel?: CacheAlertNotificationChannel;
  status?: "delivered" | "failed";
  limit?: number;
}

export class CacheAlertNotificationHistory {
  private readonly entries: CacheAlertNotificationHistoryEntry[] = [];

  constructor(
    private readonly maximumEntries = 1000
  ) {
    if (
      !Number.isInteger(maximumEntries) ||
      maximumEntries < 1
    ) {
      throw new Error(
        "Maximum notification history must be a positive integer."
      );
    }
  }

  record(
    notification: CacheAlertNotification,
    result: CacheAlertNotificationResult
  ): CacheAlertNotificationHistoryEntry {
    if (
      notification.notificationId !== result.notificationId ||
      notification.channel !== result.channel
    ) {
      throw new Error(
        "Notification and delivery result identifiers do not match."
      );
    }

    const entry: CacheAlertNotificationHistoryEntry = {
      notificationId: notification.notificationId,
      alertId: notification.alertId,
      channel: notification.channel,
      severity: notification.severity,
      resource: notification.resource,
      message: notification.message,
      status: result.success ? "delivered" : "failed",
      createdAt: notification.createdAt,
      recordedAt: new Date().toISOString(),
      ...(result.error ? { error: result.error } : {}),
    };

    this.entries.push(entry);

    if (this.entries.length > this.maximumEntries) {
      this.entries.splice(
        0,
        this.entries.length - this.maximumEntries
      );
    }

    return { ...entry };
  }

  list(
    filter: NotificationHistoryFilter = {}
  ): CacheAlertNotificationHistoryEntry[] {
    let results = [...this.entries];

    if (filter.alertId) {
      results = results.filter(
        (entry) => entry.alertId === filter.alertId
      );
    }

    if (filter.channel) {
      results = results.filter(
        (entry) => entry.channel === filter.channel
      );
    }

    if (filter.status) {
      results = results.filter(
        (entry) => entry.status === filter.status
      );
    }

    results.sort(
      (a, b) =>
        new Date(b.recordedAt).getTime() -
        new Date(a.recordedAt).getTime()
    );

    if (filter.limit !== undefined) {
      if (
        !Number.isInteger(filter.limit) ||
        filter.limit < 0
      ) {
        throw new Error(
          "History limit must be a non-negative integer."
        );
      }

      results = results.slice(0, filter.limit);
    }

    return results.map((entry) => ({ ...entry }));
  }

  count(): number {
    return this.entries.length;
  }

  clear(): void {
    this.entries.length = 0;
  }
}

import type { CacheAlert } from "./api-query-cache-alerts";

export type CacheAlertNotificationChannel =
  | "in-app"
  | "email"
  | "webhook";

export interface CacheAlertNotification {
  notificationId: string;
  alertId: string;
  severity: CacheAlert["severity"];
  resource: string;
  message: string;
  channel: CacheAlertNotificationChannel;
  createdAt: string;
}

export interface CacheAlertNotificationResult {
  success: boolean;
  notificationId: string;
  channel: CacheAlertNotificationChannel;
  error?: string;
}

export interface CacheAlertNotificationTransport {
  send(
    notification: CacheAlertNotification
  ): Promise<void>;
}

export interface CacheAlertNotificationOptions {
  channels: CacheAlertNotificationChannel[];
  minimumSeverity?: CacheAlert["severity"];
}

const SEVERITY_PRIORITY: Record<
  CacheAlert["severity"],
  number
> = {
  info: 1,
  warning: 2,
  critical: 3,
};

export class CacheAlertNotificationService {
  private readonly delivered = new Set<string>();

  constructor(
    private readonly transport: CacheAlertNotificationTransport,
    private readonly options: CacheAlertNotificationOptions
  ) {}

  async notify(
    alert: CacheAlert
  ): Promise<CacheAlertNotificationResult[]> {
    if (!this.meetsSeverityThreshold(alert)) {
      return [];
    }

    const results: CacheAlertNotificationResult[] = [];

    for (const channel of this.options.channels) {
      const notificationId = `${alert.id}:${channel}`;

      if (this.delivered.has(notificationId)) {
        continue;
      }

      const notification: CacheAlertNotification = {
        notificationId,
        alertId: alert.id,
        severity: alert.severity,
        resource: alert.resource,
        message: alert.message,
        channel,
        createdAt: new Date().toISOString(),
      };

      try {
        await this.transport.send(notification);

        this.delivered.add(notificationId);

        results.push({
          success: true,
          notificationId,
          channel,
        });
      } catch (error) {
        results.push({
          success: false,
          notificationId,
          channel,
          error:
            error instanceof Error
              ? error.message
              : "Notification delivery failed.",
        });
      }
    }

    return results;
  }

  hasBeenDelivered(
    alertId: string,
    channel: CacheAlertNotificationChannel
  ): boolean {
    return this.delivered.has(`${alertId}:${channel}`);
  }

  resetDeliveryTracking(): void {
    this.delivered.clear();
  }

  private meetsSeverityThreshold(
    alert: CacheAlert
  ): boolean {
    const minimum =
      this.options.minimumSeverity ?? "warning";

    return (
      SEVERITY_PRIORITY[alert.severity] >=
      SEVERITY_PRIORITY[minimum]
    );
  }
}

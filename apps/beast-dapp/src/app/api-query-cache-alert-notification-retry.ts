import type {
  CacheAlertNotification,
  CacheAlertNotificationResult,
  CacheAlertNotificationTransport,
} from "./api-query-cache-alert-notification";

export interface NotificationRetryPolicy {
  maximumAttempts: number;
  initialDelayMs: number;
  maximumDelayMs: number;
}

export interface NotificationRetryResult {
  notificationId: string;
  success: boolean;
  attempts: number;
  finalResult?: CacheAlertNotificationResult;
  error?: string;
}

export class CacheAlertNotificationRetryService {
  constructor(
    private readonly transport: CacheAlertNotificationTransport,
    private readonly policy: NotificationRetryPolicy
  ) {
    this.validatePolicy(policy);
  }

  async deliver(
    notification: CacheAlertNotification
  ): Promise<NotificationRetryResult> {
    let attempts = 0;
    let lastError = "Notification delivery failed.";

    while (attempts < this.policy.maximumAttempts) {
      attempts += 1;

      try {
        await this.transport.send(notification);

        const finalResult: CacheAlertNotificationResult = {
          success: true,
          notificationId: notification.notificationId,
          channel: notification.channel,
        };

        return {
          notificationId: notification.notificationId,
          success: true,
          attempts,
          finalResult,
        };
      } catch (error) {
        lastError =
          error instanceof Error
            ? error.message
            : "Unknown notification transport error.";

        if (attempts < this.policy.maximumAttempts) {
          await this.delay(this.calculateDelay(attempts));
        }
      }
    }

    return {
      notificationId: notification.notificationId,
      success: false,
      attempts,
      finalResult: {
        success: false,
        notificationId: notification.notificationId,
        channel: notification.channel,
        error: lastError,
      },
      error: lastError,
    };
  }

  private calculateDelay(attempt: number): number {
    const exponentialDelay =
      this.policy.initialDelayMs *
      Math.pow(2, attempt - 1);

    return Math.min(
      exponentialDelay,
      this.policy.maximumDelayMs
    );
  }

  private delay(milliseconds: number): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(resolve, milliseconds);
    });
  }

  private validatePolicy(
    policy: NotificationRetryPolicy
  ): void {
    if (
      !Number.isInteger(policy.maximumAttempts) ||
      policy.maximumAttempts < 1
    ) {
      throw new Error(
        "Maximum attempts must be a positive integer."
      );
    }

    if (
      !Number.isFinite(policy.initialDelayMs) ||
      policy.initialDelayMs < 0
    ) {
      throw new Error(
        "Initial retry delay must be non-negative."
      );
    }

    if (
      !Number.isFinite(policy.maximumDelayMs) ||
      policy.maximumDelayMs < policy.initialDelayMs
    ) {
      throw new Error(
        "Maximum retry delay must be at least the initial delay."
      );
    }
  }
}

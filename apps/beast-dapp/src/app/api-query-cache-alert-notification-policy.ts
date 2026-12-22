import type {
  CacheAlert,
} from "./api-query-cache-alerts";

import type {
  CacheAlertNotificationChannel,
} from "./api-query-cache-alert-notification";

export interface CacheAlertNotificationPolicy {
  enabled: boolean;
  minimumSeverity: CacheAlert["severity"];
  channels: CacheAlertNotificationChannel[];
  notifyOnRecovery: boolean;
  maximumAttempts: number;
  cooldownSeconds: number;
}

export interface CacheAlertNotificationPolicyContext {
  authenticated: boolean;
  authorized: boolean;
  environment: "development" | "staging" | "production";
}

export interface NotificationPolicyDecision {
  allowed: boolean;
  channels: CacheAlertNotificationChannel[];
  reason?: string;
}

const SEVERITY_PRIORITY: Record<
  CacheAlert["severity"],
  number
> = {
  info: 1,
  warning: 2,
  critical: 3,
};

const VALID_CHANNELS: CacheAlertNotificationChannel[] = [
  "in-app",
  "email",
  "webhook",
];

export class CacheAlertNotificationPolicyService {
  constructor(
    private readonly policy: CacheAlertNotificationPolicy
  ) {
    this.validatePolicy(policy);
  }

  evaluate(
    alert: CacheAlert,
    context: CacheAlertNotificationPolicyContext
  ): NotificationPolicyDecision {
    if (!this.policy.enabled) {
      return {
        allowed: false,
        channels: [],
        reason: "Alert notifications are disabled.",
      };
    }

    if (!context.authenticated || !context.authorized) {
      return {
        allowed: false,
        channels: [],
        reason: "Notification authorization is required.",
      };
    }

    if (
      SEVERITY_PRIORITY[alert.severity] <
      SEVERITY_PRIORITY[this.policy.minimumSeverity]
    ) {
      return {
        allowed: false,
        channels: [],
        reason: "Alert severity is below the notification threshold.",
      };
    }

    if (
      context.environment === "development" &&
      alert.severity !== "critical"
    ) {
      return {
        allowed: false,
        channels: [],
        reason: "Non-critical notifications are disabled in development.",
      };
    }

    return {
      allowed: true,
      channels: [...this.policy.channels],
    };
  }

  getPolicy(): CacheAlertNotificationPolicy {
    return {
      ...this.policy,
      channels: [...this.policy.channels],
    };
  }

  private validatePolicy(
    policy: CacheAlertNotificationPolicy
  ): void {
    if (
      !Number.isInteger(policy.maximumAttempts) ||
      policy.maximumAttempts < 1
    ) {
      throw new Error(
        "Maximum notification attempts must be a positive integer."
      );
    }

    if (
      !Number.isInteger(policy.cooldownSeconds) ||
      policy.cooldownSeconds < 0
    ) {
      throw new Error(
        "Notification cooldown must be a non-negative integer."
      );
    }

    if (
      policy.channels.some(
        (channel) => !VALID_CHANNELS.includes(channel)
      )
    ) {
      throw new Error(
        "Notification policy contains an unsupported channel."
      );
    }

    if (
      new Set(policy.channels).size !== policy.channels.length
    ) {
      throw new Error(
        "Notification channels cannot contain duplicates."
      );
    }
  }
}

import {
  CacheAlert
} from "./api-query-cache-alerts";

export interface CacheAlertHistoryOptions {
  maximumRecords?: number;
}

export interface CacheAlertHistorySummary {
  total: number;
  informational: number;
  warnings: number;
  critical: number;
  oldestAlertAt?: number;
  newestAlertAt?: number;
}

export class ApiQueryCacheAlertHistory {
  private readonly alerts: CacheAlert[] = [];
  private readonly maximumRecords: number;

  constructor(options: CacheAlertHistoryOptions = {}) {
    this.maximumRecords = options.maximumRecords ?? 1000;

    if (
      !Number.isInteger(this.maximumRecords) ||
      this.maximumRecords < 1
    ) {
      throw new Error(
        "Maximum alert history records must be a positive integer."
      );
    }
  }

  record(alert: CacheAlert): void {
    if (!alert.id || !alert.resource || !alert.message) {
      throw new Error("Invalid cache alert record.");
    }

    if (this.alerts.some((item) => item.id === alert.id)) {
      return;
    }

    this.alerts.push({
      ...alert
    });

    if (this.alerts.length > this.maximumRecords) {
      this.alerts.splice(
        0,
        this.alerts.length - this.maximumRecords
      );
    }
  }

  recordMany(alerts: CacheAlert[]): number {
    let recorded = 0;

    for (const alert of alerts) {
      const previousCount = this.alerts.length;
      this.record(alert);

      if (
        this.alerts.length !== previousCount ||
        this.alerts.some((item) => item.id === alert.id)
      ) {
        recorded += 1;
      }
    }

    return recorded;
  }

  getAll(): CacheAlert[] {
    return this.alerts.map((alert) => ({ ...alert }));
  }

  getByResource(resource: string): CacheAlert[] {
    return this.alerts
      .filter((alert) => alert.resource === resource)
      .map((alert) => ({ ...alert }));
  }

  getBySeverity(
    severity: CacheAlert["severity"]
  ): CacheAlert[] {
    return this.alerts
      .filter((alert) => alert.severity === severity)
      .map((alert) => ({ ...alert }));
  }

  getSummary(): CacheAlertHistorySummary {
    const timestamps = this.alerts.map(
      (alert) => alert.createdAt
    );

    return {
      total: this.alerts.length,
      informational: this.getBySeverity("info").length,
      warnings: this.getBySeverity("warning").length,
      critical: this.getBySeverity("critical").length,
      oldestAlertAt:
        timestamps.length > 0
          ? Math.min(...timestamps)
          : undefined,
      newestAlertAt:
        timestamps.length > 0
          ? Math.max(...timestamps)
          : undefined
    };
  }

  clear(): void {
    this.alerts.length = 0;
  }
}

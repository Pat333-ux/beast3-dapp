import {
  ApiQueryCacheDashboard,
  CacheDashboardSummary
} from "./api-query-cache-dashboard";

export type CacheAlertSeverity = "info" | "warning" | "critical";

export interface CacheAlert {
  id: string;
  severity: CacheAlertSeverity;
  resource: string;
  message: string;
  metric: string;
  observedValue: number;
  threshold: number;
  createdAt: number;
}

export interface CacheAlertThresholds {
  minimumHitRate: number;
  maximumLoadErrors: number;
  maximumAverageLoadDurationMs: number;
}

export interface CacheAlertEvaluation {
  evaluatedAt: number;
  alertCount: number;
  alerts: CacheAlert[];
}

const DEFAULT_THRESHOLDS: CacheAlertThresholds = {
  minimumHitRate: 0.5,
  maximumLoadErrors: 5,
  maximumAverageLoadDurationMs: 2000
};

export class ApiQueryCacheAlerts {
  private readonly thresholds: CacheAlertThresholds;

  constructor(
    private readonly dashboard: ApiQueryCacheDashboard,
    thresholds: Partial<CacheAlertThresholds> = {}
  ) {
    this.thresholds = {
      ...DEFAULT_THRESHOLDS,
      ...thresholds
    };

    this.validateThresholds();
  }

  evaluate(): CacheAlertEvaluation {
    const summary = this.dashboard.generateSummary();
    const alerts = this.evaluateSummary(summary);

    return {
      evaluatedAt: Date.now(),
      alertCount: alerts.length,
      alerts
    };
  }

  private evaluateSummary(
    summary: CacheDashboardSummary
  ): CacheAlert[] {
    const alerts: CacheAlert[] = [];

    for (const resource of summary.resources) {
      const metrics = resource.metrics;

      if (
        metrics.hits + metrics.misses >= 10 &&
        metrics.hitRate < this.thresholds.minimumHitRate
      ) {
        alerts.push(
          this.createAlert(
            "warning",
            resource.id,
            "Cache hit rate is below the configured threshold.",
            "hitRate",
            metrics.hitRate,
            this.thresholds.minimumHitRate
          )
        );
      }

      if (
        metrics.loadErrors >= this.thresholds.maximumLoadErrors
      ) {
        alerts.push(
          this.createAlert(
            "critical",
            resource.id,
            "Cache loading errors reached the configured threshold.",
            "loadErrors",
            metrics.loadErrors,
            this.thresholds.maximumLoadErrors
          )
        );
      }

      if (
        metrics.averageLoadDurationMs >
        this.thresholds.maximumAverageLoadDurationMs
      ) {
        alerts.push(
          this.createAlert(
            "warning",
            resource.id,
            "Average cache loading duration is too high.",
            "averageLoadDurationMs",
            metrics.averageLoadDurationMs,
            this.thresholds.maximumAverageLoadDurationMs
          )
        );
      }
    }

    return alerts;
  }

  private createAlert(
    severity: CacheAlertSeverity,
    resource: string,
    message: string,
    metric: string,
    observedValue: number,
    threshold: number
  ): CacheAlert {
    return {
      id: this.createId(),
      severity,
      resource,
      message,
      metric,
      observedValue,
      threshold,
      createdAt: Date.now()
    };
  }

  private createId(): string {
    return `cache-alert-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 10)}`;
  }

  private validateThresholds(): void {
    const values = Object.values(this.thresholds);

    if (
      values.some(
        (value) =>
          !Number.isFinite(value) || value < 0
      ) ||
      this.thresholds.minimumHitRate > 1
    ) {
      throw new Error("Cache alert thresholds are invalid.");
    }
  }
}

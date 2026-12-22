import {
  ApiQueryCacheAlerts,
  CacheAlertEvaluation
} from "./api-query-cache-alerts";

import {
  ApiQueryCacheAlertHistory
} from "./api-query-cache-alert-history";

export interface CacheAlertManagerOptions {
  criticalAlertLimit?: number;
  warningAlertLimit?: number;
}

export interface CacheAlertManagerResult {
  evaluation: CacheAlertEvaluation;
  recordedCount: number;
  escalationRequired: boolean;
  criticalCount: number;
  warningCount: number;
}

export class ApiQueryCacheAlertManager {
  private readonly criticalAlertLimit: number;
  private readonly warningAlertLimit: number;

  constructor(
    private readonly evaluator: ApiQueryCacheAlerts,
    private readonly history: ApiQueryCacheAlertHistory,
    options: CacheAlertManagerOptions = {}
  ) {
    this.criticalAlertLimit =
      options.criticalAlertLimit ?? 1;

    this.warningAlertLimit =
      options.warningAlertLimit ?? 5;

    if (
      !Number.isInteger(this.criticalAlertLimit) ||
      this.criticalAlertLimit < 1 ||
      !Number.isInteger(this.warningAlertLimit) ||
      this.warningAlertLimit < 1
    ) {
      throw new Error(
        "Alert manager thresholds must be positive integers."
      );
    }
  }

  evaluateAndRecord(): CacheAlertManagerResult {
    const evaluation = this.evaluator.evaluate();

    const recordedCount = this.history.recordMany(
      evaluation.alerts
    );

    const criticalCount = evaluation.alerts.filter(
      (alert) => alert.severity === "critical"
    ).length;

    const warningCount = evaluation.alerts.filter(
      (alert) => alert.severity === "warning"
    ).length;

    return {
      evaluation,
      recordedCount,
      escalationRequired:
        criticalCount >= this.criticalAlertLimit ||
        warningCount >= this.warningAlertLimit,
      criticalCount,
      warningCount
    };
  }

  getHistory(): ApiQueryCacheAlertHistory {
    return this.history;
  }
}

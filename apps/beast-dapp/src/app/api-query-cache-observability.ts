export type CacheMetricType =
  | "hit"
  | "miss"
  | "write"
  | "delete"
  | "invalidation"
  | "expiration"
  | "load-error";

export interface CacheMetric {
  type: CacheMetricType;
  resource: string;
  timestamp: number;
  durationMs?: number;
}

export interface CacheResourceMetrics {
  resource: string;
  hits: number;
  misses: number;
  writes: number;
  deletes: number;
  invalidations: number;
  expirations: number;
  loadErrors: number;
  averageLoadDurationMs: number;
  hitRate: number;
}

export class ApiQueryCacheObservability {
  private readonly metrics: CacheMetric[] = [];
  private readonly maximumRecords: number;

  constructor(maximumRecords = 5000) {
    if (
      !Number.isInteger(maximumRecords) ||
      maximumRecords < 1
    ) {
      throw new Error(
        "Maximum metric records must be a positive integer."
      );
    }

    this.maximumRecords = maximumRecords;
  }

  record(metric: CacheMetric): void {
    if (!metric.resource.trim()) {
      throw new Error("Metric resource is required.");
    }

    if (
      metric.durationMs !== undefined &&
      (!Number.isFinite(metric.durationMs) ||
        metric.durationMs < 0)
    ) {
      throw new Error("Metric duration is invalid.");
    }

    this.metrics.push({
      ...metric,
      timestamp: Date.now()
    });

    if (this.metrics.length > this.maximumRecords) {
      this.metrics.splice(
        0,
        this.metrics.length - this.maximumRecords
      );
    }
  }

  getMetrics(
    resource?: string
  ): CacheMetric[] {
    return this.metrics
      .filter(
        (metric) =>
          resource === undefined ||
          metric.resource === resource
      )
      .map((metric) => ({ ...metric }));
  }

  getResourceSummary(
    resource: string
  ): CacheResourceMetrics {
    const records = this.getMetrics(resource);

    const count = (type: CacheMetricType) =>
      records.filter((record) => record.type === type).length;

    const durations = records
      .filter(
        (record) =>
          record.type === "load-error" ||
          record.type === "miss"
      )
      .map((record) => record.durationMs)
      .filter(
        (value): value is number =>
          value !== undefined
      );

    const hits = count("hit");
    const misses = count("miss");
    const totalReads = hits + misses;

    return {
      resource,
      hits,
      misses,
      writes: count("write"),
      deletes: count("delete"),
      invalidations: count("invalidation"),
      expirations: count("expiration"),
      loadErrors: count("load-error"),
      averageLoadDurationMs:
        durations.length === 0
          ? 0
          : durations.reduce(
              (total, value) => total + value,
              0
            ) / durations.length,
      hitRate:
        totalReads === 0
          ? 0
          : hits / totalReads
    };
  }

  clear(): void {
    this.metrics.length = 0;
  }

  getRecordCount(): number {
    return this.metrics.length;
  }
}

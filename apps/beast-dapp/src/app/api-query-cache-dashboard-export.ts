import {
  ApiQueryCacheDashboard,
  CacheDashboardSummary
} from "./api-query-cache-dashboard";

export type CacheExportFormat = "json" | "csv";

export interface CacheExportOptions {
  format: CacheExportFormat;
  includeSensitiveResources?: boolean;
}

export interface CacheExportResult {
  filename: string;
  contentType: string;
  content: string;
  generatedAt: number;
  recordCount: number;
}

export class ApiQueryCacheDashboardExport {
  constructor(
    private readonly dashboard: ApiQueryCacheDashboard
  ) {}

  export(
    options: CacheExportOptions
  ): CacheExportResult {
    const summary = this.dashboard.generateSummary();

    const filtered = this.filterSummary(
      summary,
      options.includeSensitiveResources ?? false
    );

    const content =
      options.format === "csv"
        ? this.toCsv(filtered)
        : JSON.stringify(filtered, null, 2);

    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, "-");

    return {
      filename: `beast-cache-report-${timestamp}.${options.format}`,
      contentType:
        options.format === "csv"
          ? "text/csv;charset=utf-8"
          : "application/json;charset=utf-8",
      content,
      generatedAt: Date.now(),
      recordCount: filtered.resources.length
    };
  }

  private filterSummary(
    summary: CacheDashboardSummary,
    includeSensitive: boolean
  ): CacheDashboardSummary {
    const resources = summary.resources.filter(
      (resource) =>
        includeSensitive || !resource.sensitive
    );

    return {
      ...summary,
      resourceCount: resources.length,
      resources
    };
  }

  private toCsv(summary: CacheDashboardSummary): string {
    const headers = [
      "Resource",
      "Category",
      "Sensitive",
      "Hits",
      "Misses",
      "Writes",
      "Deletes",
      "Invalidations",
      "Expirations",
      "Load Errors",
      "Average Load Duration (ms)",
      "Hit Rate"
    ];

    const rows = summary.resources.map((resource) => {
      const metrics = resource.metrics;

      return [
        resource.id,
        resource.category,
        resource.sensitive,
        metrics.hits,
        metrics.misses,
        metrics.writes,
        metrics.deletes,
        metrics.invalidations,
        metrics.expirations,
        metrics.loadErrors,
        metrics.averageLoadDurationMs,
        metrics.hitRate
      ];
    });

    return [
      headers,
      ...rows
    ]
      .map((row) =>
        row.map((value) => this.escapeCsv(value)).join(",")
      )
      .join("\r\n");
  }

  private escapeCsv(value: unknown): string {
    const text = String(value ?? "");

    return `"${text.replace(/"/g, '""')}"`;
  }
}

import {
  ApiQueryCacheObservability,
  CacheResourceMetrics
} from "./api-query-cache-observability";

import {
  ApiQueryCacheResourceRegistry
} from "./api-query-cache-resource-registry";

export interface CacheDashboardResource {
  id: string;
  category: string;
  sensitive: boolean;
  metrics: CacheResourceMetrics;
}

export interface CacheDashboardSummary {
  generatedAt: number;
  resourceCount: number;
  totalHits: number;
  totalMisses: number;
  totalWrites: number;
  totalLoadErrors: number;
  overallHitRate: number;
  resources: CacheDashboardResource[];
}

export class ApiQueryCacheDashboard {
  constructor(
    private readonly observability: ApiQueryCacheObservability,
    private readonly registry: ApiQueryCacheResourceRegistry
  ) {}

  generateSummary(): CacheDashboardSummary {
    const resources = this.registry.getAll();

    const dashboardResources = resources.map((resource) => ({
      id: resource.id,
      category: resource.category,
      sensitive: resource.sensitive,
      metrics: this.observability.getResourceSummary(
        resource.id
      )
    }));

    const totals = dashboardResources.reduce(
      (result, resource) => ({
        hits: result.hits + resource.metrics.hits,
        misses: result.misses + resource.metrics.misses,
        writes: result.writes + resource.metrics.writes,
        errors: result.errors + resource.metrics.loadErrors
      }),
      {
        hits: 0,
        misses: 0,
        writes: 0,
        errors: 0
      }
    );

    const totalReads = totals.hits + totals.misses;

    return {
      generatedAt: Date.now(),
      resourceCount: dashboardResources.length,
      totalHits: totals.hits,
      totalMisses: totals.misses,
      totalWrites: totals.writes,
      totalLoadErrors: totals.errors,
      overallHitRate:
        totalReads === 0
          ? 0
          : totals.hits / totalReads,
      resources: dashboardResources
    };
  }

  getResourceDetails(
    resourceId: string
  ): CacheDashboardResource | undefined {
    const definition = this.registry.get(resourceId);

    if (!definition) {
      return undefined;
    }

    return {
      id: definition.id,
      category: definition.category,
      sensitive: definition.sensitive,
      metrics: this.observability.getResourceSummary(
        resourceId
      )
    };
  }
}

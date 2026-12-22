
/**
 * BEAST 3.0 — API Query Cache Factory
 *
 * Creates and manages dedicated cache instances for
 * different BEAST 3.0 application resources.
 *
 * Security:
 * - Caches are intended for non-sensitive application data.
 * - Cache namespaces are organizational boundaries, not
 *   authorization boundaries.
 * - Sensitive resident and member records must not be
 *   stored in these general-purpose caches.
 */

import {
  ApiQueryCacheAdapter
} from "./api-query-cache-adapter";

export type ApiCacheResource =
  | "public-reference"
  | "governance"
  | "lucr-public"
  | "application-metadata"
  | "dashboard-summary";

export interface ApiCacheFactoryOptions {
  defaultTtlMs?: number;
  maximumEntries?: number;
}

export interface ApiCacheConfiguration {
  resource: ApiCacheResource;
  ttlMs: number;
  maximumEntries: number;
}

const DEFAULT_CONFIGURATIONS: Record<
  ApiCacheResource,
  ApiCacheConfiguration
> = {
  "public-reference": {
    resource: "public-reference",
    ttlMs: 60_000,
    maximumEntries: 100
  },
  governance: {
    resource: "governance",
    ttlMs: 30_000,
    maximumEntries: 100
  },
  "lucr-public": {
    resource: "lucr-public",
    ttlMs: 15_000,
    maximumEntries: 100
  },
  "application-metadata": {
    resource: "application-metadata",
    ttlMs: 30_000,
    maximumEntries: 50
  },
  "dashboard-summary": {
    resource: "dashboard-summary",
    ttlMs: 10_000,
    maximumEntries: 25
  }
};

export class ApiQueryCacheFactory {
  private readonly caches = new Map<
    ApiCacheResource,
    ApiQueryCacheAdapter<unknown>
  >();

  private readonly configurations: Record<
    ApiCacheResource,
    ApiCacheConfiguration
  >;

  constructor(options: ApiCacheFactoryOptions = {}) {
    this.configurations = Object.fromEntries(
      Object.entries(DEFAULT_CONFIGURATIONS).map(
        ([resource, configuration]) => [
          resource,
          {
            ...configuration,
            ttlMs:
              options.defaultTtlMs ??
              configuration.ttlMs,
            maximumEntries:
              options.maximumEntries ??
              configuration.maximumEntries
          }
        ]
      )
    ) as Record<ApiCacheResource, ApiCacheConfiguration>;
  }

  getCache<T>(
    resource: ApiCacheResource
  ): ApiQueryCacheAdapter<T> {
    const existing = this.caches.get(resource);

    if (existing) {
      return existing as ApiQueryCacheAdapter<T>;
    }

    const configuration = this.configurations[resource];

    const cache = new ApiQueryCacheAdapter<unknown>({
      defaultTtlMs: configuration.ttlMs,
      maximumEntries: configuration.maximumEntries
    });

    this.caches.set(resource, cache);

    return cache as ApiQueryCacheAdapter<T>;
  }

  getConfiguration(
    resource: ApiCacheResource
  ): ApiCacheConfiguration {
    return { ...this.configurations[resource] };
  }

  clearResource(resource: ApiCacheResource): void {
    this.caches.get(resource)?.clear();
  }

  clearAll(): void {
    for (const cache of this.caches.values()) {
      cache.clear();
    }
  }

  getResourceStatistics(): Array<{
    resource: ApiCacheResource;
    entries: number;
    ttlMs: number;
    maximumEntries: number;
  }> {
    return Object.values(this.configurations).map(
      (configuration) => ({
        resource: configuration.resource,
        entries:
          this.caches.get(configuration.resource)?.size ?? 0,
        ttlMs: configuration.ttlMs,
        maximumEntries: configuration.maximumEntries
      })
    );
  }
}

export const apiQueryCacheFactory =
  new ApiQueryCacheFactory();

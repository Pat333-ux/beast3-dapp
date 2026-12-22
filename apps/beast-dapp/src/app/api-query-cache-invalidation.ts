
/**
 * BEAST 3.0 — API Query Cache Invalidation
 *
 * Provides controlled invalidation of cached API query results.
 *
 * Supports resource-level, namespace-level, and full-cache
 * invalidation when application data changes.
 *
 * Security:
 * - Cache invalidation does not replace authorization.
 * - Sensitive data must not be stored in general-purpose caches.
 * - Backend data remains the authoritative source.
 */

export interface CacheInvalidationEvent {
  type: "resource" | "namespace" | "all";
  target?: string;
  timestamp: number;
  reason: string;
}

export interface CacheInvalidationResult {
  invalidated: number;
  event: CacheInvalidationEvent;
}

export interface CacheInvalidationOptions {
  namespace?: string;
  reason?: string;
}

export interface CacheInvalidatable {
  delete(key: string): boolean;
  clear(): void;
  readonly size: number;
}

export class ApiQueryCacheInvalidator {
  private readonly history: CacheInvalidationEvent[] = [];

  constructor(
    private readonly cache: CacheInvalidatable,
    private readonly maximumHistory = 100
  ) {}

  invalidateResource(
    resource: string,
    options: CacheInvalidationOptions = {}
  ): CacheInvalidationResult {
    const target = resource.trim().toLowerCase();

    if (!target) {
      throw new Error("Resource name cannot be empty.");
    }

    const reason = options.reason?.trim() || "resource-updated";
    const prefix = options.namespace
      ? `${options.namespace.toLowerCase()}:`
      : "";

    const resourcePrefix = `${prefix}${target}:`;
    const invalidated = this.invalidateMatching(
      (key) => key.startsWith(resourcePrefix)
    );

    return this.record({
      type: "resource",
      target,
      timestamp: Date.now(),
      reason
    }, invalidated);
  }

  invalidateNamespace(
    namespace: string,
    reason = "namespace-updated"
  ): CacheInvalidationResult {
    const target = namespace.trim().toLowerCase();

    if (!target) {
      throw new Error("Namespace cannot be empty.");
    }

    const prefix = `${target}:`;

    const invalidated = this.invalidateMatching(
      (key) => key.startsWith(prefix)
    );

    return this.record({
      type: "namespace",
      target,
      timestamp: Date.now(),
      reason
    }, invalidated);
  }

  invalidateAll(
    reason = "full-cache-reset"
  ): CacheInvalidationResult {
    const invalidated = this.cache.size;

    this.cache.clear();

    return this.record({
      type: "all",
      timestamp: Date.now(),
      reason
    }, invalidated);
  }

  getHistory(): CacheInvalidationEvent[] {
    return this.history.map((event) => ({ ...event }));
  }

  clearHistory(): void {
    this.history.length = 0;
  }

  private invalidateMatching(
    predicate: (key: string) => boolean
  ): number {
    // Cache implementations can expose keys through an optional
    // keys() method. Without it, use explicit resource deletion
    // through the cache adapter.
    const keyedCache = this.cache as CacheInvalidatable & {
      keys?: () => Iterable<string>;
    };

    if (!keyedCache.keys) {
      return 0;
    }

    let invalidated = 0;

    for (const key of keyedCache.keys()) {
      if (predicate(key) && this.cache.delete(key)) {
        invalidated += 1;
      }
    }

    return invalidated;
  }

  private record(
    event: CacheInvalidationEvent,
    invalidated: number
  ): CacheInvalidationResult {
    this.history.push(event);

    while (this.history.length > this.maximumHistory) {
      this.history.shift();
    }

    return {
      invalidated,
      event: { ...event }
    };
  }
}

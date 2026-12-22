import { ApiQueryCacheAdapter } from "./api-query-cache-adapter";
import { ApiQueryCacheEvents } from "./api-query-cache-events";

export type CacheServiceEventType =
  | "cache-hit"
  | "cache-miss"
  | "cache-set"
  | "cache-delete"
  | "cache-invalidated"
  | "cache-cleared"
  | "cache-load-error";

export interface CacheServiceEvent {
  type: CacheServiceEventType;
  key?: string;
  resource?: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface CacheServiceOptions {
  defaultTtlMs?: number;
  namespace?: string;
}

export class ApiQueryCacheService<T> {
  private readonly cache: ApiQueryCacheAdapter<T>;
  private readonly events: ApiQueryCacheEvents;
  private readonly defaultTtlMs: number;
  private readonly namespace: string;

  constructor(
    cache: ApiQueryCacheAdapter<T>,
    events: ApiQueryCacheEvents,
    options: CacheServiceOptions = {}
  ) {
    this.cache = cache;
    this.events = events;
    this.defaultTtlMs = options.defaultTtlMs ?? 60_000;
    this.namespace = options.namespace ?? "beast-api";
  }

  get(key: string, resource?: string): T | undefined {
    const value = this.cache.get(this.createKey(key));

    this.emit({
      type: value === undefined ? "cache-miss" : "cache-hit",
      key,
      resource
    });

    return value;
  }

  set(
    key: string,
    value: T,
    ttlMs = this.defaultTtlMs,
    resource?: string
  ): void {
    if (!key.trim()) {
      throw new Error("Cache key is required.");
    }

    if (!Number.isFinite(ttlMs) || ttlMs <= 0) {
      throw new Error("Cache TTL must be a positive number.");
    }

    this.cache.set(this.createKey(key), value, ttlMs);

    this.emit({
      type: "cache-set",
      key,
      resource,
      metadata: { ttlMs }
    });
  }

  async getOrLoad(
    key: string,
    loader: () => Promise<T>,
    options: {
      ttlMs?: number;
      resource?: string;
    } = {}
  ): Promise<T> {
    const cached = this.get(key, options.resource);

    if (cached !== undefined) {
      return cached;
    }

    try {
      const loaded = await loader();

      this.set(
        key,
        loaded,
        options.ttlMs ?? this.defaultTtlMs,
        options.resource
      );

      return loaded;
    } catch (error) {
      this.emit({
        type: "cache-load-error",
        key,
        resource: options.resource,
        metadata: {
          message:
            error instanceof Error
              ? error.message
              : "Unknown cache loader error"
        }
      });

      throw error;
    }
  }

  delete(key: string, resource?: string): boolean {
    const deleted = this.cache.delete(this.createKey(key));

    if (deleted) {
      this.emit({
        type: "cache-delete",
        key,
        resource
      });
    }

    return deleted;
  }

  invalidateKeys(
    keys: string[],
    reason = "Explicit cache invalidation",
    resource?: string
  ): number {
    const uniqueKeys = [...new Set(keys)];
    let invalidated = 0;

    for (const key of uniqueKeys) {
      if (this.delete(key, resource)) {
        invalidated += 1;
      }
    }

    this.emit({
      type: "cache-invalidated",
      resource,
      metadata: {
        count: invalidated,
        reason
      }
    });

    return invalidated;
  }

  clear(reason = "Cache cleared"): void {
    const previousSize = this.cache.size();

    this.cache.clear();

    this.emit({
      type: "cache-cleared",
      metadata: {
        previousSize,
        reason
      }
    });
  }

  getSize(): number {
    return this.cache.size();
  }

  getNamespace(): string {
    return this.namespace;
  }

  private createKey(key: string): string {
    return `${this.namespace}:${key}`;
  }

  private emit(
    event: Omit<CacheServiceEvent, "timestamp">
  ): void {
    this.events.emit({
      type: event.type,
      key: event.key,
      resource: event.resource,
      metadata: event.metadata
    });
  }
}


/**
 * BEAST 3.0 — API Query Cache Adapter
 *
 * Extends the in-memory query cache with key enumeration
 * and resource-aware invalidation support.
 *
 * This adapter provides a consistent interface between
 * the query cache and its invalidation manager.
 */

import {
  ApiQueryCache
} from "./api-query-cache";

export interface ApiCacheAdapterOptions {
  defaultTtlMs?: number;
  maximumEntries?: number;
}

export class ApiQueryCacheAdapter<T> {
  private readonly cache: ApiQueryCache<T>;

  constructor(options: ApiCacheAdapterOptions = {}) {
    this.cache = new ApiQueryCache<T>(options);
  }

  set(
    key: string,
    data: T,
    ttlMs?: number
  ): void {
    this.cache.set(key, data, ttlMs);
  }

  get(key: string): T | undefined {
    return this.cache.get(key);
  }

  has(key: string): boolean {
    return this.cache.has(key);
  }

  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  keys(): string[] {
    return this.cacheKeys();
  }

  get size(): number {
    return this.cache.size;
  }

  removeExpired(): number {
    return this.cache.removeExpired();
  }

  private cacheKeys(): string[] {
    // The underlying cache exposes its current keys through
    // this adapter without exposing its internal Map directly.
    return this.cache.getKeys();
  }
}


/**
 * BEAST 3.0 — API Query Cache
 *
 * Provides a lightweight in-memory cache for API query results.
 *
 * Intended for non-sensitive, short-lived application data.
 * Private resident records and authentication data must not
 * be stored in this cache.
 */

export interface QueryCacheEntry<T> {
  key: string;
  data: T;
  createdAt: number;
  expiresAt: number;
}

export interface QueryCacheOptions {
  defaultTtlMs?: number;
  maximumEntries?: number;
}

const DEFAULT_TTL_MS = 30_000;
const DEFAULT_MAXIMUM_ENTRIES = 100;

export class ApiQueryCache<T> {
  private readonly entries = new Map<
    string,
    QueryCacheEntry<T>
  >();

  private readonly ttlMs: number;
  private readonly maximumEntries: number;

  constructor(options: QueryCacheOptions = {}) {
    this.ttlMs = Math.max(
      0,
      options.defaultTtlMs ?? DEFAULT_TTL_MS
    );

    this.maximumEntries = Math.max(
      1,
      Math.floor(
        options.maximumEntries ?? DEFAULT_MAXIMUM_ENTRIES
      )
    );
  }

  set(
    key: string,
    data: T,
    ttlMs = this.ttlMs
  ): void {
    if (!key.trim()) {
      throw new Error("Cache key cannot be empty.");
    }

    if (ttlMs <= 0) {
      this.delete(key);
      return;
    }

    this.removeExpired();

    this.entries.delete(key);

    while (this.entries.size >= this.maximumEntries) {
      const oldestKey = this.entries.keys().next().value;

      if (oldestKey === undefined) {
        break;
      }

      this.entries.delete(oldestKey);
    }

    const now = Date.now();

    this.entries.set(key, {
      key,
      data,
      createdAt: now,
      expiresAt: now + ttlMs
    });
  }

  get(key: string): T | undefined {
    const entry = this.entries.get(key);

    if (!entry) {
      return undefined;
    }

    if (Date.now() >= entry.expiresAt) {
      this.entries.delete(key);
      return undefined;
    }

    // Refresh insertion order for simple LRU behavior.
    this.entries.delete(key);
    this.entries.set(key, entry);

    return entry.data;
  }

  has(key: string): boolean {
    return this.get(key) !== undefined;
  }

  delete(key: string): boolean {
    return this.entries.delete(key);
  }

  clear(): void {
    this.entries.clear();
  }

  removeExpired(): number {
    const now = Date.now();
    let removed = 0;

    for (const [key, entry] of this.entries) {
      if (now >= entry.expiresAt) {
        this.entries.delete(key);
        removed += 1;
      }
    }

    return removed;
  }

  get size(): number {
    this.removeExpired();
    return this.entries.size;
  }

  getEntryMetadata(
    key: string
  ): Omit<QueryCacheEntry<T>, "data"> | undefined {
    const entry = this.entries.get(key);

    if (!entry || Date.now() >= entry.expiresAt) {
      this.entries.delete(key);
      return undefined;
    }

    return {
      key: entry.key,
      createdAt: entry.createdAt,
      expiresAt: entry.expiresAt
    };
  }
}

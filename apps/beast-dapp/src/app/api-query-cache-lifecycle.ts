export type CacheLifecycleState =
  | "created"
  | "active"
  | "expired"
  | "invalidated"
  | "disposed";

export interface CacheLifecycleEntry {
  key: string;
  resource: string;
  state: CacheLifecycleState;
  createdAt: number;
  expiresAt: number;
  updatedAt: number;
}

export interface CacheLifecycleOptions {
  ttlMs: number;
  resource: string;
}

export class ApiQueryCacheLifecycle {
  private readonly entries = new Map<
    string,
    CacheLifecycleEntry
  >();

  register(
    key: string,
    options: CacheLifecycleOptions
  ): CacheLifecycleEntry {
    this.validateKey(key);
    this.validateTtl(options.ttlMs);
    this.validateKey(options.resource);

    const now = Date.now();

    const entry: CacheLifecycleEntry = {
      key,
      resource: options.resource,
      state: "active",
      createdAt: now,
      expiresAt: now + options.ttlMs,
      updatedAt: now
    };

    this.entries.set(key, entry);

    return { ...entry };
  }

  get(key: string): CacheLifecycleEntry | undefined {
    const entry = this.entries.get(key);

    if (!entry) {
      return undefined;
    }

    if (
      entry.state === "active" &&
      Date.now() >= entry.expiresAt
    ) {
      entry.state = "expired";
      entry.updatedAt = Date.now();
    }

    return { ...entry };
  }

  invalidate(key: string): boolean {
    const entry = this.entries.get(key);

    if (!entry || entry.state === "disposed") {
      return false;
    }

    entry.state = "invalidated";
    entry.updatedAt = Date.now();

    return true;
  }

  dispose(key: string): boolean {
    const entry = this.entries.get(key);

    if (!entry) {
      return false;
    }

    entry.state = "disposed";
    entry.updatedAt = Date.now();

    this.entries.delete(key);

    return true;
  }

  getByResource(resource: string): CacheLifecycleEntry[] {
    return [...this.entries.values()]
      .filter((entry) => entry.resource === resource)
      .map((entry) => this.get(entry.key))
      .filter(
        (entry): entry is CacheLifecycleEntry =>
          entry !== undefined
      );
  }

  cleanupExpired(): number {
    let removed = 0;
    const now = Date.now();

    for (const [key, entry] of this.entries) {
      if (
        entry.state === "expired" ||
        (
          entry.state === "active" &&
          now >= entry.expiresAt
        )
      ) {
        this.entries.delete(key);
        removed += 1;
      }
    }

    return removed;
  }

  getCount(): number {
    return this.entries.size;
  }

  private validateKey(value: string): void {
    if (
      typeof value !== "string" ||
      value.trim().length === 0 ||
      value.length > 500
    ) {
      throw new Error("Cache lifecycle identifier is invalid.");
    }
  }

  private validateTtl(ttlMs: number): void {
    if (!Number.isFinite(ttlMs) || ttlMs <= 0) {
      throw new Error("Cache lifecycle TTL must be positive.");
    }
  }
}

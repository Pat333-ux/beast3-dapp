import { ApiQueryCacheService } from "./api-query-cache-service";

export interface CacheRequestOptions {
  ttlMs?: number;
  resource?: string;
  forceRefresh?: boolean;
}

export interface CacheRequestResult<T> {
  data: T;
  source: "cache" | "loader";
  loadedAt: number;
}

export class ApiQueryCacheRequestCoordinator<T> {
  private readonly cache: ApiQueryCacheService<T>;
  private readonly inFlight = new Map<string, Promise<T>>();

  constructor(cache: ApiQueryCacheService<T>) {
    this.cache = cache;
  }

  async execute(
    key: string,
    loader: () => Promise<T>,
    options: CacheRequestOptions = {}
  ): Promise<CacheRequestResult<T>> {
    if (!key.trim()) {
      throw new Error("A request cache key is required.");
    }

    if (!options.forceRefresh) {
      const cached = this.cache.get(key, options.resource);

      if (cached !== undefined) {
        return {
          data: cached,
          source: "cache",
          loadedAt: Date.now()
        };
      }
    }

    const requestKey = this.createRequestKey(key);

    let request = this.inFlight.get(requestKey);

    if (!request) {
      request = this.loadAndCache(key, loader, options);
      this.inFlight.set(requestKey, request);

      request.finally(() => {
        if (this.inFlight.get(requestKey) === request) {
          this.inFlight.delete(requestKey);
        }
      }).catch(() => undefined);
    }

    const data = await request;

    return {
      data,
      source: "loader",
      loadedAt: Date.now()
    };
  }

  cancelTracking(key: string): boolean {
    return this.inFlight.delete(this.createRequestKey(key));
  }

  getPendingRequestCount(): number {
    return this.inFlight.size;
  }

  private async loadAndCache(
    key: string,
    loader: () => Promise<T>,
    options: CacheRequestOptions
  ): Promise<T> {
    const data = await loader();

    this.cache.set(
      key,
      data,
      options.ttlMs,
      options.resource
    );

    return data;
  }

  private createRequestKey(key: string): string {
    return key.trim();
  }
}

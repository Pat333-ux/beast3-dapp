import {
  ApiQueryCacheSecurityPolicy,
  CacheSecurityContext
} from "./api-query-cache-security-policy";

import {
  ApiQueryCacheService
} from "./api-query-cache-service";

export class ApiQueryCacheGuard<T> {
  constructor(
    private readonly cache: ApiQueryCacheService<T>,
    private readonly security: ApiQueryCacheSecurityPolicy
  ) {}

  get(
    resourceId: string,
    key: string,
    context: CacheSecurityContext
  ): T | undefined {
    this.security.assertAllowed(resourceId, context);

    return this.cache.get(key, resourceId);
  }

  set(
    resourceId: string,
    key: string,
    value: T,
    context: CacheSecurityContext,
    ttlMs?: number
  ): void {
    this.security.assertAllowed(resourceId, context);

    this.cache.set(key, value, ttlMs, resourceId);
  }

  delete(
    resourceId: string,
    key: string,
    context: CacheSecurityContext
  ): boolean {
    this.security.assertAllowed(resourceId, context);

    return this.cache.delete(key, resourceId);
  }

  clear(
    context: CacheSecurityContext
  ): void {
    if (!context.authenticated) {
      throw new Error(
        "Authentication is required to clear application cache entries."
      );
    }

    this.cache.clear("Authorized cache guard clear operation");
  }
}

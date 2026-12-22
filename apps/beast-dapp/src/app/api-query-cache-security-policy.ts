import {
  ApiQueryCacheResourceRegistry
} from "./api-query-cache-resource-registry";

export interface CacheSecurityDecision {
  allowed: boolean;
  resource: string;
  reason: string;
  checkedAt: number;
}

export interface CacheSecurityContext {
  authenticated: boolean;
  userId?: string;
  role?: string;
  privateDataRequested?: boolean;
}

export class ApiQueryCacheSecurityPolicy {
  constructor(
    private readonly registry: ApiQueryCacheResourceRegistry
  ) {}

  evaluate(
    resourceId: string,
    context: CacheSecurityContext
  ): CacheSecurityDecision {
    const resource = this.registry.get(resourceId);

    if (!resource) {
      return this.deny(
        resourceId,
        "Resource is not registered."
      );
    }

    if (resource.sensitive) {
      return this.deny(
        resourceId,
        "Sensitive resources cannot use the ordinary application cache."
      );
    }

    if (context.privateDataRequested) {
      return this.deny(
        resourceId,
        "Private data must use an appropriately protected data-access path."
      );
    }

    if (!context.authenticated && context.userId) {
      return this.deny(
        resourceId,
        "An unauthenticated request cannot identify an authenticated user."
      );
    }

    return {
      allowed: true,
      resource: resourceId,
      reason: "Resource is approved for non-sensitive caching.",
      checkedAt: Date.now()
    };
  }

  assertAllowed(
    resourceId: string,
    context: CacheSecurityContext
  ): void {
    const decision = this.evaluate(resourceId, context);

    if (!decision.allowed) {
      throw new Error(
        `Cache access denied for ${resourceId}: ${decision.reason}`
      );
    }
  }

  private deny(
    resource: string,
    reason: string
  ): CacheSecurityDecision {
    return {
      allowed: false,
      resource,
      reason,
      checkedAt: Date.now()
    };
  }
}

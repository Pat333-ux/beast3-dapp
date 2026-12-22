export type CacheScopeType =
  | "public"
  | "tenant"
  | "user"
  | "session";

export interface CacheScope {
  type: CacheScopeType;
  tenantId?: string;
  userId?: string;
  sessionId?: string;
}

export interface CacheScopeContext {
  authenticated: boolean;
  tenantId?: string;
  userId?: string;
  sessionId?: string;
}

export class ApiQueryCacheScope {
  createScopeKey(
    resourceId: string,
    context: CacheScopeContext,
    type: CacheScopeType
  ): string {
    this.validate(resourceId, "Resource ID");

    switch (type) {
      case "public":
        return `public:${encodeURIComponent(resourceId)}`;

      case "tenant":
        this.requireAuthenticated(context);
        this.validate(context.tenantId, "Tenant ID");

        return [
          "tenant",
          encodeURIComponent(context.tenantId!),
          encodeURIComponent(resourceId)
        ].join(":");

      case "user":
        this.requireAuthenticated(context);
        this.validate(context.tenantId, "Tenant ID");
        this.validate(context.userId, "User ID");

        return [
          "user",
          encodeURIComponent(context.tenantId!),
          encodeURIComponent(context.userId!),
          encodeURIComponent(resourceId)
        ].join(":");

      case "session":
        this.requireAuthenticated(context);
        this.validate(context.tenantId, "Tenant ID");
        this.validate(context.userId, "User ID");
        this.validate(context.sessionId, "Session ID");

        return [
          "session",
          encodeURIComponent(context.tenantId!),
          encodeURIComponent(context.userId!),
          encodeURIComponent(context.sessionId!),
          encodeURIComponent(resourceId)
        ].join(":");

      default:
        throw new Error("Unsupported cache scope.");
    }
  }

  isScopeCompatible(
    scope: CacheScope,
    context: CacheScopeContext
  ): boolean {
    if (scope.type === "public") {
      return true;
    }

    if (!context.authenticated) {
      return false;
    }

    if (
      scope.tenantId !== undefined &&
      scope.tenantId !== context.tenantId
    ) {
      return false;
    }

    if (
      scope.userId !== undefined &&
      scope.userId !== context.userId
    ) {
      return false;
    }

    if (
      scope.sessionId !== undefined &&
      scope.sessionId !== context.sessionId
    ) {
      return false;
    }

    return true;
  }

  private requireAuthenticated(
    context: CacheScopeContext
  ): void {
    if (!context.authenticated) {
      throw new Error(
        "Authentication is required for this cache scope."
      );
    }
  }

  private validate(
    value: string | undefined,
    label: string
  ): void {
    if (
      typeof value !== "string" ||
      value.trim().length === 0 ||
      value.length > 200
    ) {
      throw new Error(`${label} is invalid.`);
    }
  }
}

import {
  CacheTenantContext
} from "./api-query-cache-tenant-isolation";

export interface UserCacheContext extends CacheTenantContext {
  userId: string;
  sessionId?: string;
}

export interface UserCacheKey {
  userId: string;
  resourceId: string;
  recordId: string;
}

export class ApiQueryCacheUserIsolation {
  createKey(input: UserCacheKey): string {
    this.validate(input.userId, "User ID");
    this.validate(input.resourceId, "Resource ID");
    this.validate(input.recordId, "Record ID");

    return [
      "user",
      encodeURIComponent(input.userId),
      encodeURIComponent(input.resourceId),
      encodeURIComponent(input.recordId)
    ].join(":");
  }

  assertUserAccess(
    requestedUserId: string,
    context: UserCacheContext
  ): void {
    this.validate(requestedUserId, "Requested user ID");
    this.validate(context.userId, "Context user ID");

    if (requestedUserId !== context.userId) {
      throw new Error(
        "Cross-user cache access is not permitted."
      );
    }
  }

  createScopedKey(
    input: UserCacheKey,
    context: UserCacheContext
  ): string {
    this.assertUserAccess(input.userId, context);

    return this.createKey(input);
  }

  private validate(value: string, label: string): void {
    if (
      typeof value !== "string" ||
      value.trim().length === 0 ||
      value.length > 200
    ) {
      throw new Error(`${label} is invalid.`);
    }
  }
}

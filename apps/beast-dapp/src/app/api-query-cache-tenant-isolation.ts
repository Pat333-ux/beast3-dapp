export interface CacheTenantContext {
  tenantId: string;
  userId?: string;
}

export interface TenantCacheKey {
  tenantId: string;
  resourceId: string;
  recordId: string;
}

export class ApiQueryCacheTenantIsolation {
  createKey(input: TenantCacheKey): string {
    this.validateIdentifier(input.tenantId, "Tenant ID");
    this.validateIdentifier(input.resourceId, "Resource ID");
    this.validateIdentifier(input.recordId, "Record ID");

    return [
      "tenant",
      encodeURIComponent(input.tenantId),
      encodeURIComponent(input.resourceId),
      encodeURIComponent(input.recordId)
    ].join(":");
  }

  assertTenantAccess(
    requestedTenantId: string,
    context: CacheTenantContext
  ): void {
    this.validateIdentifier(requestedTenantId, "Requested tenant ID");
    this.validateIdentifier(context.tenantId, "Context tenant ID");

    if (requestedTenantId !== context.tenantId) {
      throw new Error(
        "Cross-tenant cache access is not permitted."
      );
    }
  }

  createScopedKey(
    input: TenantCacheKey,
    context: CacheTenantContext
  ): string {
    this.assertTenantAccess(input.tenantId, context);

    return this.createKey(input);
  }

  private validateIdentifier(
    value: string,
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

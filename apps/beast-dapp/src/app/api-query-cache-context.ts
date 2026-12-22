import {
  ApiQueryCacheScope,
  CacheScopeContext,
  CacheScopeType
} from "./api-query-cache-scope";

export interface ApiCacheContextInput {
  authenticated: boolean;
  tenantId?: string;
  userId?: string;
  sessionId?: string;
  role?: string;
}

export interface ApiCacheContext {
  readonly scope: CacheScopeType;
  readonly tenantId?: string;
  readonly userId?: string;
  readonly sessionId?: string;
  readonly role?: string;
  readonly createdAt: number;
}

export class ApiQueryCacheContext {
  constructor(
    private readonly scopeManager: ApiQueryCacheScope
  ) {}

  create(
    input: ApiCacheContextInput,
    scope: CacheScopeType
  ): ApiCacheContext {
    this.validateAuthentication(input);

    const context: CacheScopeContext = {
      authenticated: input.authenticated,
      tenantId: input.tenantId,
      userId: input.userId,
      sessionId: input.sessionId
    };

    this.scopeManager.createScopeKey(
      "context-validation",
      context,
      scope
    );

    return Object.freeze({
      scope,
      tenantId: input.tenantId,
      userId: input.userId,
      sessionId: input.sessionId,
      role: input.role,
      createdAt: Date.now()
    });
  }

  isCompatible(
    context: ApiCacheContext,
    current: ApiCacheContextInput
  ): boolean {
    return this.scopeManager.isScopeCompatible(
      {
        type: context.scope,
        tenantId: context.tenantId,
        userId: context.userId,
        sessionId: context.sessionId
      },
      {
        authenticated: current.authenticated,
        tenantId: current.tenantId,
        userId: current.userId,
        sessionId: current.sessionId
      }
    );
  }

  private validateAuthentication(
    input: ApiCacheContextInput
  ): void {
    if (
      !input.authenticated &&
      (input.userId || input.sessionId || input.role)
    ) {
      throw new Error(
        "Unauthenticated cache context cannot contain authenticated identity details."
      );
    }
  }
}


export interface ApiRequestContext {
  requestId: string;
  correlationId: string;
  operation: string;
  startedAt: number;
  actorId?: string;
  idempotencyKey?: string;
}

export interface ApiRequestContextOptions {
  operation: string;
  correlationId?: string;
  actorId?: string;
  idempotencyKey?: string;
}

function createIdentifier(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  throw new Error(
    "Secure random identifier generation is unavailable."
  );
}

export function createApiRequestContext(
  options: ApiRequestContextOptions
): ApiRequestContext {
  const operation = options.operation.trim();

  if (!operation || operation.length > 150) {
    throw new Error("A valid API operation name is required.");
  }

  if (
    options.actorId &&
    options.actorId.length > 200
  ) {
    throw new Error("Actor identifier exceeds the allowed length.");
  }

  if (
    options.idempotencyKey &&
    options.idempotencyKey.length > 200
  ) {
    throw new Error("Idempotency key exceeds the allowed length.");
  }

  return {
    requestId: createIdentifier(),
    correlationId:
      options.correlationId ?? createIdentifier(),
    operation,
    startedAt: Date.now(),
    ...(options.actorId
      ? { actorId: options.actorId }
      : {}),
    ...(options.idempotencyKey
      ? { idempotencyKey: options.idempotencyKey }
      : {})
  };
}

export function getRequestDuration(
  context: ApiRequestContext
): number {
  return Math.max(0, Date.now() - context.startedAt);
}

export function getRequestHeaders(
  context: ApiRequestContext
): Record<string, string> {
  return {
    "X-Request-ID": context.requestId,
    "X-Correlation-ID": context.correlationId,
    ...(context.idempotencyKey
      ? { "Idempotency-Key": context.idempotencyKey }
      : {})
  };
}

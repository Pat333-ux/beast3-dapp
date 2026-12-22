
/**
 * BEAST 3.0 — API Query Cache Key
 *
 * Generates deterministic cache keys from standardized
 * API query structures.
 *
 * Security:
 * - Cache keys are identifiers, not authorization controls.
 * - Do not include credentials, tokens, or personal information.
 * - User-specific cache isolation must be handled separately.
 */

import type { ApiQuery } from "./api-query-builder";

export interface CacheKeyOptions {
  namespace?: string;
  version?: string;
}

function stableSerialize(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value) ?? "undefined";
  }

  if (Array.isArray(value)) {
    return `[${value.map(stableSerialize).join(",")}]`;
  }

  const record = value as Record<string, unknown>;

  const keys = Object.keys(record).sort();

  return `{${keys
    .map(
      (key) =>
        `${JSON.stringify(key)}:${stableSerialize(record[key])}`
    )
    .join(",")}}`;
}

export function createApiQueryCacheKey(
  query: ApiQuery,
  options: CacheKeyOptions = {}
): string {
  const namespace = normalizeSegment(
    options.namespace ?? "beast-api"
  );

  const version = normalizeSegment(
    options.version ?? "v1"
  );

  const serializedQuery = stableSerialize(query);

  return [
    namespace,
    version,
    encodeURIComponent(serializedQuery)
  ].join(":");
}

export function createResourceCacheKey(
  resource: string,
  identifier: string,
  options: CacheKeyOptions = {}
): string {
  const namespace = normalizeSegment(
    options.namespace ?? "beast-api"
  );

  const version = normalizeSegment(
    options.version ?? "v1"
  );

  return [
    namespace,
    version,
    normalizeSegment(resource),
    encodeURIComponent(identifier)
  ].join(":");
}

export function normalizeSegment(value: string): string {
  const normalized = value.trim().toLowerCase();

  if (!normalized) {
    throw new Error("Cache key segment cannot be empty.");
  }

  return normalized.replace(/[^a-z0-9._-]/g, "-");
}

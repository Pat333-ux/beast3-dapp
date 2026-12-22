
/**
 * BEAST 3.0 — API Query Serializer
 *
 * Converts standardized API query objects into URL query
 * parameters for consistent communication with backend services.
 *
 * Security:
 * - Uses URLSearchParams for safe parameter encoding.
 * - Does not treat client-side serialization as validation.
 * - Backend services must independently validate all parameters.
 */

import type { ApiQuery } from "./api-query-builder";

export interface QuerySerializerOptions {
  includeEmptyFilters?: boolean;
  includeDefaultPagination?: boolean;
}

export function serializeApiQuery(
  query: ApiQuery,
  options: QuerySerializerOptions = {}
): string {
  const parameters = new URLSearchParams();

  const includeDefaultPagination =
    options.includeDefaultPagination ?? true;

  if (
    includeDefaultPagination ||
    query.pagination.page !== 1
  ) {
    parameters.set(
      "page",
      String(query.pagination.page)
    );
  }

  if (
    includeDefaultPagination ||
    query.pagination.pageSize !== 20
  ) {
    parameters.set(
      "pageSize",
      String(query.pagination.pageSize)
    );
  }

  if (query.search) {
    parameters.set("search", query.search);
  }

  if (query.filters.length > 0) {
    parameters.set(
      "filters",
      JSON.stringify(query.filters)
    );
  } else if (options.includeEmptyFilters) {
    parameters.set("filters", "[]");
  }

  if (query.sort.length > 0) {
    parameters.set(
      "sort",
      JSON.stringify(query.sort)
    );
  }

  return parameters.toString();
}

export function appendQueryToUrl(
  url: string,
  query: ApiQuery,
  options: QuerySerializerOptions = {}
): string {
  const serialized = serializeApiQuery(query, options);

  if (!serialized) {
    return url;
  }

  const separator = url.includes("?") ? "&" : "?";

  return `${url}${separator}${serialized}`;
}

export function parseSerializedQuery(
  serialized: string
): URLSearchParams {
  return new URLSearchParams(serialized);
}

export function getQueryParameter(
  serialized: string,
  name: string
): string | null {
  return parseSerializedQuery(serialized).get(name);
}

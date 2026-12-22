
/**
 * BEAST 3.0 — API Query Parser
 *
 * Parses serialized API query parameters into a standardized
 * query structure for backend integration and testing.
 *
 * Security:
 * - Enforces configurable parameter limits.
 * - Rejects malformed JSON and invalid structures.
 * - Backend authorization and database validation remain required.
 */

import type { ApiQuery } from "./api-query-builder";
import type { ApiFilter } from "./api-filtering";
import type { SortRule } from "./api-sorting";
import {
  normalizePagination
} from "./api-pagination";

export interface QueryParserOptions {
  maximumSearchLength?: number;
  maximumFilters?: number;
  maximumSortRules?: number;
  maximumPageSize?: number;
}

export interface QueryParserResult {
  valid: boolean;
  query: ApiQuery | null;
  errors: string[];
}

const DEFAULT_OPTIONS: Required<QueryParserOptions> = {
  maximumSearchLength: 200,
  maximumFilters: 20,
  maximumSortRules: 3,
  maximumPageSize: 100
};

export function parseApiQuery(
  parameters: URLSearchParams,
  options: QueryParserOptions = {}
): QueryParserResult {
  const config = {
    ...DEFAULT_OPTIONS,
    ...options
  };

  const errors: string[] = [];

  const page = Number(parameters.get("page") ?? 1);
  const pageSize = Number(
    parameters.get("pageSize") ?? 20
  );

  if (!Number.isInteger(page) || page < 1) {
    errors.push("Page must be a positive integer.");
  }

  if (
    !Number.isInteger(pageSize) ||
    pageSize < 1 ||
    pageSize > config.maximumPageSize
  ) {
    errors.push("Page size is outside the permitted range.");
  }

  const rawSearch = parameters.get("search") ?? "";
  const search = rawSearch.trim();

  if (search.length > config.maximumSearchLength) {
    errors.push("Search text exceeds the permitted length.");
  }

  const filters = parseJsonArray<ApiFilter>(
    parameters.get("filters"),
    "filters",
    errors
  );

  const sort = parseJsonArray<SortRule>(
    parameters.get("sort"),
    "sort",
    errors
  );

  if (filters.length > config.maximumFilters) {
    errors.push("Too many filters were supplied.");
  }

  if (sort.length > config.maximumSortRules) {
    errors.push("Too many sort rules were supplied.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      query: null,
      errors
    };
  }

  const pagination = normalizePagination({
    page,
    pageSize
  });

  return {
    valid: true,
    query: {
      pagination,
      filters,
      sort,
      ...(search ? { search } : {})
    },
    errors: []
  };
}

function parseJsonArray<T>(
  value: string | null,
  parameterName: string,
  errors: string[]
): T[] {
  if (!value) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(value);

    if (!Array.isArray(parsed)) {
      errors.push(
        `"${parameterName}" must contain a JSON array.`
      );
      return [];
    }

    return parsed as T[];
  } catch {
    errors.push(
      `"${parameterName}" contains invalid JSON.`
    );
    return [];
  }
}
